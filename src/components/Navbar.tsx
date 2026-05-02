import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { useAuth } from '../App';
import { Home, FileText, Bell, MessageSquare, User, LogOut, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  const navItems = [
    { id: 'nav-dashboard', path: '/dashboard', label: 'Dashboard', icon: Home },
    { id: 'nav-records', path: '/records', label: 'Medical Records', icon: FileText },
    { id: 'nav-reminders', path: '/reminders', label: 'Reminders', icon: Bell },
    { id: 'nav-chat', path: '/chat', label: 'Health AI', icon: MessageSquare },
    { id: 'nav-profile', path: '/profile', label: 'My Profile', icon: User },
  ];

  return (
    <aside className="fixed top-0 left-0 bottom-0 w-64 bg-bg-card border-r border-border-subtle flex flex-col z-50">
      <div className="p-8">
        <Link id="nav-logo" to="/dashboard" className="flex items-center gap-3 mb-12 group">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold group-hover:rotate-12 transition-transform">
            <span>+</span>
          </div>
          <h1 className="font-serif text-xl font-medium tracking-tight text-white">MedVault</h1>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.id}
                id={item.id}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  isActive 
                    ? 'bg-white/5 text-emerald-400 shadow-[inset_0_0_12px_rgba(255,255,255,0.02)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/2 border border-transparent'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-emerald-500' : 'text-slate-500'} />
                <span className="text-sm">{item.label}</span>
                {isActive && <span className="ml-auto w-1 h-1 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 space-y-4">
        <div className="bg-emerald-950/20 border border-emerald-900/20 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-emerald-400 mb-1">
            <ShieldCheck size={14} className="animate-pulse" />
            <span className="text-[10px] uppercase tracking-widest font-bold">Status: Verified</span>
          </div>
          <p className="text-xs text-slate-300 font-medium capitalize truncate">{profile?.displayName}</p>
        </div>

        <button 
          id="nav-logout"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all rounded-xl text-sm font-medium"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
