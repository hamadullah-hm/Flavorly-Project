export async function getProfile(req, res, next) {
  try {
    const { data, error } = await req.supabase
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) throw error;
    res.json({ profile: data });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const allowed = [
      'display_name',
      'bio',
      'avatar_url',
      'dietary_preference',
      'weekly_reminder',
      'metric_units',
    ];
    const updates = { id: req.user.id, email: req.user.email, updated_at: new Date().toISOString() };
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const { data, error } = await req.supabase
      .from('profiles')
      .upsert(updates, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;
    res.json({ profile: data });
  } catch (err) {
    next(err);
  }
}
