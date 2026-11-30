(() => {
  const payloadNode = document.getElementById('kodingu-preflight-source');
  let token = document.body.dataset.kodinguPreflightToken || '';
  let targetOrigin = document.body.dataset.kodinguPreflightTargetOrigin || '';
  let finished = false;
  let worker = null;
  let workerUrl = '';
  let sourceUrl = '';
  let timer = 0;

  const finish = (result) => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    worker?.terminate();
    if (workerUrl) URL.revokeObjectURL(workerUrl);
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (targetOrigin) {
      parent.postMessage({ channel: 'kodingu-preflight', token, result }, targetOrigin);
    }
  };

  let payload;
  try {
    payload = JSON.parse(payloadNode?.textContent || '{}');
  } catch (error) {
    finish('unavailable');
    return;
  }
  token = String(payload.token || token);
  targetOrigin = String(payload.targetOrigin || targetOrigin);
  const source = String(payload.source || '');
  const workerSource = String(payload.workerSource || '');

  try {
    // The worker is created inside this sandbox, so it inherits an opaque
    // origin: no site storage, cache, or cookies. It still runs off the page
    // thread, so an endless loop can be terminated.
    sourceUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const workerCode = `((load) => {
      ${workerSource}
      self.postMessage({ token: ${JSON.stringify(token)}, state: 'started' });
      try { load(${JSON.stringify(sourceUrl)}); }
      catch (error) {
        if (error.name === 'NetworkError' || error.name === 'SecurityError') {
          self.postMessage({ token: ${JSON.stringify(token)}, state: 'unavailable' });
          return;
        }
      }
      self.postMessage({ token: ${JSON.stringify(token)}, state: 'ok' });
    })(self.importScripts.bind(self));`;
    workerUrl = URL.createObjectURL(new Blob([workerCode], { type: 'text/javascript' }));
    worker = new Worker(workerUrl);
    worker.onmessage = (event) => {
      if (event.data?.token !== token) return;
      if (event.data.state === 'started') {
        timer = window.setTimeout(() => finish('timeout'), 4000);
      } else {
        finish(event.data.state === 'ok' ? 'ok' : 'unavailable');
      }
    };
    worker.onerror = () => finish('unavailable');
  } catch (error) {
    console.warn('Kodingu: the preflight worker could not start.', error);
    finish('unavailable');
  }
})();
