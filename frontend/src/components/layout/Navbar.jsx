import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, PackageSearch, Activity, LogOut, ReceiptText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const isCustomer = user?.roles?.includes('CUSTOMER');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 border-b border-white/10 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* Logo + greeting */}
        <div className="flex items-center gap-4">
          <Link to="/" className="text-2xl font-bold text-gradient tracking-tighter flex items-center gap-2">
            <PackageSearch size={28} className="text-primary" />
            NexusMart
          </Link>
          {user && (
            <span className="hidden sm:block text-sm text-foreground/50">
              Hi, <span className="font-semibold text-foreground">{user.firstName}</span> 👋
            </span>
          )}
        </div>
        
        {/* Navigation Links */}
        <div className="hidden md:flex space-x-8 text-sm font-medium">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          {isCustomer && (
            <Link to="/orders" className="hover:text-primary transition-colors flex items-center gap-1">
              <ReceiptText size={16} /> Orders
            </Link>
          )}
          <Link to="/vendor/dashboard" className="hover:text-primary transition-colors">Vendor Hub</Link>
          <Link to="/admin/dashboard" className="hover:text-primary transition-colors flex items-center gap-1">
            <Activity size={16} /> Admin
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-6">
          {isCustomer && (
            <Link to="/orders" title="Order history" className="md:hidden text-foreground hover:text-primary transition-colors">
              <ReceiptText size={24} />
            </Link>
          )}

          <Link to="/cart" className="relative text-foreground hover:text-primary transition-colors">
            <ShoppingCart size={24} />
            {(cart?.totalItems ?? 0) > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full min-w-[20px] px-1 h-5 flex items-center justify-center font-bold shadow-md">
                {cart.totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              {/* User info badge */}
              <div className="hidden md:flex items-center gap-2 text-sm font-medium">
                <User size={16} className="text-primary" />
                <span className="text-foreground/80">
                  {user.email || 'Account'}
                </span>
                <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full capitalize font-semibold">
                  {/* Show highest-priority role from array */}
                  {(user.roles?.includes('ADMIN') ? 'Admin'
                    : user.roles?.includes('VENDOR') ? 'Vendor'
                    : 'Customer')}
                </span>
              </div>
              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white px-5 py-2 rounded-full font-medium transition-all shadow-lg shadow-red-500/30 hover:shadow-red-500/50"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2 rounded-full font-medium transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50"
            >
              <User size={18} />
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
