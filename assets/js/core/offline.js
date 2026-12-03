const CACHE_NAME = /^kodingu-v\d+$/;

function activeCacheName(worker) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const finish = (name) => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(name);
    };
    const timeout = setTimeout(() => finish(null), 1200);
    channel.port1.onmessage = ({ data }) => finish(data);
    try {
      worker.postMessage({ type: 'offline-cache-name' }, [channel.port2]);
    } catch {
      channel.port2.close();
      finish(null);
    }
  });
}

export async function probeCachedPaths(paths) {
  const missing = { supported: false, cached: [] };
  const worker = navigator.serviceWorker?.controller;
  if (typeof caches === 'undefined' || !worker) return missing;
  try {
    const name = await activeCacheName(worker);
    if (typeof name !== 'string' || !CACHE_NAME.test(name)) return missing;
    const results = await Promise.all([...new Set(paths)].map(async (path) => {
      const response = await caches.match(path, { cacheName: name });
      const mime = (response?.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const accepted = path.endsWith('.js') ? ['text/javascript', 'application/javascript'] : ['text/html'];
      return response?.status === 200 && !response.redirected && accepted.includes(mime) ? path : null;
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
