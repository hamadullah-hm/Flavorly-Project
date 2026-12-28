export async function getMealPlans(req, res, next) {
  try {
    const { data, error } = await req.supabase
      .from('meal_plans')
      .select('id, day_of_week, meal_type, recipe_id, updated_at')
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ mealPlans: data });
  } catch (err) {
    next(err);
  }
}

export async function upsertMealPlan(req, res, next) {
  try {
    const { dayOfWeek, mealType, recipeId } = req.body;
    if (!dayOfWeek || !mealType || !recipeId) {
      return res.status(400).json({
        status: 'error',
        message: 'dayOfWeek, mealType, and recipeId are required',
      });
    }

    const { data, error } = await req.supabase
      .from('meal_plans')
      .upsert(
        {
          user_id: req.user.id,
          day_of_week: dayOfWeek,
          meal_type: mealType,
          recipe_id: recipeId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,day_of_week,meal_type' }
      )
      .select()
      .single();

    if (error) throw error;
    return res.status(200).json({ mealPlan: data });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMealPlan(req, res, next) {
  try {
    const { dayOfWeek, mealType } = req.params;
    const { error } = await req.supabase
      .from('meal_plans')
      .delete()
      .eq('user_id', req.user.id)
      .eq('day_of_week', dayOfWeek)
      .eq('meal_type', mealType);

    if (error) throw error;
    return res.json({ deleted: true, dayOfWeek, mealType });
  } catch (err) {
    return next(err);
  }
}
