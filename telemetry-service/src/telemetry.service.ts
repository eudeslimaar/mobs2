import { Injectable } from '@nestjs/common';

export type VehiclePosition = {
  id: string;
  lat: number;
  lng: number;
  speed: number;    // km/h
  fuel: number;     // 0..100 %
};

@Injectable()
export class TelemetryService {
  private fleet: VehiclePosition[] = [];

  constructor() {
    this.fleet = [
      { id: 'V-001', lat: -23.55052, lng: -46.63331, speed: 40, fuel: 90 },
      { id: 'V-002', lat: -22.90685, lng: -43.17290, speed: 50, fuel: 80 },
      { id: 'V-003', lat: -19.91668, lng: -43.93449, speed: 35, fuel: 70 },
    ];
  }

  getSnapshot() {
    return { at: new Date().toISOString(), vehicles: this.fleet };
  }

  tick(): void {
    for (const v of this.fleet) {
      const signLat = Math.random() < 0.5 ? -1 : 1;
      const signLng = Math.random() < 0.5 ? -1 : 1;

      const dLat = signLat * (0.0003 + Math.random() * 0.0007);
      const dLng = signLng * (0.0003 + Math.random() * 0.0007);

      v.lat = this.round6(v.lat + dLat);
      v.lng = this.round6(v.lng + dLng);

      const dSpeed = (Math.random() - 0.5) * 14;
      v.speed = this.clamp(v.speed + dSpeed, 0, 120);

      v.fuel = this.clamp(v.fuel - (0.05 + Math.random() * 0.25), 0, 100);
    }
  }

  buildTick() {
    this.tick();
    return this.getSnapshot();
  }

  normalizeInbound(body: any) {
    return {
      type: String(body?.type ?? 'unknown'),
      data: body?.data ?? null,
      at: new Date().toISOString(),
    };
  }

  private clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
  }

  private round6(n: number) {
    return Math.round(n * 1e6) / 1e6;
  }
}
