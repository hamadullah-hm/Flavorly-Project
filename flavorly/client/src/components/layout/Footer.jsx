import { Link } from 'react-router-dom';
import { Instagram, Mail, Share2 } from 'lucide-react';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>
              Thoughtfully curated recipes, effortless weekly meal planning, and
              organized grocery lists crafted for modern home cooks.
            </p>
            <div className="footer-socials">
              <a href="#" className="footer-social-btn" aria-label="Instagram">
                <Instagram size={17} />
              </a>
              <a href="#" className="footer-social-btn" aria-label="Share">
                <Share2 size={17} />
              </a>
              <a href="mailto:hello@flavorly.app" className="footer-social-btn" aria-label="Email">
                <Mail size={17} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Explore</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/recipes">Explore Recipes</Link></li>
              <li><Link to="/meal-planner">Meal Planner</Link></li>
              <li><Link to="/about">About Flavorly</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Workspace</h4>
            <ul className="footer-links">
              <li><Link to="/dashboard">Dashboard Overview</Link></li>
              <li><Link to="/dashboard/recipes">My Recipes</Link></li>
              <li><Link to="/dashboard/meal-planner">Weekly Schedule</Link></li>
              <li><Link to="/dashboard/shopping-list">Shopping List</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Account</h4>
            <ul className="footer-links">
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li><Link to="/forgot-password">Forgot Password</Link></li>
              <li><Link to="/dashboard/settings">Settings</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Flavorly. All rights reserved.</span>
          <span>Phase 1 Frontend Preview — Sample Data Mode</span>
        </div>
      </div>
    </footer>
  );
}
