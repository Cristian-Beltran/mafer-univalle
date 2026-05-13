import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CabinetReading } from './cabinet-reading.entity';
import { CabinetController } from './cabinet.controller';
import { CabinetService } from './cabinet.service';
import { CabinetGateway } from './cabinet.gateway';
import { AlertsModule } from '../alerts/alerts.module';

@Module({
  imports: [TypeOrmModule.forFeature([CabinetReading]), AlertsModule],
  controllers: [CabinetController],
  providers: [CabinetService, CabinetGateway],
  exports: [CabinetService],
})
export class CabinetModule {}
