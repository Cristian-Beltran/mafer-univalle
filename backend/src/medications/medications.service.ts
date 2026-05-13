import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Medication } from './medication.entity';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { InventoryLot } from '../inventory/inventory-lot.entity';

@Injectable()
export class MedicationsService {
  constructor(
    @InjectRepository(Medication)
    private readonly medicationsRepository: Repository<Medication>,
    @InjectRepository(InventoryLot)
    private readonly lotsRepository: Repository<InventoryLot>,
  ) {}

  create(dto: CreateMedicationDto): Promise<Medication> {
    const medication = this.medicationsRepository.create(dto);
    return this.medicationsRepository.save(medication);
  }

  async findAll(hasExpired?: boolean, includeInactive = false): Promise<(Medication & { hasExpiredLots: boolean; expiredUnits: number })[]> {
    const medications = await this.medicationsRepository.find({
      where: includeInactive ? {} : { isActive: true },
      order: { createdAt: 'DESC' },
    });
    const lots = await this.lotsRepository.find();
    const today = new Date().toISOString().slice(0, 10);

    const withStatus = medications.map((medication) => {
      const medicationLots = lots.filter((lot) => lot.medicationId === medication.id);
      const expiredLots = medicationLots.filter(
        (lot) => lot.quantityCurrent > 0 && lot.expirationDate < today,
      );
      return {
        ...medication,
        hasExpiredLots: expiredLots.length > 0,
        expiredUnits: expiredLots.reduce((sum, lot) => sum + lot.quantityCurrent, 0),
      };
    });

    if (hasExpired === true) {
      return withStatus.filter((item) => item.hasExpiredLots);
    }
    return withStatus;
  }

  async findOne(id: string): Promise<Medication> {
    const medication = await this.medicationsRepository.findOne({ where: { id } });
    if (!medication) {
      throw new NotFoundException('Medicamento no encontrado');
    }
    return medication;
  }

  async findByBarcode(barcode: string): Promise<Medication> {
    const medication = await this.medicationsRepository.findOne({ where: { barcode } });
    if (!medication) {
      throw new NotFoundException('Codigo de barras no encontrado');
    }
    return medication;
  }

  save(medication: Medication): Promise<Medication> {
    return this.medicationsRepository.save(medication);
  }

  async deactivate(id: string): Promise<void> {
    const medication = await this.findOne(id);
    medication.isActive = false;
    await this.medicationsRepository.save(medication);
  }
}
