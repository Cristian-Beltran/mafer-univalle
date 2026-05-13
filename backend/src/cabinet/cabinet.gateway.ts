import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { IngestReadingDto } from './dto/ingest-reading.dto';

@WebSocketGateway({ cors: { origin: '*' } })
export class CabinetGateway {
  @WebSocketServer()
  server: Server;

  emitReading(reading: IngestReadingDto) {
    this.server.emit('cabinet.reading', reading);
  }
}
