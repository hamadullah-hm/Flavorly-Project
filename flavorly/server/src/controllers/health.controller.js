import { isSupabaseConfigured, supabaseAdmin } from '../config/supabase.js';

export function getHealthStatus(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'flavorly-api',
    supabaseConfigured: isSupabaseConfigured,
    hasAdminClient: Boolean(supabaseAdmin),
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
  });
}
