import { createUserSupabaseClient, supabaseAdmin } from '../config/supabase.js';

export async function requireAuth(req, res, next) {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        status: 'error',
        message: 'Supabase is not configured on the server.',
      });
    }

    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required. Missing Bearer token.',
      });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid or expired session token.',
      });
    }

    req.user = data.user;
    req.supabase = createUserSupabaseClient(token) || supabaseAdmin;
    return next();
  } catch (err) {
    return next(err);
  }
}
