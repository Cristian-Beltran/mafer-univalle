export const mqttConfig = {
  enabled: true,
  brokerUrl: 'mqtt://broker.hivemq.com:1883',
  username: '',
  password: '',
  clientId: 'cabinet-backend-dev',
  telemetryTopic: 'cabinet/telemetry',
  lcdMessageTopic: 'cabinet/lcd/messages',
  reconnectPeriodMs: 5000,
  publicPorts: {
    tcp: 1883,
    websocket: 8000,
    tlsTcp: 8883,
    tlsWebsocket: 8884,
  },
};
