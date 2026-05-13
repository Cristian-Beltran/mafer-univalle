import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicationsController } from './medications.controller';
import { MedicationsService } from './medications.service';
import { Medication } from './medication.entity';
import { InventoryLot } from '../inventory/inventory-lot.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Medication, InventoryLot])],
  controllers: [MedicationsController],
  providers: [MedicationsService],
  exports: [MedicationsService],
})
export class MedicationsModule {}
