import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-stone-divider bg-snow-canvas/80 backdrop-blur-md">
      <div className="mx-auto max-w-[1200px] px-6 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-royal-signal flex items-center justify-center text-white font-semibold text-lg select-none">
            r
          </div>
          <span className="font-sans font-semibold text-[18px] tracking-tight text-midnight-ink">
            ZakatFlow <span className="text-[12px] font-medium text-ash-helper uppercase tracking-widest ml-1 bg-lavender-wash px-1.5 py-0.5 rounded-full">flow</span>
          </span>
        </Link>

        {/* Center Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`font-sans text-[15px] font-medium transition-colors hover:text-royal-signal ${
              isActive('/') ? 'text-royal-signal' : 'text-graphite-body'
            }`}
          >
            Calculator
          </Link>
          
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className={`font-sans text-[15px] font-medium transition-colors hover:text-royal-signal ${
                isActive('/dashboard') ? 'text-royal-signal' : 'text-graphite-body'
              }`}
            >
              Dashboard
            </Link>
          )}

          {isAuthenticated && isAdmin && (
            <Link
              to="/admin/dashboard"
              className={`font-sans text-[15px] font-medium transition-colors hover:text-royal-signal ${
                isActive('/admin/dashboard') ? 'text-royal-signal' : 'text-graphite-body'
              }`}
            >
              Admin Settings
            </Link>
          )}
        </div>

        {/* Right Side CTAs */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline font-sans text-body-sm text-slate-caption">
                Salam, <strong className="text-graphite-body">{user.name}</strong>
              </span>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="rounded-full border-royal-signal text-royal-signal hover:bg-lavender-wash px-5 py-1.5 h-auto text-[14px] font-medium"
              >
                Log Out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="font-sans text-[15px] font-medium text-graphite-body hover:text-royal-signal transition-colors mr-2"
              >
                Log in
              </Link>
              
              <Link to="/register">
                <Button
                  variant="outline"
                  className="rounded-full border-royal-signal text-royal-signal hover:bg-lavender-wash px-5 py-1.5 h-auto text-[14px] font-medium"
                >
                  Get started free
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
