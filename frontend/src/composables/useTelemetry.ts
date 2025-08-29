import { io, Socket } from 'socket.io-client';
import { ref, onMounted, onUnmounted } from 'vue';
import type { TelemetryTick } from '@/types';

type TelemetryOptions = {
  useWebSocket?: boolean;
};

export function useTelemetry({ useWebSocket = true }: TelemetryOptions = {}) {
  const ticks = ref<TelemetryTick[]>([]);
  const lastById = ref<Record<string, TelemetryTick>>({});
  const historyById = ref<Record<string, TelemetryTick[]>>({});
  let socket: Socket | null = null;
  let pollHandle: number | null = null;

  const HTTP = import.meta.env.VITE_TELEMETRY_HTTP as string;
  const SOCKET_PATH = import.meta.env.VITE_TELEMETRY_SOCKET_PATH as string;

  async function fetchSnapshot() {
    const res = await fetch(`${HTTP}/api/v1/telemetry/positions`);
    const data = await res.json();
    const arr: TelemetryTick[] = data?.vehicles ?? data?.ticks ?? []; // tolerante a formatos
    ticks.value = arr;
    for (const t of arr) {
      lastById.value[t.id] = t;
      if (!historyById.value[t.id]) historyById.value[t.id] = [];
      historyById.value[t.id].push(t);
    }
  }

  function startPolling() {
    pollHandle = window.setInterval(fetchSnapshot, 5000);
  }

  function stopPolling() {
    if (pollHandle) {
      clearInterval(pollHandle);
      pollHandle = null;
    }
  }

  function connectWS() {
    socket = io(HTTP, {
      path: SOCKET_PATH,
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      // ok
    });

    socket.on('telemetry:tick', (t: TelemetryTick) => {
      lastById.value[t.id] = t;
      if (!historyById.value[t.id]) historyById.value[t.id] = [];
      historyById.value[t.id].push(t);
    });

    socket.on('disconnect', () => {
      // fallback: polling
      startPolling();
    });
  }

  onMounted(async () => {
    await fetchSnapshot();
    if (useWebSocket) {
      connectWS();
    } else {
      startPolling();
    }
  });

  onUnmounted(() => {
    if (socket && socket.connected) socket.disconnect();
    stopPolling();
  });

  return { ticks, lastById, historyById, fetchSnapshot };
}
