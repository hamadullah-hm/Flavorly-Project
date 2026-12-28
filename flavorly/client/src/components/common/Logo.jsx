import { Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';

export default function Logo({ light = false, to = '/' }) {
  return (
    <Link to={to} className={`logo ${light ? 'logo--light' : ''}`}>
      <span className="logo-mark" aria-hidden="true">
        <UtensilsCrossed size={19} strokeWidth={2.2} />
      </span>
      <span>Flavorly</span>
    </Link>
  );
}
