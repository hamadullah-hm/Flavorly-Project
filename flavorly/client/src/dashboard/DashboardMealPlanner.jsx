import { CalendarDays } from 'lucide-react';
import MealPlanner from '../pages/MealPlanner';
import { useMealPlan } from '../context/MealPlanContext';

export default function DashboardMealPlanner() {
  const { totalPlannedMeals } = useMealPlan();

  return (
    <div>
      <div className="panel-card-header" style={{ marginBottom: '24px' }}>
        <div>
          <h2>Weekly Meal Planner</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
            Click any slot to add, swap, or remove recipes for Monday through Sunday.
          </p>
        </div>
        <span className="badge badge-success">
          <CalendarDays size={14} />
          {totalPlannedMeals} meals planned
        </span>
      </div>

      <MealPlanner embedded />
    </div>
  );
}
