// Build-time only: downloaded third-party resources are not trusted markup.
export async function readBoundedResponse(response, maxBytes) {
  if (!response.ok || !response.body) throw new Error('Asset request failed: ' + response.status);
  const declared = Number(response.headers.get('content-length'));
  if (declared > maxBytes) throw new Error('Asset exceeds the download budget.');
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new Error('Asset exceeds the download budget.');
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, bytes);
}

const GEOMETRY = {
  path: ['d'],
  circle: ['cx', 'cy', 'r'],
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
  line: ['x1', 'x2', 'y1', 'y2'],
  polyline: ['points'],
  polygon: ['points'],
  ellipse: ['cx', 'cy', 'rx', 'ry']
};

export function validateIconBody(body) {
  if (typeof body !== 'string' || !body.trim() || body.length > 32768) return false;
  const elements = Array.from(body.matchAll(/<([a-z]+)([^<>]*)\/>/g));
  if (!elements.length || elements.map((match) => match[0]).join(' ') !== body.replace(/\s+/g, ' ').trim()) return false;
  return elements.every(([, tag, attributes]) => {
    if (!Object.hasOwn(GEOMETRY, tag)) return false;
    const attrs = Array.from(attributes.trim().matchAll(/([a-z][a-z0-9]*)="([^"]*)"/g));
    if (!attrs.length || attrs.map((match) => match[0]).join(' ') !== attributes.trim()) return false;
    if (new Set(attrs.map((match) => match[1])).size !== attrs.length) return false;
    return attrs.every(([, key, value]) => GEOMETRY[tag].includes(key) &&
      (key === 'd' ? /^[MmZzLlHhVvCcSsQqTtAaEe0-9.,+\s-]+$/.test(value) : /^[0-9.,+\sEe-]+$/.test(value)));
  });
}
