import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { InventoryMovement } from './inventory-movement.entity';
import { MedicationsModule } from '../medications/medications.module';
import { InventoryLot } from './inventory-lot.entity';
import { AlertsModule } from '../alerts/alerts.module';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryMovement, InventoryLot]), MedicationsModule, AlertsModule],
  controllers: [InventoryController],
  providers: [InventoryService],
})
export class InventoryModule {}
