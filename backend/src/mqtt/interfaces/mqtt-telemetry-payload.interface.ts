export interface MqttTelemetryPayload {
  temperature: number;
  humidity: number;
  fanOn: boolean;
  buzzerOn: boolean;
  doorOpen?: boolean;
}
