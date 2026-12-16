export function logger(req, res, next) {
  const start = performance.now();
  res.on('finish', () => {
    if (process.env.NODE_ENV === 'test') return;
    const ms = (performance.now() - start).toFixed(1);
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
}
