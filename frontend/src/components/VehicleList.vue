<template>
  <div>
    <h3 style="margin-top:0;">Vehicles ({{ vehicles.length }})</h3>
    <div v-for="v in vehicles" :key="v.id" class="panel" style="margin-bottom:8px;">
      <div class="row" style="justify-content:space-between;">
        <strong>{{ v.plate }}</strong>
        <span class="muted">{{ v.manufacturer }} • {{ v.model }} • {{ v.year }}</span>
      </div>
      <div class="row" style="margin-top:6px;gap:16px;">
        <span>Speed: {{ fmt(lastById[v.id]?.speed) }} km/h</span>
        <span>Fuel: {{ fmt(lastById[v.id]?.fuel) }}%</span>
        <span>Updated: {{ lastById[v.id]?.at ? new Date(lastById[v.id].at).toLocaleTimeString() : '-' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Vehicle, TelemetryTick } from '@/types';

defineProps<{
  vehicles: Vehicle[];
  lastById: Record<string | number, TelemetryTick | undefined>;
}>();

function fmt(x: number | undefined) {
  return typeof x === 'number' ? Math.round(x) : '-';
}
</script>

<style scoped>
.muted { color: var(--muted); }
</style>
