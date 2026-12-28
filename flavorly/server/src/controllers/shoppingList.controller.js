export async function getShoppingList(req, res, next) {
  try {
    const { data, error } = await req.supabase
      .from('shopping_list_items')
      .select('id, name, quantity, category, checked, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ items: data });
  } catch (err) {
    next(err);
  }
}

export async function createShoppingItem(req, res, next) {
  try {
    const { name, quantity, category } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ status: 'error', message: 'Item name is required' });
    }

    const { data, error } = await req.supabase
      .from('shopping_list_items')
      .insert({
        user_id: req.user.id,
        name: name.trim(),
        quantity: (quantity || '1').trim(),
        category: category || 'Others',
        checked: false,
      })
      .select()
      .single();

    if (error) throw error;
    return res.status(201).json({ item: data });
  } catch (err) {
    return next(err);
  }
}

export async function updateShoppingItem(req, res, next) {
  try {
    const { id } = req.params;
    const updates = {};
    if (req.body.quantity !== undefined) updates.quantity = String(req.body.quantity).trim();
    if (req.body.checked !== undefined) updates.checked = Boolean(req.body.checked);
    if (req.body.category !== undefined) updates.category = req.body.category;

    const { data, error } = await req.supabase
      .from('shopping_list_items')
      .update(updates)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    return res.json({ item: data });
  } catch (err) {
    return next(err);
  }
}

export async function deleteShoppingItem(req, res, next) {
  try {
    const { id } = req.params;
    const { error } = await req.supabase
      .from('shopping_list_items')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    return res.json({ deleted: true, id });
  } catch (err) {
    return next(err);
  }
}
