import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Users, Store, DollarSign, Settings, LogOut } from 'lucide-react';

const Sidebar = ({ role }) => {
  const location = useLocation();

  const vendorLinks = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/vendor/dashboard' },
    { icon: ShoppingBag, label: 'Products', path: '/vendor/products' },
    { icon: Store, label: 'Orders', path: '/vendor/orders' },
    { icon: DollarSign, label: 'Earnings', path: '/vendor/earnings' },
  ];

  const adminLinks = [
    { icon: LayoutDashboard, label: 'Overview', path: '/admin/dashboard' },
    { icon: Store, label: 'Vendors', path: '/admin/vendors' },
    { icon: Users, label: 'Users', path: '/admin/users' },
    { icon: ShoppingBag, label: 'All Orders', path: '/admin/orders' },
  ];

  const links = role === 'admin' ? adminLinks : vendorLinks;

  return (
    <aside className="w-64 bg-card border-r flex flex-col h-full min-h-[calc(100vh-73px)]">
      <div className="p-6">
        <h2 className="text-sm font-bold tracking-widest text-muted-foreground uppercase">
          {role === 'admin' ? 'Admin Panel' : 'Vendor Panel'}
        </h2>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          const Icon = link.icon;
          return (
            <Link 
              key={link.path} 
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                isActive 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-primary' : ''} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t mt-auto space-y-2">
        <Link to="#" className="flex items-center gap-3 px-4 py-2 text-muted-foreground hover:text-foreground transition-colors font-medium rounded-lg hover:bg-secondary">
          <Settings size={20} />
          Settings
        </Link>
        <Link to="/login" className="flex items-center gap-3 px-4 py-2 text-destructive hover:bg-destructive/10 transition-colors font-medium rounded-lg">
          <LogOut size={20} />
          Sign Out
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
