import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryMovement } from '../inventory/inventory-movement.entity';
import { Medication } from '../medications/medication.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryMovement, Medication])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
