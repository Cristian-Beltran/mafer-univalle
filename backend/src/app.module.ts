import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MedicationsModule } from './medications/medications.module';
import { InventoryModule } from './inventory/inventory.module';
import { CabinetModule } from './cabinet/cabinet.module';
import { AlertsModule } from './alerts/alerts.module';
import { MqttModule } from './mqtt/mqtt.module';
import { appConfig } from './config';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: appConfig.dbPath,
      autoLoadEntities: true,
      synchronize: true,
    }),
    AuthModule,
    UsersModule,
    MedicationsModule,
    InventoryModule,
    CabinetModule,
    AlertsModule,
    MqttModule,
    DashboardModule,
  ],
})
export class AppModule {}
