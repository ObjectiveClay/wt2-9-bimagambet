export function send(res, status, type, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

export const sendHtml = (res, status, html, headers) =>
  send(res, status, 'text/html; charset=utf-8', html, headers);

export const sendJson = (res, status, data) =>
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(data));

export const parseQuery = (params) => Object.fromEntries(params);

export function readBody(req, limit = 10 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        req.removeAllListeners('data');
        req.pause(); // stop reading
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
