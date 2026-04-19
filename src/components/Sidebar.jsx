import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  SearchCode, 
  User, 
  History, 
  TrendingUp,
  X 
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Applications', icon: <Briefcase size={20} />, path: '/applications' },
    { name: 'Job Analyzer', icon: <SearchCode size={20} />, path: '/analyzer' },
    { name: 'Saved Analyses', icon: <History size={20} />, path: '/saved-analysis' },
    { name: 'Your Profile', icon: <User size={20} />, path: '/profile' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Content */}
      <aside className={`
        fixed top-0 left-0 h-full w-72 bg-white border-r border-neutral-100 z-50 transition-transform duration-300 transform
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:h-screen
      `}>
        <div className="flex items-center justify-between h-20 px-8 border-b border-neutral-50 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-primary-600 p-2.5 rounded-[1.25rem] text-white shadow-xl shadow-primary-500/20">
              <SearchCode size={22} />
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-neutral-900 to-neutral-600 bg-clip-text text-transparent">
              InternLens
            </span>
          </div>
          <button onClick={toggleSidebar} className="lg:hidden p-2 text-neutral-300 hover:text-neutral-900 hover:bg-neutral-50 rounded-xl transition-all">
            <X size={24} />
          </button>
        </div>

        <nav className="px-5 space-y-1.5 flex-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => toggleSidebar && toggleSidebar()}
                className={`
                  flex items-center gap-4 px-4 py-4 rounded-2xl text-[13px] font-black uppercase tracking-widest transition-all duration-300
                  ${isActive 
                    ? 'bg-neutral-900 text-white shadow-2xl shadow-neutral-900/20' 
                    : 'text-neutral-400 hover:bg-neutral-50 hover:text-neutral-900'}
                `}
              >
                <div className={`${isActive ? 'text-primary-400' : 'text-neutral-300'}`}>
                  {item.icon}
                </div>
                <span className="flex-1">{item.name}</span>
                {isActive && (
                  <div className="w-1.5 h-1.5 rounded-full bg-primary-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]"></div>
                )}
              </Link>
            );
          })}

        </nav>

        <div className="p-8">
          <div className="bg-neutral-50 border border-neutral-100 p-6 rounded-[2rem] relative overflow-hidden group">
             <div className="relative z-10">
                <p className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em] mb-2 leading-none">New Intelligence</p>
                <h4 className="font-black text-neutral-900 text-xs tracking-tight mb-4 leading-tight">Your match score is up by 12% this week!</h4>
                <Link to="/analyzer" className="block w-full py-3 bg-white border border-neutral-200 text-neutral-900 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-center shadow-sm hover:shadow-md hover:border-neutral-300 transition-all">
                  Analyze Now
                </Link>
             </div>
             <TrendingUp size={100} className="absolute -bottom-10 -right-10 text-neutral-200/40 group-hover:scale-110 transition-transform duration-1000" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
