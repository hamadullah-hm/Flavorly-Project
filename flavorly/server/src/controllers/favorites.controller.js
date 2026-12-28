export async function getFavorites(req, res, next) {
  try {
    const { data, error } = await req.supabase
      .from('favorites')
      .select('id, recipe_id, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ favorites: data });
  } catch (err) {
    next(err);
  }
}

export async function addFavorite(req, res, next) {
  try {
    const { recipeId } = req.body;
    if (!recipeId) {
      return res.status(400).json({ status: 'error', message: 'recipeId is required' });
    }

    const { data, error } = await req.supabase
      .from('favorites')
      .upsert(
        { user_id: req.user.id, recipe_id: recipeId },
        { onConflict: 'user_id,recipe_id' }
      )
      .select()
      .single();

    if (error) throw error;
    return res.status(201).json({ favorite: data });
  } catch (err) {
    return next(err);
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const { recipeId } = req.params;
    const { error } = await req.supabase
      .from('favorites')
      .delete()
      .eq('user_id', req.user.id)
      .eq('recipe_id', recipeId);

    if (error) throw error;
    return res.json({ deleted: true, recipeId });
  } catch (err) {
    return next(err);
  }
}
