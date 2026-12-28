import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ActivityProvider } from './context/ActivityContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { MealPlanProvider } from './context/MealPlanContext';
import { ShoppingListProvider } from './context/ShoppingListContext';
import ScrollToTop from './components/common/ScrollToTop';
import CustomCursor from './components/common/CustomCursor';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import Recipes from './pages/Recipes';
import RecipeDetail from './pages/RecipeDetail';
import MealPlanner from './pages/MealPlanner';
import About from './pages/About';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';

// Dashboard Pages
import Overview from './dashboard/Overview';
import MyRecipes from './dashboard/MyRecipes';
import DashboardMealPlanner from './dashboard/DashboardMealPlanner';
import ShoppingList from './dashboard/ShoppingList';
import Profile from './dashboard/Profile';
import Settings from './dashboard/Settings';

export default function App() {
  return (
    <AuthProvider>
      <ActivityProvider>
        <FavoritesProvider>
          <MealPlanProvider>
            <ShoppingListProvider>
              <BrowserRouter>
                <CustomCursor />
                <ScrollToTop />
                <Routes>
                  {/* Public Website Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/recipes" element={<Recipes />} />
                    <Route path="/recipes/:id" element={<RecipeDetail />} />
                    <Route path="/meal-planner" element={<MealPlanner />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                  </Route>

                  {/* Protected Dashboard Routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Overview />} />
                    <Route path="recipes" element={<MyRecipes />} />
                    <Route path="meal-planner" element={<DashboardMealPlanner />} />
                    <Route path="shopping-list" element={<ShoppingList />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </ShoppingListProvider>
          </MealPlanProvider>
        </FavoritesProvider>
      </ActivityProvider>
    </AuthProvider>
  );
}
