import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alert } from './alert.entity';
import { AlertsGateway } from './alerts.gateway';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(Alert)
    private readonly alertsRepository: Repository<Alert>,
    private readonly alertsGateway: AlertsGateway,
  ) {}

  async create(type: string, message: string, severity = 'medium') {
    const alert = this.alertsRepository.create({ type, message, severity });
    const saved = await this.alertsRepository.save(alert);
    this.alertsGateway.emitAlertCreated(saved);
    return saved;
  }

  async createExpiredLotAlert(medicationId: string, lotId: string, message: string) {
    const existing = await this.findActiveByMetadata('EXPIRED_LOT', {
      medicationId,
      lotId,
    });

    if (existing) {
      return existing;
    }

    const alert = this.alertsRepository.create({
      type: 'EXPIRED_LOT',
      severity: 'high',
      message,
      metadata: { medicationId, lotId },
    });
    const saved = await this.alertsRepository.save(alert);
    this.alertsGateway.emitAlertCreated(saved);
    return saved;
  }

  async createLowStockAlert(medicationId: string, medicationName: string, stockCurrent: number) {
    const existing = await this.findActiveByMetadata('LOW_STOCK', {
      medicationId,
    });

    if (existing) {
      return existing;
    }

    const alert = this.alertsRepository.create({
      type: 'LOW_STOCK',
      severity: 'high',
      message: `Stock bajo de ${medicationName}: quedan ${stockCurrent} unidades`,
      metadata: { medicationId, stockCurrent },
    });
    const saved = await this.alertsRepository.save(alert);
    this.alertsGateway.emitAlertCreated(saved);
    return saved;
  }

  async createExpiringSoonAlert(medicationId: string, lotId: string, expirationDate: string) {
    const existing = await this.findActiveByMetadata('EXPIRING_SOON', {
      medicationId,
      lotId,
    });

    if (existing) {
      return existing;
    }

    const alert = this.alertsRepository.create({
      type: 'EXPIRING_SOON',
      severity: 'medium',
      message: `Medicamento por vencer en menos de 7 dias (${expirationDate})`,
      metadata: { medicationId, lotId, expirationDate },
    });
    const saved = await this.alertsRepository.save(alert);
    this.alertsGateway.emitAlertCreated(saved);
    return saved;
  }

  async createDoorOpenAlert() {
    const existing = await this.alertsRepository.findOne({
      where: { type: 'DOOR_OPEN', acknowledged: false },
      order: { createdAt: 'DESC' },
    });

    if (existing) {
      return existing;
    }

    const alert = this.alertsRepository.create({
      type: 'DOOR_OPEN',
      severity: 'high',
      message: 'Puerta del gabinete abierta',
    });
    const saved = await this.alertsRepository.save(alert);
    this.alertsGateway.emitAlertCreated(saved);
    return saved;
  }

  findAll() {
    return this.alertsRepository.find({ order: { createdAt: 'DESC' } });
  }

  async acknowledge(id: string) {
    const alert = await this.alertsRepository.findOne({ where: { id } });
    if (!alert) {
      return { ok: false, message: 'Alerta no encontrada' };
    }
    alert.acknowledged = true;
    await this.alertsRepository.save(alert);
    this.alertsGateway.emitAlertAcknowledged({ id: alert.id });
    return { ok: true };
  }

  async resolveExpiredAlertForLot(medicationId: string, lotId: string) {
    const alerts = await this.alertsRepository.find({ where: { type: 'EXPIRED_LOT', acknowledged: false } });
    const targets = alerts.filter(
      (alert) => alert.metadata?.medicationId === medicationId && alert.metadata?.lotId === lotId,
    );
    if (targets.length === 0) {
      return;
    }

    for (const alert of targets) {
      alert.acknowledged = true;
      await this.alertsRepository.save(alert);
      this.alertsGateway.emitAlertAcknowledged({ id: alert.id });
    }
  }

  async resolveLowStockAlertForMedication(medicationId: string) {
    const alerts = await this.alertsRepository.find({ where: { type: 'LOW_STOCK', acknowledged: false } });
    const targets = alerts.filter((alert) => alert.metadata?.medicationId === medicationId);
    for (const alert of targets) {
      alert.acknowledged = true;
      await this.alertsRepository.save(alert);
      this.alertsGateway.emitAlertAcknowledged({ id: alert.id });
    }
  }

  async resolveDoorOpenAlerts() {
    const alerts = await this.alertsRepository.find({ where: { type: 'DOOR_OPEN', acknowledged: false } });
    for (const alert of alerts) {
      alert.acknowledged = true;
      await this.alertsRepository.save(alert);
      this.alertsGateway.emitAlertAcknowledged({ id: alert.id });
    }
  }

  private async findActiveByMetadata(
    type: string,
    metadata: Record<string, unknown>,
  ): Promise<Alert | null> {
    const alerts = await this.alertsRepository.find({ where: { type, acknowledged: false } });
    return (
      alerts.find((alert) =>
        Object.entries(metadata).every(([key, value]) => alert.metadata?.[key] === value),
      ) ?? null
    );
  }
}
