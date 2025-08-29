export interface TelemetryPoint {
  vehicleId: string;
  lat: number;
  lng: number;
  speed?: number;
  ts: number;
}
