import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { Outlet } from 'react-router-dom';

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex min-h-screen bg-neutral-50 font-sans">
      {/* Sidebar remains fixed on large screens */}
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar toggleSidebar={toggleSidebar} />
        
        {/* Page Content with smooth fade-in */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 lg:p-12 animate-in fade-in duration-500">
          <div className="max-w-screen-2xl mx-auto">
            {/* Standard React Router Outlet for nested rendering */}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
