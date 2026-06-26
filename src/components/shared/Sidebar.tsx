import React from 'react';
import {
  Upload,
  LogOut,
  FileText,
  X,
  Crop
} from 'lucide-react';
import logoIcon from '../../assets/logo-icon-transparent.png';

interface SidebarProps {
  isSidebarOpen: boolean;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;
  activeView: string;
  setActiveView: (view: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setVaultQuestions: (qs: any[]) => void;
  setVaultRefreshCount: React.Dispatch<React.SetStateAction<number>>;
  setExtractApiOffset: (offset: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isSidebarOpen,
  isMobileSidebarOpen,
  setIsMobileSidebarOpen,
  activeView,
  setActiveView,
  activeTab,
  setActiveTab,
  setVaultQuestions,
  setVaultRefreshCount,
  setExtractApiOffset
}) => {
  const renderSidebarItem = (id: string, icon: React.ReactNode, label: string) => {
    let isActive = activeView === id;
    if (id === 'upload') {
      isActive = activeView === 'upload' && activeTab === 'upload';
    } else if (id === 'vault') {
      isActive = activeView === 'upload' && activeTab === 'vault';
    } else if (id === 'extractVault') {
      isActive = activeView === 'upload' && activeTab === 'extractVault';
    }

    return (
      <li className="relative" key={id}>
        {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0ea5e9]"></div>}
        <button
          onClick={() => {
            if (id === 'upload') {
              setActiveView('upload');
              setActiveTab('upload');
            } else if (id === 'vault') {
              setActiveView('upload');
              setVaultQuestions([]);
              setActiveTab('vault');
              setVaultRefreshCount(prev => prev + 1);
            } else if (id === 'extractVault') {
              setActiveView('upload');
              setActiveTab('extractVault');
              setExtractApiOffset(0);
              setVaultRefreshCount(prev => prev + 1);
            } else {
              setActiveView(id);
              setActiveTab('upload');
            }
          }}
          className={`flex items-center justify-start gap-3 w-full px-4 py-3 rounded-lg transition-all duration-200 ease-in-out ${isActive
            ? 'bg-slate-800/60 text-[#0ea5e9] font-medium'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
        >
          <span className={isActive ? 'text-[#0ea5e9]' : 'text-slate-400'}>{icon}</span>
          <span className="text-sm truncate">{label}</span>
        </button>
      </li>
    );
  };

  return (
    <>
      {/* Mobile Drawer Sidebar Menu */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-64 bg-[#0F172A] text-white h-full flex flex-col pt-6 px-4 pb-4 shadow-2xl animate-in slide-in-from-left duration-250">
            <div className="w-full flex items-center justify-between pl-2 mb-6 border-b border-slate-800/50 pb-4 h-16 shrink-0">
              <div className="flex items-center py-1 select-none">
                <img 
                  src={logoIcon} 
                  alt="How & Why Icon" 
                  className="h-11 w-11 object-contain transition-all duration-300" 
                  style={{ filter: 'drop-shadow(0 0 8px rgba(14, 165, 233, 0.35)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.15))' }} 
                />
                <div className="flex flex-col justify-center ml-2.5">
                  <span className="font-extrabold text-[13px] text-white tracking-[0.18em] leading-none uppercase">
                    HOW & WHY
                  </span>
                  <span className="font-medium text-[9px] text-slate-400 tracking-[0.06em] uppercase mt-1 leading-none">
                    Classes
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="flex flex-col space-y-1 w-full" onClick={() => setIsMobileSidebarOpen(false)}>
              {renderSidebarItem('upload', <Upload className="w-5 h-5" />, 'Generate Questions')}
              {renderSidebarItem('pdf-to-docs-math', <FileText className="w-5 h-5" />, 'Extract Questions')}
              {renderSidebarItem('manual-extraction', <Crop className="w-5 h-5" />, 'Manual Extraction')}
            </nav>
            <div className="mt-auto pt-4 border-t border-slate-800/60 flex flex-col gap-1.5">
              <button className="flex items-center text-rose-400 hover:text-rose-300 transition-colors cursor-pointer w-full text-left px-4 py-2 text-sm font-medium">
                <LogOut className="w-4 h-4 mr-3 text-rose-400" />
                Sign Out
              </button>
              <span className="text-[10px] text-slate-500 px-4">
                HAWC Academic Repository v1.0
              </span>
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobileSidebarOpen(false)}></div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex h-screen bg-[#0F172A] text-white flex-col pt-6 px-4 pb-4 transition-all duration-300 ease-in-out relative ${isSidebarOpen ? 'w-64' : 'w-0 !p-0 !pt-0 !px-0 !pb-0 overflow-hidden'}`}>
        <div className="w-full pl-2 mb-6 border-b border-slate-800/50 pb-4 h-16 shrink-0 flex items-center select-none">
          <img 
            src={logoIcon} 
            alt="How & Why Icon" 
            className="h-11 w-11 object-contain transition-all duration-300" 
            style={{ filter: 'drop-shadow(0 0 8px rgba(14, 165, 233, 0.35)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.15))' }} 
          />
          <div className="flex flex-col justify-center ml-2.5">
            <span className="font-extrabold text-[13px] text-white tracking-[0.18em] leading-none uppercase">
              HOW & WHY
            </span>
            <span className="font-medium text-[9px] text-slate-400 tracking-[0.06em] uppercase mt-1 leading-none">
              Classes
            </span>
          </div>
        </div>
        <nav className="flex flex-col space-y-1 w-full">
          {renderSidebarItem('upload', <Upload className="w-5 h-5" />, 'Generate Questions')}
          {renderSidebarItem('pdf-to-docs-math', <FileText className="w-5 h-5" />, 'Extract Questions')}
          {renderSidebarItem('manual-extraction', <Crop className="w-5 h-5" />, 'Manual Extraction')}
        </nav>
        <div className="mt-auto pt-4 border-t border-slate-800/60 flex flex-col gap-1.5">
          <button className="flex items-center text-rose-400 hover:text-rose-300 transition-colors cursor-pointer w-full text-left px-4 py-2 text-sm font-medium">
            <LogOut className="w-4 h-4 mr-3 text-rose-400" />
            Sign Out
          </button>
          <span className="text-[10px] text-slate-500 px-4">
            HAWC Academic Repository v1.0
          </span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
