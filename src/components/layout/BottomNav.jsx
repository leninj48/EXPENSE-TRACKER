/**
 * BottomNav — Mobile bottom navigation bar.
 * 5 tabs: Dashboard, Expenses, Add (FAB-style), Reports, Settings
 */
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ListOrdered, PlusCircle, BarChart3, Settings2
} from 'lucide-react';

const navItems = [
  { to: '/',            icon: LayoutDashboard, label: 'Home'     },
  { to: '/transactions',icon: ListOrdered,     label: 'Expenses' },
  { to: '/add-expense', icon: PlusCircle,      label: 'Add',     isCenter: true },
  { to: '/reports',     icon: BarChart3,       label: 'Reports'  },
  { to: '/settings',    icon: Settings2,       label: 'Settings' },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {navItems.map(({ to, icon: Icon, label, isCenter }) => {
        const isActive = location.pathname === to;

        if (isCenter) {
          return (
            <button
              key={to}
              id="nav-add-btn"
              onClick={() => navigate(to)}
              aria-label="Add expense"
              className="
                flex flex-col items-center justify-center flex-1 h-full
                -translate-y-3 transition-transform duration-200
                active:scale-90
              "
            >
              <span className="
                flex items-center justify-center w-14 h-14 rounded-full
                bg-gradient-primary text-white shadow-primary
                transition-all duration-200 hover:scale-105
              ">
                <Icon size={26} strokeWidth={2.5} />
              </span>
            </button>
          );
        }

        return (
          <button
            key={to}
            id={`nav-${label.toLowerCase()}-btn`}
            onClick={() => navigate(to)}
            aria-label={label}
            className={`nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon
              size={22}
              strokeWidth={isActive ? 2.5 : 1.8}
              className="transition-all duration-200"
            />
            <span className={`text-[10px] font-semibold transition-all duration-200 ${
              isActive ? 'opacity-100' : 'opacity-60'
            }`}>
              {label}
            </span>
            {/* Active indicator dot */}
            {isActive && (
              <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary-500" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
