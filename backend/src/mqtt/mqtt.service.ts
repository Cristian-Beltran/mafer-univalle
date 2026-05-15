import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { connect, MqttClient } from 'mqtt';
import { CabinetService } from '../cabinet/cabinet.service';
import { MqttTelemetryPayload } from './interfaces/mqtt-telemetry-payload.interface';
import { mqttConfig } from '../config';

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MqttService.name);
  private client: MqttClient | null = null;

  constructor(private readonly cabinetService: CabinetService) {}

  onModuleInit() {
    if (!mqttConfig.enabled) {
      this.logger.warn('MQTT desactivado por configuracion.');
      return;
    }

    const brokerUrl = mqttConfig.brokerUrl;
    if (!brokerUrl) {
      this.logger.warn('brokerUrl MQTT no definido. MQTT desactivado.');
      return;
    }

    const topic = mqttConfig.telemetryTopic;
    const username = mqttConfig.username;
    const password = mqttConfig.password;
    const clientId = mqttConfig.clientId;

    this.client = connect(brokerUrl, {
      clientId,
      username,
      password,
      reconnectPeriod: mqttConfig.reconnectPeriodMs,
    });

    this.client.on('connect', () => {
      this.logger.log(`Conectado a MQTT en ${brokerUrl}`);
      this.client?.subscribe(topic, (error) => {
        if (error) {
          this.logger.error(`Error al suscribirse a ${topic}: ${error.message}`);
          return;
        }
        this.logger.log(`Suscrito a topico MQTT: ${topic}`);
      });
    });

    this.client.on('message', async (_topic, payload) => {
      const message = payload.toString();
      try {
        const parsed = JSON.parse(message) as MqttTelemetryPayload;
        if (!this.isValidTelemetry(parsed)) {
          this.logger.warn(`Payload MQTT invalido: ${message}`);
          return;
        }

        await this.cabinetService.processReading(parsed);
      } catch (error) {
        const err = error as Error;
        this.logger.error(`Error procesando MQTT: ${err.message}`);
      }
    });

    this.client.on('error', (error) => {
      this.logger.error(`Error MQTT: ${error.message}`);
    });
  }

  onModuleDestroy() {
    if (!this.client) {
      return;
    }
    this.client.end();
    this.logger.log('Conexion MQTT cerrada');
  }

  publishCommand(topic: string, payload: Record<string, unknown>) {
    if (!this.client) {
      this.logger.warn('Cliente MQTT no conectado. Comando no enviado.');
      return { ok: false, message: 'MQTT no conectado' };
    }

    this.client.publish(topic, JSON.stringify(payload));
    this.logger.log(`Comando MQTT enviado a ${topic}`);
    return { ok: true };
  }

  private isValidTelemetry(payload: MqttTelemetryPayload): boolean {
    return (
      typeof payload?.temperature === 'number' &&
      typeof payload?.humidity === 'number' &&
      typeof payload?.fanOn === 'boolean' &&
      typeof payload?.buzzerOn === 'boolean' &&
      (payload?.doorOpen === undefined || typeof payload?.doorOpen === 'boolean')
    );
  }
}
