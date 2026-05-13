import { Module } from '@nestjs/common';
import { CabinetModule } from '../cabinet/cabinet.module';
import { MqttService } from './mqtt.service';
import { MqttController } from './mqtt.controller';

@Module({
  imports: [CabinetModule],
  controllers: [MqttController],
  providers: [MqttService],
  exports: [MqttService],
})
export class MqttModule {}
