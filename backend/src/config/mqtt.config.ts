export const mqttConfig = {
  enabled: true,
  brokerUrl: 'mqtt://broker.hivemq.com:1883',
  username: '',
  password: '',
  clientId: 'cabinet-backend-dev',
  telemetryTopic: 'cabinet/telemetry',
  reconnectPeriodMs: 5000,
  publicPorts: {
    tcp: 1883,
    websocket: 8000,
    tlsTcp: 8883,
    tlsWebsocket: 8884,
  },
};
