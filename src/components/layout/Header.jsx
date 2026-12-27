import { Search, User, Menu, Store, Settings, CreditCard, Shield, HelpCircle, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import NotificationBell from '../NotificationBell';
import api from '../../utils/api';

export default function Header({ onToggleSidebar }) {
  const [adminUser, setAdminUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = () => {
      const adminUserStr = localStorage.getItem('user');
      setAdminUser(adminUserStr ? JSON.parse(adminUserStr) : null);
    };
    
    loadUser();
    
    window.addEventListener('profileUpdated', loadUser);
    return () => window.removeEventListener('profileUpdated', loadUser);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    setIsMenuOpen(false);
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error', err);
    }
    localStorage.removeItem('user');
    localStorage.removeItem('adminLoginTime');
    navigate('/login');
  };

  return (
    <header className="h-16 glass flex items-center justify-between px-3 sm:px-6 z-10 sticky top-0 shrink-0 gap-3">
      {/* Left: Mobile hamburger menu toggle + Search Bar */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-colors shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center w-full max-w-xs sm:max-w-sm md:max-w-md relative min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 shrink-0" />
          <input 
            type="text" 
            placeholder="Search clients, packages..." 
            className="w-full pl-9 pr-3 py-1.5 sm:py-2 bg-slate-100/60 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-xs sm:text-sm placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-2 sm:gap-4 md:gap-6 shrink-0">
        <NotificationBell userId={adminUser?._id} />
        
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 sm:gap-3 border-l border-slate-200 pl-2.5 sm:pl-4 md:pl-6 hover:bg-slate-50/70 p-1 sm:p-1.5 rounded-xl transition-colors cursor-pointer group shrink-0 text-left"
          >
            <div className="text-right hidden sm:block">
              <p className="text-xs sm:text-sm font-semibold text-slate-700 group-hover:text-blue-600 transition-colors truncate max-w-[130px] md:max-w-[180px]">
                {adminUser?.name || 'Admin User'}
              </p>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate max-w-[130px] md:max-w-[180px] hidden md:block">
                {adminUser?.email || 'superadmin@platform.com'}
              </p>
            </div>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-xs group-hover:bg-slate-800 transition-colors overflow-hidden shrink-0">
              {adminUser?.avatar ? (
                <img 
                  src={typeof adminUser.avatar === 'string' ? adminUser.avatar : adminUser.avatar.secure_url} 
                  alt="Profile" 
                  className="w-full h-full object-cover" 
                />
              ) : adminUser?.name ? (
                <span>{adminUser.name.charAt(0).toUpperCase()}</span>
              ) : (
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </div>
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white shadow-xl border border-slate-200/80 py-2 z-50">
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-2.5 hover:bg-slate-50 transition-colors"
              >
                <p className="text-[11px] font-medium text-slate-400">Profile settings</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">View profile</p>
              </Link>

              <div className="my-1.5 border-t border-slate-100" />

              <Link
                to="/clients"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <Store className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Shops & clients</span>
              </Link>
              <Link
                to="/settings"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <Settings className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Global settings</span>
              </Link>
              <Link
                to="/billing"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Billing & packages</span>
              </Link>
              <Link
                to="/security"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <Shield className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Security & IPs</span>
              </Link>
              <Link
                to="/support"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Help & support</span>
              </Link>

              <div className="my-1.5 border-t border-slate-100" />

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer text-left"
              >
                <LogOut className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
