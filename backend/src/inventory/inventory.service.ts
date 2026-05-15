import { BadRequestException, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryMovement } from './inventory-movement.entity';
import { CreateMovementDto } from './dto/create-movement.dto';
import { MedicationsService } from '../medications/medications.service';
import { MovementType } from './enums/movement-type.enum';
import { UserRole } from '../common/enums/user-role.enum';
import { InventoryLot } from './inventory-lot.entity';
import { AlertsService } from '../alerts/alerts.service';
import { MqttService } from '../mqtt/mqtt.service';
import { mqttConfig } from '../config';

@Injectable()
export class InventoryService implements OnModuleInit, OnModuleDestroy {
  private alertCheckInterval: NodeJS.Timeout | null = null;

  constructor(
    @InjectRepository(InventoryMovement)
    private readonly movementRepository: Repository<InventoryMovement>,
    @InjectRepository(InventoryLot)
    private readonly lotRepository: Repository<InventoryLot>,
    private readonly medicationsService: MedicationsService,
    private readonly alertsService: AlertsService,
    private readonly mqttService: MqttService,
  ) {}

  onModuleInit() {
    this.alertCheckInterval = setInterval(() => {
      void this.runGlobalAlertChecks();
    }, 60000);
    void this.runGlobalAlertChecks();
  }

  onModuleDestroy() {
    if (this.alertCheckInterval) {
      clearInterval(this.alertCheckInterval);
      this.alertCheckInterval = null;
    }
  }

  async createMovement(dto: CreateMovementDto, userId: string, role: UserRole) {
    const medication = await this.medicationsService.findOne(dto.medicationId);

    if (dto.type === MovementType.DISCARD_EXPIRED && role !== UserRole.ADMIN) {
      throw new BadRequestException('Solo admin puede descartar vencidos');
    }

    let targetLot: InventoryLot | null = null;
    const today = new Date().toISOString().slice(0, 10);

    if (dto.type === MovementType.ENTRY) {
      if (!dto.expirationDate) {
        throw new BadRequestException('expirationDate es requerido para entradas');
      }
      targetLot = this.lotRepository.create({
        medicationId: medication.id,
        entryDate: today,
        expirationDate: dto.expirationDate,
        quantityInitial: dto.quantity,
        quantityCurrent: dto.quantity,
      });
      targetLot = await this.lotRepository.save(targetLot);

      medication.stockCurrent += dto.quantity;
      medication.lastExpirationDate = dto.expirationDate;
    } else {
      const lots = await this.lotRepository.find({ where: { medicationId: medication.id } });
      targetLot = dto.lotId
        ? (lots.find((lot) => lot.id === dto.lotId) ?? null)
        : this.pickLotForExit(lots);

      if (!targetLot) {
        throw new BadRequestException('No hay lote disponible para la operacion');
      }

      if (dto.type === MovementType.DISCARD_EXPIRED && targetLot.expirationDate >= today) {
        throw new BadRequestException('Solo se puede descartar lotes vencidos');
      }

      if (targetLot.quantityCurrent < dto.quantity || medication.stockCurrent < dto.quantity) {
        throw new BadRequestException('Stock insuficiente');
      }

      targetLot.quantityCurrent -= dto.quantity;
      await this.lotRepository.save(targetLot);
      medication.stockCurrent -= dto.quantity;

      if (targetLot.quantityCurrent === 0) {
        await this.alertsService.resolveExpiredAlertForLot(medication.id, targetLot.id);
      }
    }

    await this.medicationsService.save(medication);
    await this.createBusinessAlerts(
      medication.id,
      medication.name,
      medication.stockCurrent,
      dto.type,
    );

    const movement = this.movementRepository.create({
      ...dto,
      entryDate: targetLot?.entryDate ?? today,
      expirationDate: targetLot?.expirationDate ?? dto.expirationDate ?? today,
      lotId: targetLot?.id,
      createdByUserId: userId,
      medicationId: medication.id,
    });
    const savedMovement = await this.movementRepository.save(movement);
    this.publishLcdMedicationMessage(dto.type, medication.name, dto.quantity);
    return savedMovement;
  }

  findAll(): Promise<InventoryMovement[]> {
    return this.movementRepository.find({ order: { createdAt: 'DESC' } });
  }

  findByMedication(medicationId: string): Promise<InventoryMovement[]> {
    return this.movementRepository.find({
      where: { medicationId },
      order: { createdAt: 'DESC' },
    });
  }

