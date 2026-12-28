export function getHealthStatus(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'flavorly-api',
    phase: '1 (scaffold)',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
  });
}
