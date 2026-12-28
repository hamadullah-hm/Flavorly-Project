import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/variables.css';
import './styles/global.css';
import './styles/navbar.css';
import './styles/footer.css';
import './styles/recipe-card.css';
import './styles/home.css';
import './styles/recipes.css';
import './styles/recipe-detail.css';
import './styles/meal-planner.css';
import './styles/auth.css';
import './styles/about.css';
import './styles/dashboard.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
