<template>
  <div class="container">
    <div class="row" style="justify-content:space-between;margin-bottom:12px;">
      <h2 style="margin:0;">Fleet Dashboard</h2>
      <div class="row">
        <input
          class="input"
          v-model="query"
          type="text"
          placeholder="Search by plate"
          @keyup.enter="loadVehicles"
        />
        <button class="button" @click="loadVehicles">Search</button>
        <button class="button" @click="toggleHistory">
          {{ showHistory ? 'Hide history' : 'Show history' }}
        </button>
      </div>
    </div>

    <div class="row" style="align-items:flex-start;">
      <div class="panel" style="flex: 2 1 68%; padding:0; overflow:hidden;">
        <MapView
          :vehicles="vehicles"
          :lastById="telemetry.lastById"
          :historyById="telemetry.historyById"
          :showHistory="showHistory"
        />
      </div>

      <div class="panel" style="flex:1 1 32%; max-height:70vh; overflow:auto;">
        <VehicleList :vehicles="vehicles" :lastById="telemetry.lastById" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { listVehicles } from '@/services/vehicles';
import MapView from '@/components/MapView.vue';
import VehicleList from '@/components/VehicleList.vue';
import { useTelemetry } from '@/composables/useTelemetry';
import type { Vehicle } from '@/types';

const auth = useAuthStore();
const vehicles = ref<Vehicle[]>([]);
const query = ref('');
const showHistory = ref(true);

const telemetry = useTelemetry({ useWebSocket: true });

async function loadVehicles() {
  if (!auth.token) return;
  vehicles.value = await listVehicles(auth.token, query.value || undefined);
}

function toggleHistory() {
  showHistory.value = !showHistory.value;
}

onMounted(async () => {
  if (!auth.user) await auth.fetchMe();
  await loadVehicles();
});
</script>
