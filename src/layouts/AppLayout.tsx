import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAppStore } from '../lib/store';
import { 
  LayoutDashboard, 
  Map, 
  Users, 
  Building2, 
  Wallet,
  Menu,
  X
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Jamaats & Routes', href: '/jamaats', icon: Map },
  { name: 'Finances', href: '/finances', icon: Wallet },
  { name: 'Masjids Reference', href: '/masjids', icon: Building2 },
];

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const location = useLocation();

  // Close mobile menu when route changes
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans text-slate-900">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600/75 transition-opacity sm:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-slate-900 text-white transition-transform duration-300 ease-in-out sm:static sm:translate-x-0 border-r border-slate-800 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center space-x-3 text-emerald-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <span className="font-bold text-white text-lg tracking-tight">Digital Rukh</span>
            </div>
            <button className="sm:hidden text-slate-400 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="px-6 py-4 border-b border-slate-800">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Simulate Role</label>
            <select 
              value={useAppStore(s => s.currentUserRole)}
              onChange={e => useAppStore.getState().setCurrentUserRole(e.target.value as any)}
              className="w-full bg-slate-800 text-slate-200 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors"
            >
              <option value="Super Admin">Super Admin</option>
              <option value="Amir">Amir</option>
              <option value="Mutakalim">Mutakalim</option>
              <option value="Rahbar">Rahbar</option>
              <option value="Khidmat">Khidmat</option>
              <option value="Member">Member</option>
            </select>
          </div>
          
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-4 px-2 mt-2">Management</div>
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) => 
                    `group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-emerald-600 text-white' 
                        : 'text-slate-400 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        {/* Mobile header */}
        <div className="sm:hidden flex items-center justify-between bg-slate-900 border-b border-slate-800 h-16 px-4 text-white">
          <span className="text-xl font-bold">Digital Rukh</span>
          <button onClick={() => setMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>

        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
