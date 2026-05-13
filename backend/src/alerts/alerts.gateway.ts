import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Alert } from './alert.entity';

@WebSocketGateway({ cors: { origin: '*' } })
export class AlertsGateway {
  @WebSocketServer()
  server: Server;

  emitAlertCreated(alert: Alert) {
    this.server.emit('alerts.created', alert);
  }

  emitAlertAcknowledged(payload: { id: string }) {
    this.server.emit('alerts.acknowledged', payload);
  }
}
