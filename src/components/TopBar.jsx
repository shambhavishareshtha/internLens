import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Bell, Menu, Search, User as UserIcon, Settings } from 'lucide-react';

const TopBar = ({ toggleSidebar }) => {
  const { currentUser, logout } = useAuth();
  const { profile } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Logout error", error);
    }
  };


  return (
    <header className="h-20 bg-white border-b border-neutral-100 flex items-center justify-between px-8 sticky top-0 z-30 transition-all">
      <div className="flex items-center gap-6">
        <button 
          onClick={toggleSidebar}
          className="lg:hidden p-3 bg-neutral-50 text-neutral-500 rounded-2xl hover:bg-neutral-100 transition-all border border-neutral-100"
        >
          <Menu size={20} />
        </button>
        
        <div className="relative group hidden md:block">
           <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-300 group-focus-within:text-primary-500 transition-colors" />
           <input 
             type="text" 
             placeholder="Search metrics, companies..." 
             className="pl-11 pr-6 py-3 bg-neutral-50 border border-neutral-100 rounded-2xl text-[13px] font-semibold focus:ring-8 focus:ring-primary-500/5 focus:bg-white focus:border-primary-500 outline-none w-80 transition-all"
           />
        </div>
      </div>

      <div className="flex items-center gap-4 lg:gap-8">
        <button className="relative p-3 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-2xl transition-all border border-transparent hover:border-neutral-100">
          <Bell size={20} />
          <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full border-2 border-white animate-pulse"></span>
        </button>

        <div className="h-8 w-px bg-neutral-100 hidden sm:block"></div>

        <div className="flex items-center gap-4">
           <div className="text-right hidden lg:block">
              <p className="text-sm font-black text-neutral-900 leading-none mb-1.5">{profile?.name || 'Explorer'}</p>
              <div className="flex items-center justify-end gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{profile?.branch || 'Intern'}</p>
              </div>
           </div>
           
           <div className="group relative">
              <button className="w-12 h-12 rounded-[1.25rem] bg-neutral-900 border-[3px] border-white shadow-xl shadow-neutral-900/10 flex items-center justify-center text-white ring-8 ring-neutral-50/50 group-hover:ring-neutral-100 transition-all">
                <span className="text-lg font-black">{profile?.name ? profile.name.charAt(0).toUpperCase() : <UserIcon size={20} />}</span>
              </button>
              
              <div className="absolute right-0 mt-5 w-64 bg-white border border-neutral-100 rounded-[2.5rem] shadow-2xl shadow-neutral-900/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 p-4 z-50">
                 <div className="px-5 py-4 bg-neutral-50 rounded-3xl mb-3">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1">Authenticated Account</p>
                    <p className="text-[11px] font-bold text-neutral-900 truncate">{currentUser?.email}</p>
                 </div>
                 
                 <div className="space-y-1">
                   <button onClick={() => navigate('/profile')} className="w-full flex items-center gap-4 px-5 py-3.5 text-xs font-bold text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 rounded-2xl transition-all">
                      <UserIcon size={16} />
                      Profile Settings
                   </button>
                   <button className="w-full flex items-center gap-4 px-5 py-3.5 text-xs font-bold text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 rounded-2xl transition-all">
                      <Settings size={16} />
                      Platform Config
                   </button>
                 </div>

                 <div className="h-px bg-neutral-50 mx-4 my-3"></div>
                 
                 <button 
                   onClick={handleLogout}
                   className="w-full flex items-center gap-4 px-5 py-4 text-xs font-black text-rose-600 hover:bg-rose-50 rounded-[1.5rem] transition-all"
                 >
                    <LogOut size={16} />
                    Logout Session
                 </button>
              </div>
           </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
