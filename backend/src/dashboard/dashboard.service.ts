import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryMovement } from '../inventory/inventory-movement.entity';
import { Medication } from '../medications/medication.entity';
import { MovementType } from '../inventory/enums/movement-type.enum';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(InventoryMovement)
    private readonly movementRepository: Repository<InventoryMovement>,
    @InjectRepository(Medication)
    private readonly medicationRepository: Repository<Medication>,
  ) {}

  async summary() {
    const [movements, medications] = await Promise.all([
      this.movementRepository.find({ order: { createdAt: 'DESC' }, take: 500 }),
      this.medicationRepository.find(),
    ]);

    const now = new Date();
    const expiredCount = medications.filter(
      (medication) => medication.lastExpirationDate && new Date(medication.lastExpirationDate) < now,
    ).length;

    const entries = movements.filter((movement) => movement.type === MovementType.ENTRY);
    const exits = movements.filter((movement) => movement.type === MovementType.EXIT);
    const discards = movements.filter((movement) => movement.type === MovementType.DISCARD_EXPIRED);

    const movementsByDayMap = new Map<string, { date: string; entries: number; exits: number }>();
    movements.forEach((movement) => {
      const date = movement.createdAt.toISOString().slice(0, 10);
      if (!movementsByDayMap.has(date)) {
        movementsByDayMap.set(date, { date, entries: 0, exits: 0 });
      }
      const item = movementsByDayMap.get(date);
      if (!item) return;
      if (movement.type === MovementType.ENTRY) item.entries += movement.quantity;
      if (movement.type === MovementType.EXIT) item.exits += movement.quantity;
    });

    const topUsedMap = new Map<string, { name: string; total: number }>();
    exits.forEach((movement) => {
      const key = movement.medicationId;
      const current = topUsedMap.get(key) ?? { name: movement.medication?.name ?? 'N/A', total: 0 };
      current.total += movement.quantity;
      topUsedMap.set(key, current);
    });

    const topUsed = Array.from(topUsedMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return {
      kpis: {
        totalMedications: medications.length,
        totalMovements: movements.length,
        entries: entries.length,
        exits: exits.length,
        discards: discards.length,
        expiredCount,
      },
      movementsByDay: Array.from(movementsByDayMap.values()).slice(0, 14).reverse(),
      topUsed,
      stockOverview: medications
        .map((medication) => ({ name: medication.name, stock: medication.stockCurrent }))
        .sort((a, b) => b.stock - a.stock)
        .slice(0, 8),
    };
  }
}
