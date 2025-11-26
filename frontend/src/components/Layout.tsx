import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calendar, Map, Settings as SettingsIcon, UtensilsCrossed, ShoppingCart, ChefHat, Receipt, Wine, Cake, LogOut } from 'lucide-react';
import { useStore } from '../store/useStore';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { user, logout } = useStore();

  // Role-based navigation
  const getNavItems = () => {
    if (user?.role === 'ORDERS') {
      // iPad staff - only ordering and bookings
      return [
        { path: '/ordering', icon: ShoppingCart, label: 'Take Order' },
        { path: '/bookings', icon: Calendar, label: 'Bookings' },
      ];
    }

    if (user?.role === 'BAR') {
      // Bar staff - bar display + orders (for payment)
      return [
        { path: '/bar', icon: Wine, label: 'Bar Display' },
        { path: '/orders', icon: Receipt, label: 'Orders' },
      ];
    }

    if (user?.role === 'KITCHEN') {
      // Kitchen staff - kitchen display + bookings (with pre-orders, allergies)
      return [
        { path: '/kitchen', icon: ChefHat, label: 'Kitchen Display' },
        { path: '/bookings', icon: Calendar, label: 'Bookings' },
      ];
    }

    // Admin/Manager/Staff - full access
    return [
      { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/orders', icon: Receipt, label: 'Orders' },
      { path: '/bookings', icon: Calendar, label: 'Bookings' },
      { path: '/floor-plan', icon: Map, label: 'Floor Plan' },
      { path: '/menu', icon: UtensilsCrossed, label: 'Menu' },
      { path: '/kitchen', icon: ChefHat, label: 'Kitchen' },
      { path: '/bar', icon: Wine, label: 'Bar' },
      { path: '/desserts', icon: Cake, label: 'Desserts' },
      { path: '/settings', icon: SettingsIcon, label: 'Settings' },
    ];
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-10">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-primary-600">RestaurantOS</h1>
          <p className="text-sm text-gray-500 mt-1">{user?.name}</p>
        </div>

        <nav className="mt-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-primary-600 bg-primary-50 border-r-4 border-primary-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200">
          <button
            onClick={logout}
            className="flex items-center gap-3 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-64 min-h-screen p-8">{children}</main>
    </div>
  );
}
