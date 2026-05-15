import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { CabinetReading } from './cabinet-reading.entity';
import { IngestReadingDto } from './dto/ingest-reading.dto';
import { CabinetGateway } from './cabinet.gateway';
import { AlertsService } from '../alerts/alerts.service';
import { appConfig } from '../config';

@Injectable()
export class CabinetService {
  private lastPersistedAt = 0;

  constructor(
    @InjectRepository(CabinetReading)
    private readonly cabinetRepository: Repository<CabinetReading>,
    private readonly gateway: CabinetGateway,
    private readonly alertsService: AlertsService,
  ) {}

  async ingestReading(reading: IngestReadingDto) {
    await this.processReading(reading);
    return { ok: true };
  }

  async processReading(reading: IngestReadingDto) {
    const normalizedReading: IngestReadingDto = {
      ...reading,
      doorOpen: reading.doorOpen ?? false,
    };

    this.gateway.emitReading(normalizedReading);
    await this.createAlertsIfNeeded(normalizedReading);

    const now = Date.now();
    const intervalMs = appConfig.sensorSaveIntervalMs;
    if (now - this.lastPersistedAt >= intervalMs) {
      this.lastPersistedAt = now;
      const entity = this.cabinetRepository.create(normalizedReading);
      await this.cabinetRepository.save(entity);
    }

  }

  findReadings(from?: string, to?: string) {
    const today = new Date().toISOString().slice(0, 10);
    const fromDate = from ?? today;
    const toDate = to ?? today;
    const fromDateTime = new Date(`${fromDate}T00:00:00.000Z`);
    const toDateTime = new Date(`${toDate}T23:59:59.999Z`);

    return this.cabinetRepository.find({
      where: { createdAt: Between(fromDateTime, toDateTime) },
      order: { createdAt: 'ASC' },
      take: 2000,
    });
  }

  private async createAlertsIfNeeded(reading: IngestReadingDto) {
    if (reading.temperature >= 30) {
      await this.alertsService.create('TEMP_HIGH', 'Temperatura alta en gabinete', 'high');
    }
    if (reading.humidity >= 75) {
      await this.alertsService.create('HUM_HIGH', 'Humedad alta en gabinete', 'high');
    }
    if (reading.doorOpen) {
      await this.alertsService.createDoorOpenAlert();
    } else {
      await this.alertsService.resolveDoorOpenAlerts();
    }
  }
}
