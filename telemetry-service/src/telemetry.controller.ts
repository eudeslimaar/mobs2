import { Body, Controller, Get, Post } from '@nestjs/common';
import { TelemetryGateway } from './telemetry.gateway';
import { TelemetryService } from './telemetry.service';

@Controller()
export class TelemetryController {
  constructor(
    private readonly gateway: TelemetryGateway,
    private readonly svc: TelemetryService,
  ) {}

  @Get('health')
  health() {
    return { ok: true, at: new Date().toISOString() };
  }

  @Get('api/v1/telemetry/positions')
  current() {
    return this.svc.getSnapshot();
  }

  @Post('api/v1/telemetry/events')
  broadcast(@Body() body: any) {
    const normalized = this.svc.normalizeInbound(body);
    this.gateway.server.emit('event', normalized);
    return { delivered: true, event: normalized };
  }
}
