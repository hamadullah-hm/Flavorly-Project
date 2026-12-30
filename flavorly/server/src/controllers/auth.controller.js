import { supabaseAdmin } from '../config/supabase.js';

export async function registerUserDirect(req, res, next) {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        status: 'error',
        message: 'Supabase is not configured on the server.',
      });
    }

    const { name, email, password } = req.body || {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Full name must be at least 2 characters.',
      });
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid email address.',
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 6 characters.',
      });
    }

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
      user_metadata: {
        display_name: name.trim(),
      },
    });

    if (error) {
      const msg = error.message || 'Unable to create account.';
      const isDuplicate =
        msg.toLowerCase().includes('already') ||
        msg.toLowerCase().includes('registered') ||
        error.status === 422;

      return res.status(isDuplicate ? 409 : 400).json({
        status: 'error',
        message: isDuplicate
          ? 'An account with this email already exists. Please sign in.'
          : msg,
      });
    }

    return res.status(201).json({
      status: 'ok',
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
}
