const CACHE_NAME = /^kodingu-v\d+$/;
const REPAIR_TIMEOUT = 60000;

function workerRequest(worker, type, wait = 1200) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const finish = (name) => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(name);
    };
    const timeout = setTimeout(() => finish(null), wait);
    channel.port1.onmessage = ({ data }) => finish(data);
    try {
      worker.postMessage({ type }, [channel.port2]);
    } catch {
      channel.port2.close();
      finish(null);
    }
  });
}

function acceptedTypes(path) {
  if (path.endsWith('.json')) return ['application/json'];
  if (path.endsWith('.js')) return ['text/javascript', 'application/javascript'];
  if (path.endsWith('.css')) return ['text/css'];
  if (path.endsWith('.woff2')) return ['font/woff2', 'application/font-woff2'];
  return ['text/html'];
}

export async function probeCachedPaths(paths) {
  const missing = { supported: false, cached: [] };
  const worker = navigator.serviceWorker?.controller;
  if (typeof caches === 'undefined' || !worker) return missing;
  try {
    const name = await workerRequest(worker, 'offline-cache-name');
    if (typeof name !== 'string' || !CACHE_NAME.test(name)) return missing;
    const results = await Promise.all([...new Set(paths)].map(async (path) => {
      const response = await caches.match(path, { cacheName: name });
      const mime = (response?.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      return response?.status === 200 && !response.redirected && acceptedTypes(path).includes(mime) ? path : null;
    }));
    if (navigator.serviceWorker.controller !== worker) return missing;
    return { supported: true, cached: results.filter(Boolean) };
  } catch {
    return missing;
  }
}

export function offlineReadingPaths(lesson) {
  return [`/lessons/${lesson}.html`, `/lessons/${lesson}`];
}

export async function repairOfflineCache() {
  const worker = navigator.serviceWorker?.controller;
  if (!worker) return null;
  const result = await workerRequest(worker, 'offline-repair', REPAIR_TIMEOUT);
  return navigator.serviceWorker.controller === worker && result?.type === 'offline-repair-result'
    ? result : null;
}
