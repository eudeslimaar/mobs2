export type LatLng = { lat: number; lng: number };

export type TelemetryTick = {
  id: string;        // vehicle id
  lat: number;
  lng: number;
  speed: number;
  fuel: number;
  at: string;        // ISO datetime
};

export type Vehicle = {
  id: number;
  plate: string;
  model: string;
  manufacturer: string;
  year: number;
};
