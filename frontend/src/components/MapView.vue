<template>
  <div ref="el" style="width:100%; height:70vh;"></div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, onUnmounted } from 'vue';
import { Loader } from '@googlemaps/js-api-loader';
import type { Vehicle, TelemetryTick, LatLng } from '@/types';

const props = defineProps<{
  vehicles: Vehicle[];
  lastById: Record<string | number, TelemetryTick | undefined>;
  historyById: Record<string | number, TelemetryTick[] | undefined>;
  showHistory: boolean;
}>();

const el = ref<HTMLDivElement | null>(null);
let map: google.maps.Map | null = null;
let infoWindow: google.maps.InfoWindow | null = null;
const markers = new Map<number, google.maps.Marker>();
const polylines = new Map<number, google.maps.Polyline>();

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

function toLatLng(t: TelemetryTick): LatLng {
  return { lat: t.lat, lng: t.lng };
}

function ensureMarker(v: Vehicle, last?: TelemetryTick) {
  if (!map) return;
  let m = markers.get(v.id);
  if (!m) {
    m = new google.maps.Marker({
      map,
      position: last ? toLatLng(last) : { lat: -23.55, lng: -46.63 },
      title: v.plate,
    });
    m.addListener('click', () => {
      const L = props.lastById[v.id];
      const html = `
        <div style="min-width:220px">
          <strong>${v.plate}</strong><br/>
          ${v.manufacturer} • ${v.model} • ${v.year}<br/>
          Speed: ${L ? Math.round(L.speed) : '-'} km/h<br/>
          Fuel: ${L ? Math.round(L.fuel) : '-'}%<br/>
          Updated: ${L?.at ? new Date(L.at).toLocaleTimeString() : '-'}
        </div>`;
      infoWindow?.setContent(html);
      infoWindow?.open({ anchor: m!, map });
    });
    markers.set(v.id, m);
  }
  if (last) m.setPosition(toLatLng(last));
}

function ensurePolyline(v: Vehicle) {
  if (!map) return;
  let p = polylines.get(v.id);
  const visible = props.showHistory;
  if (!p && visible) {
    p = new google.maps.Polyline({
      map,
      path: [],
      geodesic: true,
      strokeOpacity: 0.9,
      strokeWeight: 3,
    });
    polylines.set(v.id, p);
  }
  if (p) {
    p.setMap(visible ? map : null);
  }
}

function updatePolyline(v: Vehicle) {
  if (!map || !props.showHistory) return;
  const hist = props.historyById[v.id] || [];
  let p = polylines.get(v.id);
  if (!p) return;
  const path = hist.map(toLatLng);
  p.setPath(path);
}

function fitBoundsToVehicles() {
  if (!map) return;
  const bounds = new google.maps.LatLngBounds();
  let count = 0;
  for (const v of props.vehicles) {
    const L = props.lastById[v.id];
    if (L) {
      bounds.extend(toLatLng(L));
      count++;
    }
  }
  if (count > 0) map.fitBounds(bounds);
}

onMounted(async () => {
  const loader = new Loader({ apiKey, version: 'weekly' });
  await loader.load();
  map = new google.maps.Map(el.value as HTMLDivElement, {
    center: { lat: -23.55, lng: -46.63 },
    zoom: 10,
    disableDefaultUI: true,
  });
  infoWindow = new google.maps.InfoWindow();
  // Primeira renderização
  for (const v of props.vehicles) {
    ensureMarker(v, props.lastById[v.id]);
    ensurePolyline(v);
    updatePolyline(v);
  }
  fitBoundsToVehicles();
});

watch(() => props.vehicles, (nv) => {
  if (!map) return;
  for (const v of nv) {
    ensureMarker(v, props.lastById[v.id]);
    ensurePolyline(v);
    updatePolyline(v);
  }
  fitBoundsToVehicles();
}, { deep: true });

watch(() => props.lastById, () => {
  if (!map) return;
  for (const v of props.vehicles) {
    const last = props.lastById[v.id];
    ensureMarker(v, last);
  }
}, { deep: true });

watch(() => props.historyById, () => {
  if (!map) return;
  for (const v of props.vehicles) {
    ensurePolyline(v);
    updatePolyline(v);
  }
}, { deep: true });

watch(() => props.showHistory, () => {
  if (!map) return;
  for (const v of props.vehicles) {
    ensurePolyline(v);
    updatePolyline(v);
  }
});

onUnmounted(() => {
  markers.clear();
  polylines.clear();
  infoWindow?.close();
});
</script>
