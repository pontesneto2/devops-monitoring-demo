const express = require('express');
const client = require('prom-client');

const app = express();
app.use(express.json());

// Registry e coleta default
const register = new client.Registry();
client.collectDefaultMetrics({ register, prefix: 'demo_app_' });

// Métricas customizadas
const httpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total de requisições HTTP',
  labelNames: ['method', 'route', 'status'],
});

const httpErrors = new client.Counter({
  name: 'http_errors_total',
  help: 'Total de erros 5xx',
  labelNames: ['route'],
});

const httpDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duração das requisições em segundos',
  labelNames: ['route', 'method', 'status'],
  buckets: [0.05, 0.1, 0.2, 0.5, 1, 2, 5],
});

const queueGauge = new client.Gauge({
  name: 'queue_jobs',
  help: 'Tamanho da fila simulada',
});

register.registerMetric(httpRequests);
register.registerMetric(httpErrors);
register.registerMetric(httpDuration);
register.registerMetric(queueGauge);

// Simula uma fila crescendo/descendo
let queueSize = 0;
setInterval(() => {
  queueSize = Math.max(0, queueSize + Math.floor(Math.random() * 5) - 2);
  queueGauge.set(queueSize);
}, 3000);

// Middleware para medir duração por rota
function metrics(route) {
  return async (req, res, next) => {
    const end = httpDuration.startTimer({ route, method: req.method });
    res.on('finish', () => {
      const status = res.statusCode;
      httpRequests.inc({ method: req.method, route, status });
      end({ status });
      if (status >= 500) httpErrors.inc({ route });
    });
    next();
  };
}

// Rotas de demo
app.get('/health', metrics('/health'), (req, res) => {
  res.json({ status: 'ok', ts: Date.now() });
});

app.get('/slow', metrics('/slow'), async (req, res) => {
  const ms = Number(req.query.ms || 800);
  await new Promise(r => setTimeout(r, ms));
  res.json({ slow: `${ms}ms` });
});

app.get('/error', metrics('/error'), (req, res) => {
  res.status(500).json({ error: 'simulated failure' });
});

app.get('/work', metrics('/work'), async (req, res) => {
  queueSize += 3;
  await new Promise(r => setTimeout(r, 200 + Math.random() * 500));
  queueSize = Math.max(0, queueSize - 1);
  res.json({ done: true, queueSize });
});

// Endpoint de métricas para o Prometheus
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API on :${port}`));
