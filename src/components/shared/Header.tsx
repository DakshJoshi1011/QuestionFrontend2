import React from 'react';
import {
  Search,
  Settings,
  Sliders,
  LogOut
} from 'lucide-react';

interface HeaderProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  setIsMobileSidebarOpen: (open: boolean) => void;
  isProfileOpen: boolean;
  setIsProfileOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSidebarOpen,
  setIsSidebarOpen,
  setIsMobileSidebarOpen,
  isProfileOpen,
  setIsProfileOpen
}) => {
  return (
    <header className="bg-white border-b border-slate-100/80 h-16 flex items-center justify-between px-8 shrink-0 shadow-[0_4px_20px_rgb(0,0,0,0.02)] z-20">
      <div className="flex items-center gap-2">
        {/* Desktop Sidebar Toggle */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="hidden md:inline-flex p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none cursor-pointer"
          aria-label="Toggle desktop sidebar"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        {/* Mobile Hamburger Menu Toggle */}
        <button
          onClick={() => setIsMobileSidebarOpen(true)}
          className="inline-flex md:hidden p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none cursor-pointer"
          aria-label="Open mobile menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
      <div className="flex-1"></div>

      <div className="flex items-center gap-6">
        {/* Command Palette Visual Cue */}
        <div className="relative group cursor-text hidden sm:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400 group-hover:text-slate-500 transition-colors" />
          </div>
          <div className="bg-slate-100 text-slate-400 rounded-lg pl-10 pr-4 py-2 text-sm w-64 flex items-center justify-between border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-all duration-200">
            <span>Search repository...</span>
            <div className="flex items-center gap-1">
              <kbd className="inline-flex items-center justify-center rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 shadow-sm ring-1 ring-slate-200">Cmd</kbd>
              <kbd className="inline-flex items-center justify-center rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 shadow-sm ring-1 ring-slate-200">K</kbd>
            </div>
          </div>
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            onBlur={() => setTimeout(() => setIsProfileOpen(false), 200)}
            className="flex items-center gap-3 focus:outline-none"
          >
            <span className="text-sm font-medium text-slate-700">Repo Admin</span>
            <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold text-xs hover:ring-2 hover:ring-[#0ea5e9]/50 transition-all cursor-pointer">
              RA
            </div>
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-56 bg-white/90 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100 rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
              <div className="py-2">
                <button className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-3">
                  <Settings className="w-4 h-4 text-slate-400" />
                  Account Settings
                </button>
                <button className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-3">
                  <Sliders className="w-4 h-4 text-slate-400" />
                  Preferences
                </button>
                <div className="h-px bg-slate-100 my-1"></div>
                <button className="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-3">
                  <LogOut className="w-4 h-4 text-rose-400" />
                  Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