  async findLotsByMedication(medicationId: string) {
    const lots = await this.lotRepository.find({ where: { medicationId }, order: { expirationDate: 'ASC' } });
    const today = new Date().toISOString().slice(0, 10);

    for (const lot of lots) {
      if (lot.quantityCurrent > 0 && lot.expirationDate < today) {
        await this.alertsService.createExpiredLotAlert(
          medicationId,
          lot.id,
          `Lote vencido detectado (${lot.expirationDate})`,
        );
      }

      if (lot.quantityCurrent > 0) {
        const daysToExpire = this.daysUntil(lot.expirationDate, today);
        if (daysToExpire >= 0 && daysToExpire <= 7) {
          await this.alertsService.createExpiringSoonAlert(medicationId, lot.id, lot.expirationDate);
        }
      }
    }

    return lots;
  }

  private pickLotForExit(lots: InventoryLot[]): InventoryLot | null {
    const available = lots.filter((lot) => lot.quantityCurrent > 0);
    if (available.length === 0) {
      return null;
    }
    return available.sort((a, b) => a.expirationDate.localeCompare(b.expirationDate))[0] ?? null;
  }

  private async createBusinessAlerts(
    medicationId: string,
    medicationName: string,
    stockCurrent: number,
    movementType: MovementType,
  ) {
    if (movementType !== MovementType.ENTRY && stockCurrent < 5) {
      await this.alertsService.createLowStockAlert(
        medicationId,
        medicationName,
        stockCurrent,
      );
    }

    if (stockCurrent >= 5) {
      await this.alertsService.resolveLowStockAlertForMedication(medicationId);
    }

    const lots = await this.lotRepository.find({ where: { medicationId } });
    const today = new Date().toISOString().slice(0, 10);
    for (const lot of lots) {
      if (lot.quantityCurrent <= 0) continue;
      if (lot.expirationDate < today) {
        await this.alertsService.createExpiredLotAlert(
          medicationId,
          lot.id,
          `Lote vencido detectado (${lot.expirationDate})`,
        );
      }
      const daysToExpire = this.daysUntil(lot.expirationDate, today);
      if (daysToExpire >= 0 && daysToExpire <= 7) {
        await this.alertsService.createExpiringSoonAlert(medicationId, lot.id, lot.expirationDate);
      }
    }
  }

  private async runGlobalAlertChecks() {
    const medications = await this.medicationsService.findAll(false, true);
    const today = new Date().toISOString().slice(0, 10);

    for (const medication of medications) {
      if (!medication.isActive) {
        continue;
      }

      const lots = await this.lotRepository.find({ where: { medicationId: medication.id } });
      for (const lot of lots) {
        if (lot.quantityCurrent <= 0) continue;

        if (lot.expirationDate < today) {
          await this.alertsService.createExpiredLotAlert(
            medication.id,
            lot.id,
            `Lote vencido detectado (${lot.expirationDate})`,
          );
        }

        const daysToExpire = this.daysUntil(lot.expirationDate, today);
        if (daysToExpire >= 0 && daysToExpire <= 7) {
          await this.alertsService.createExpiringSoonAlert(medication.id, lot.id, lot.expirationDate);
        }
      }
    }
  }

  private daysUntil(targetDate: string, baseDate: string) {
    const target = new Date(`${targetDate}T00:00:00.000Z`).getTime();
    const base = new Date(`${baseDate}T00:00:00.000Z`).getTime();
    return Math.floor((target - base) / (1000 * 60 * 60 * 24));
  }

  private publishLcdMedicationMessage(type: MovementType, medicationName: string, quantity: number) {
    if (type !== MovementType.ENTRY && type !== MovementType.EXIT && type !== MovementType.DISCARD_EXPIRED) {
      return;
    }

    const action =
      type === MovementType.ENTRY
        ? 'INGRESO'
        : type === MovementType.EXIT
          ? 'SALIDA'
          : 'DESCARTE';
    const line1 =
      type === MovementType.DISCARD_EXPIRED
        ? 'DESCARTE MED'
        : `${action} MED`;
    const compactName = medicationName.length > 16 ? medicationName.slice(0, 16) : medicationName;

    this.mqttService.publishCommand(mqttConfig.lcdMessageTopic, {
      event: 'LCD_MESSAGE',
      action,
      medicationName,
      quantity,
      line1,
      line2: compactName,
      serialMessage: `${action}:${medicationName}`,
      createdAt: new Date().toISOString(),
    });
  }
}
