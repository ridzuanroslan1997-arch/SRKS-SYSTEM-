
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Bell, 
  Search,
  Menu,
  School,
  Calendar,
  HelpCircle,
  Inbox,
  Send,
  Users,
  ClipboardList,
  Upload,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
        : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'
    }`}
  >
    <div className={`${active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'}`}>
      {icon}
    </div>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const SidebarSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="pt-4 pb-2">
    <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{title}</p>
    <div className="space-y-1">
      {children}
    </div>
  </div>
);

interface SecretaryLayoutProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
}

export const SecretaryLayout: React.FC<SecretaryLayoutProps> = ({ children, activePage, onNavigate }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleMobileNavigate = (page: string) => {
    onNavigate(page);
    setIsMobileMenuOpen(false);
  };

  const SidebarContent = () => (
    <>
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg">S</div>
          <div>
            <span className="font-bold text-xl text-slate-800 tracking-tight block leading-none">SRKS</span>
            <span className="text-[10px] font-bold text-indigo-500 tracking-widest uppercase">Admin Panel</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 scrollbar-hide">
          <SidebarSection title="Teras">
            <SidebarItem label="Papan Utama" icon={<LayoutDashboard size={18} />} active={activePage === 'dashboard'} onClick={() => handleMobileNavigate('dashboard')} />
            <SidebarItem label="Status Unit" icon={<School size={18} />} active={activePage === 'overview'} onClick={() => handleMobileNavigate('overview')} />
            <SidebarItem label="Takwim Sekolah" icon={<Calendar size={18} />} active={activePage === 'calendar'} onClick={() => handleMobileNavigate('calendar')} />
          </SidebarSection>
          
          <SidebarSection title="Operasi Data">
            <SidebarItem label="Pengurusan Murid" icon={<Users size={18} />} active={activePage === 'students'} onClick={() => handleMobileNavigate('students')} />
            <SidebarItem label="Minit Mesyuarat" icon={<ClipboardList size={18} />} active={activePage === 'minutes'} onClick={() => handleMobileNavigate('minutes')} />
            <SidebarItem label="Bulk Import" icon={<Upload size={18} />} active={activePage === 'bulk-import'} onClick={() => handleMobileNavigate('bulk-import')} />
          </SidebarSection>

          <SidebarSection title="Laporan & PK">
            <SidebarItem label="Peti Masuk" icon={<Inbox size={18} />} active={activePage === 'submissions'} onClick={() => handleMobileNavigate('submissions')} />
            <SidebarItem label="Hantar ke PK" icon={<Send size={18} />} active={activePage === 'send-to-pk'} onClick={() => handleMobileNavigate('send-to-pk')} />
            <SidebarItem label="Panduan & Manual" icon={<HelpCircle size={18} />} active={activePage === 'help'} onClick={() => handleMobileNavigate('help')} />
          </SidebarSection>
        </div>

        <div className="p-4 border-t border-slate-100 bg-white">
          <SidebarItem label="Tetapan Akaun" icon={<Settings size={18} />} active={activePage === 'settings'} onClick={() => handleMobileNavigate('settings')} />
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors mt-1">
            <LogOut size={18} />
            <span className="font-medium text-sm">Log Keluar</span>
          </button>
        </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* DESKTOP SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-100 flex-col hidden md:flex z-20">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-2xl flex flex-col animate-slide-right">
             <div className="absolute top-4 right-4">
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200">
                   <X size={18} />
                </button>
             </div>
             <SidebarContent />
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-slate-500 p-2 hover:bg-slate-100 rounded-lg" onClick={() => setIsMobileMenuOpen(true)}>
                <Menu size={24} />
            </button>
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input type="text" placeholder="Cari unit, murid atau fail..." className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-full text-sm w-64 outline-none focus:ring-2 focus:ring-indigo-100 transition-all" />
            </div>
          </div>
          <div className="flex items-center gap-3 md:gap-4">
            <button className="relative text-slate-400 hover:text-indigo-600 transition-colors p-1">
                <Bell size={20} />
                <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-2 md:pl-4 border-l border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-700">{user?.name}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Setiausaha Kokurikulum</p>
              </div>
              <div className="w-9 h-9 md:w-10 md:h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold border-2 border-white shadow-sm overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.name?.charAt(0)
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
