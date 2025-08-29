import { Test, TestingModule } from '@nestjs/testing';
import { TelemetryService } from '../src/telemetry.service';

describe('TelemetryService', () => {
  let service: TelemetryService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TelemetryService],
    }).compile();
    service = module.get<TelemetryService>(TelemetryService);
  });

  it('should produce a snapshot with vehicles', () => {
    const snap = service.getSnapshot();
    expect(snap).toHaveProperty('at');
    expect(Array.isArray(snap.vehicles)).toBe(true);
    expect(snap.vehicles.length).toBeGreaterThanOrEqual(1);
    const v = snap.vehicles[0];
    expect(v).toHaveProperty('id');
    expect(typeof v.lat).toBe('number');
    expect(typeof v.lng).toBe('number');
    expect(typeof v.speed).toBe('number');
    expect(typeof v.fuel).toBe('number');
  });

  it('tick should change positions or fuel and keep ranges', () => {
    const before = service.getSnapshot().vehicles.map(v => ({ ...v }));
    service.tick();
    const after = service.getSnapshot().vehicles;

    expect(after.length).toBe(before.length);

    for (let i = 0; i < after.length; i++) {
      const a = after[i], b = before[i];
      const changed = a.lat !== b.lat || a.lng !== b.lng || a.fuel !== b.fuel || a.speed !== b.speed;
      expect(changed).toBe(true);
      expect(a.speed).toBeGreaterThanOrEqual(0);
      expect(a.speed).toBeLessThanOrEqual(120);
      expect(a.fuel).toBeGreaterThanOrEqual(0);
      expect(a.fuel).toBeLessThanOrEqual(100);
    }
  });
});
