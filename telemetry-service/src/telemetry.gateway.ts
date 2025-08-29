import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { TelemetryService } from './telemetry.service';

@WebSocketGateway({
  cors: { origin: true, credentials: true },
  namespace: '/telemetry',
})
export class TelemetryGateway {
  @WebSocketServer()
  server!: Server;

  private timer?: NodeJS.Timeout;

  constructor(private readonly svc: TelemetryService) {}

  afterInit() {
    const enabled = (process.env.WS_ENABLED ?? 'true') === 'true';
    const tickMs = Number(process.env.TICK_MS ?? 5000);
    if (enabled) {
      this.timer = setInterval(() => {
        const payload = this.svc.buildTick();
        this.server.emit('positions', payload);
      }, tickMs);
    }
  }

  handleConnection(client: Socket) {
    // eslint-disable-next-line no-console
    console.log('telemetry ws connected', client.id);
  }

  handleDisconnect(client: Socket) {
    // eslint-disable-next-line no-console
    console.log('telemetry ws disconnected', client.id);
  }

  @SubscribeMessage('event')
  onInbound(@MessageBody() body: any, @ConnectedSocket() _client: Socket) {
    const normalized = this.svc.normalizeInbound(body);
    this.server.emit('event', normalized);
    return { ok: true };
  }
}
