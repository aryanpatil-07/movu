import React from 'react';
import { User, AppRoute } from '../../types';
import { Overview } from './Overview';
import { CityFlowControl } from './CityFlowControl';
import { Commuters } from './Commuters';
import { LiveFleet } from './LiveFleet';
import { Button } from '../../components/Button';
import { LayoutDashboard, Users, Bus, LogOut, Activity, Home, User as UserIcon } from 'lucide-react';

interface LayoutProps {
  user: User;
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  activeTickets: number;
}

export const Layout: React.FC<LayoutProps> = ({ user, currentRoute, onNavigate, activeTickets }) => {
  const currentView = currentRoute.section === 'dashboard' ? currentRoute.view : 'overview';

  return (
    <div className="h-full flex flex-col md:flex-row bg-midnight-950 overflow-hidden font-sans">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-64 bg-midnight-900 border-r border-white/5 flex-col p-4 z-20 shadow-2xl relative">
         {/* Subtle Noise on Sidebar */}
         <div className="absolute inset-0 bg-noise-subtle opacity-50 pointer-events-none" />
         
         <div className="mb-8 px-2 pt-2 relative z-10">
            <h1 className="text-2xl font-bold text-white tracking-tight cursor-pointer" onClick={() => onNavigate({ section: 'landing' })}>
              movu<span className="text-cyan-400">.</span>
            </h1>
            <p className="text-[10px] font-mono text-steel-500 uppercase tracking-widest mt-1">CityOS v2.4 Beta</p>
         </div>

         <nav className="space-y-2 flex-1 relative z-10">
            <Button 
              fullWidth 
              variant={currentView === 'overview' ? 'primary' : 'ghost'}
              className={`justify-start text-left ${currentView === 'overview' ? 'shadow-glow-cyan' : ''}`}
              onClick={() => onNavigate({ section: 'dashboard', view: 'overview' })}
            >
              <LayoutDashboard className="w-4 h-4 mr-3" /> Overview
            </Button>
            
            <Button 
              fullWidth 
              variant={currentView === 'simulation' ? 'primary' : 'ghost'}
              className={`justify-start text-left ${currentView === 'simulation' ? 'shadow-glow-cyan' : ''}`}
              onClick={() => onNavigate({ section: 'dashboard', view: 'simulation' })}
            >
              <Activity className="w-4 h-4 mr-3" /> Flow Control
            </Button>

            <div className="pt-6 pb-2">
              <div className="text-[10px] font-bold text-steel-600 px-3 uppercase tracking-widest mb-3">Assets & Fleet</div>
              <Button 
                fullWidth 
                variant={currentView === 'commuters' ? 'primary' : 'ghost'} 
                className={`justify-start text-left mb-1 ${currentView === 'commuters' ? 'shadow-glow-cyan' : 'text-steel-500 hover:text-white'}`}
                onClick={() => onNavigate({ section: 'dashboard', view: 'commuters' })}
              >
                <Users className="w-4 h-4 mr-3" /> Commuters
              </Button>
              <Button 
                fullWidth 
                variant={currentView === 'fleet' ? 'primary' : 'ghost'} 
                className={`justify-start text-left ${currentView === 'fleet' ? 'shadow-glow-cyan' : 'text-steel-500 hover:text-white'}`}
                onClick={() => onNavigate({ section: 'dashboard', view: 'fleet' })}
              >
                <Bus className="w-4 h-4 mr-3" /> Live Fleet
              </Button>
            </div>
         </nav>

         <div className="pt-4 border-t border-white/5 relative z-10 space-y-2">
           <Button fullWidth variant="ghost" size="sm" onClick={() => onNavigate({ section: 'landing' })} className="justify-start text-steel-500 hover:text-white">
             <Home className="w-3.5 h-3.5 mr-3" /> Back to Home
           </Button>

           <div className="flex items-center gap-3 mb-2 px-2 pt-2">
             <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white font-bold text-xs shadow-glow-violet border border-white/10">
               {user.name.charAt(0)}
             </div>
             <div>
               <div className="text-sm font-bold text-white">{user.name}</div>
               <div className="text-[10px] text-steel-500 capitalize font-mono">{user.role} Access</div>
             </div>
           </div>
           
           <Button fullWidth variant="outline" size="sm" onClick={() => onNavigate({ section: 'landing' })}>
             <LogOut className="w-3.5 h-3.5 mr-2" /> Sign Out
           </Button>
         </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-midnight-950 p-4 md:p-8 relative bg-cyber-grid pb-24 md:pb-8">
        {/* Ambient Glows */}
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-cyan-900/10 to-transparent blur-[100px] pointer-events-none" />
        
        {/* Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_0%,_rgba(34,211,238,0.02)_50%,_transparent_100%)] bg-[length:100%_4px]" />

        <div className="relative z-10 h-full">
          {currentView === 'overview' && (
            <Overview activeTickets={activeTickets} />
          )}
          
          {currentView === 'simulation' && (
            <CityFlowControl />
          )}

          {currentView === 'commuters' && (
            <Commuters />
          )}

          {currentView === 'fleet' && (
            <LiveFleet />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-midnight-950/90 backdrop-blur-xl border-t border-white/5 z-50 pb-safe">
        <div className="flex justify-between items-center px-6 py-3">
          <button 
            onClick={() => onNavigate({ section: 'dashboard', view: 'overview' })}
            className={`flex flex-col items-center gap-1 ${currentView === 'overview' ? 'text-cyan-400' : 'text-steel-500'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[9px] uppercase font-bold tracking-wide">Overview</span>
          </button>

          <button 
            onClick={() => onNavigate({ section: 'dashboard', view: 'simulation' })}
            className={`flex flex-col items-center gap-1 ${currentView === 'simulation' ? 'text-cyan-400' : 'text-steel-500'}`}
          >
            <Activity className="w-5 h-5" />
            <span className="text-[9px] uppercase font-bold tracking-wide">Flow</span>
          </button>

          <button 
            onClick={() => onNavigate({ section: 'dashboard', view: 'commuters' })}
            className={`flex flex-col items-center gap-1 ${currentView === 'commuters' ? 'text-cyan-400' : 'text-steel-500'}`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[9px] uppercase font-bold tracking-wide">People</span>
          </button>

          <button 
            onClick={() => onNavigate({ section: 'dashboard', view: 'fleet' })}
            className={`flex flex-col items-center gap-1 ${currentView === 'fleet' ? 'text-cyan-400' : 'text-steel-500'}`}
          >
            <Bus className="w-5 h-5" />
            <span className="text-[9px] uppercase font-bold tracking-wide">Fleet</span>
          </button>
          
          <button 
             onClick={() => onNavigate({ section: 'landing' })}
             className="flex flex-col items-center gap-1 text-steel-500"
          >
             <LogOut className="w-5 h-5" />
             <span className="text-[9px] uppercase font-bold tracking-wide">Exit</span>
          </button>
        </div>
      </nav>
    </div>
  );
};