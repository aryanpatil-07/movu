import React, { useState, useEffect } from 'react';
import { User, AppRoute, Ticket, BusRoute } from '../../types';
import { Button } from '../../components/Button';
import { Zap, Ticket as TicketIcon, User as UserIcon, Star, ArrowLeft, Edit2, Check, Clock, TrendingDown, Award, Gift, Home as HomeIcon } from 'lucide-react';
import { Home } from './Home';
import { Wallet } from './Wallet';
import { GlassCard } from '../../components/GlassCard';
import { MOCK_ROUTES } from '../../constants';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../services/supabase';

const MotionDiv = motion.div as any;

interface LayoutProps {
  user: User;
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onTicketBooked: () => void;
}

const COMMUTER_PERSONAS = [
  'Daily Rider', 
  'Student', 
  'Eco Warrior', 
  'Peak Shifter', 
  'Early Bird', 
  'Professional'
];

export const Layout: React.FC<LayoutProps> = ({ user: initialUser, currentRoute, onNavigate, onTicketBooked }) => {
  // Local user state to handle live updates (points, name change)
  const [currentUser, setCurrentUser] = useState<User>(initialUser);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [animatingPoints, setAnimatingPoints] = useState(false);
  const [lastPointsAdded, setLastPointsAdded] = useState(0);

  // Profile Editing State
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState(initialUser.name);
  const [selectedPersona, setSelectedPersona] = useState('Daily Rider');
  const [isEditingPersona, setIsEditingPersona] = useState(false);

  // Derive current view from route
  const activeView = currentRoute.section === 'app' ? currentRoute.view : 'home';

  // 1. SUPABASE READ: Attempt to fetch active bookings on mount
  useEffect(() => {
    const fetchActiveTicket = async () => {
      if (!initialUser.id) return;
      try {
        const { data } = await supabase
          .from('bookings')
          .select('id, created_at, slots(id, incentive_applied, buses(route_id))')
          .eq('user_id', initialUser.id)
          .eq('status', 'active')
          .single();

        if (data && data.slots && data.slots.buses) {
          // Map DB response to frontend Ticket type
          setTicket({
             id: data.id,
             routeId: data.slots.buses.route_id,
             slotNumber: 'A-1', // Simplified for demo view
             timestamp: new Date(data.created_at).getTime(),
             status: 'Active',
             incentivePoints: data.slots.incentive_applied ? 50 : 0
          });
        }
      } catch (e) {
        console.warn('Supabase fetch failed or no active ticket found.', e);
      }
    };
    fetchActiveTicket();
  }, [initialUser.id]);

  const handleBook = async (routeId: string) => {
    const route = MOCK_ROUTES.find(r => r.id === routeId);
    if (!route) return;

    const incentive = route.crowdLevel === 'High' ? 50 : 0;

    // 2. SUPABASE WRITE: Persist booking to real backend
    try {
      // Step A: Find any bus on this route (Simplification for Hackathon)
      const { data: buses } = await supabase.from('buses').select('id').eq('route_id', routeId).limit(1);
      
      if (buses && buses.length > 0) {
        const busId = buses[0].id;
        
        // Step B: Create a slot on the fly (Hybrid Logic: Ensure slot exists for the booking)
        const { data: slot } = await supabase.from('slots').insert({
          bus_id: busId,
          time_window_start: new Date().toISOString(),
          time_window_end: new Date(Date.now() + 3600000).toISOString(),
          status: 'open',
          incentive_applied: incentive > 0 ? `${incentive} pts` : null
        }).select().single();

        // Step C: Book the slot
        if (slot) {
          await supabase.from('bookings').insert({
            user_id: initialUser.id,
            slot_id: slot.id,
            status: 'active'
          });
        }
      }
    } catch (err) {
      console.warn('Supabase write failed, falling back to local simulation.', err);
    }

    // 3. OPTIMISTIC UPDATE: Update UI immediately (Preserves 'Demo' speed)
    const newTicket: Ticket = {
      id: `TCK-${Math.floor(Math.random() * 10000)}`,
      routeId: route.id,
      slotNumber: `A-${Math.floor(Math.random() * 20) + 1}`,
      timestamp: Date.now(),
      status: 'Active',
      incentivePoints: incentive,
    };
    
    setTicket(newTicket);
    
    // Update local user points immediately
    if (incentive > 0) {
      setCurrentUser(prev => ({ ...prev, points: prev.points + incentive }));
      setLastPointsAdded(incentive);
      setAnimatingPoints(true);
      setTimeout(() => setAnimatingPoints(false), 3000);
    }

    onNavigate({ section: 'app', view: 'wallet' });
    onTicketBooked();
  };

  const saveName = () => {
    setCurrentUser(prev => ({ ...prev, name: editNameValue }));
    setIsEditingName(false);
  };

  // Rewards Logic
  const freeTicketsEarned = Math.floor(currentUser.points / 2000);
  const pointsProgress = currentUser.points % 2000;
  const pointsToNext = 2000 - pointsProgress;
  const progressPercent = (pointsProgress / 2000) * 100;

  return (
    <div className="h-full flex flex-col relative bg-midnight-900 bg-noise-subtle">
      {/* Background Ambience - Commuter Mode */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen" />

      {/* Header */}
      <header className="flex-none bg-midnight-950/70 backdrop-blur-xl sticky top-0 z-20 border-b border-white/5 relative">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">
              {currentUser.name.split(' ')[0]}
            </h1>
            <p className="text-steel-500 text-[10px] uppercase tracking-wider font-mono">Verified Commuter</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => onNavigate({ section: 'landing' })} className="text-steel-400 hover:text-white">
                   <HomeIcon className="w-4 h-4 mr-2" /> Home
                </Button>
                <Button size="sm" variant="outline" onClick={() => onNavigate({ section: 'dashboard', view: 'overview' })}>
                  Control Room
                </Button>
            </div>
            <div className="flex items-center gap-2 bg-midnight-800/80 px-3 py-1.5 rounded-full border border-white/10 shadow-lg backdrop-blur-md">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="font-mono font-bold text-sm text-white">{currentUser.points}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative scroll-smooth z-10">
         <div className="max-w-5xl mx-auto p-4 md:p-8 pb-32">
            <AnimatePresence>
              {animatingPoints && (
                <MotionDiv 
                  initial={{ opacity: 0, y: 50, scale: 0.5 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -100 }}
                  className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
                >
                  <div className="bg-midnight-800/90 p-8 rounded-3xl border border-yellow-500/30 shadow-2xl flex flex-col items-center backdrop-blur-xl">
                    <Star className="w-16 h-16 text-yellow-400 fill-yellow-400 animate-spin-slow mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
                    <h2 className="text-3xl font-bold text-white">+{lastPointsAdded} Pts</h2>
                    <p className="text-steel-400 text-sm">Smart Commute Bonus!</p>
                  </div>
                </MotionDiv>
              )}
            </AnimatePresence>

            {activeView === 'home' && (
              <Home onSelectRoute={handleBook} />
            )}

            {activeView === 'wallet' && (
              <Wallet ticket={ticket} onFindBus={() => onNavigate({ section: 'app', view: 'home' })} />
            )}

            {activeView === 'profile' && (
              <div className="max-w-md mx-auto text-center py-6 space-y-6">
                
                {/* 1. Identity Section */}
                <div className="space-y-4">
                  <div className="w-32 h-32 rounded-full bg-midnight-800 mx-auto overflow-hidden border-4 border-violet-500 shadow-glow-violet relative group">
                      <div className="absolute inset-0 bg-violet-500/20 animate-pulse" />
                      <img src={currentUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover relative z-10" />
                  </div>
                  
                  <div className="flex flex-col items-center gap-1">
                    {/* Name Edit */}
                    <div className="flex items-center gap-2">
                      {isEditingName ? (
                        <div className="flex items-center gap-2">
                          <input 
                            type="text" 
                            value={editNameValue}
                            onChange={(e) => setEditNameValue(e.target.value)}
                            className="bg-midnight-800 border border-steel-700 text-white rounded-lg px-3 py-1 text-lg font-bold focus:outline-none focus:border-cyan-500 w-48 text-center"
                            autoFocus
                          />
                          <button onClick={saveName} className="p-1.5 bg-teal-500 rounded-lg text-white hover:bg-teal-400">
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <h2 className="text-3xl font-bold text-white">{currentUser.name}</h2>
                          <button onClick={() => setIsEditingName(true)} className="p-1 text-steel-500 hover:text-white transition-colors opacity-50 hover:opacity-100">
                            <Edit2 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </div>
                    
                    {/* Persona Badge Selector */}
                    <div className="relative">
                      {isEditingPersona ? (
                        <div className="flex flex-wrap justify-center gap-2 mt-2 max-w-xs mx-auto">
                          {COMMUTER_PERSONAS.map(p => (
                            <button 
                              key={p}
                              onClick={() => { setSelectedPersona(p); setIsEditingPersona(false); }}
                              className={`text-[10px] px-2 py-1 rounded-full border ${p === selectedPersona ? 'bg-violet-500 text-white border-violet-400' : 'bg-midnight-800 text-steel-400 border-white/10 hover:border-white/30'}`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div 
                          onClick={() => setIsEditingPersona(true)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-mono uppercase tracking-wide cursor-pointer hover:bg-violet-500/20 transition-colors mt-1"
                        >
                          {selectedPersona} <Edit2 className="w-3 h-3 opacity-50 ml-1" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Rewards Card (Free Ticket Logic) */}
                <GlassCard className="relative overflow-hidden border-t-4 border-t-yellow-500/50">
                   <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Gift className="w-24 h-24 text-yellow-500 rotate-12" />
                   </div>
                   
                   <div className="relative z-10 text-left">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                           <h3 className="text-white font-bold text-lg">Loyalty Rewards</h3>
                           <p className="text-steel-400 text-xs">Earn 1 free ride every 2,000 pts</p>
                        </div>
                        <div className="text-right">
                           <div className="text-3xl font-bold text-yellow-400">{freeTicketsEarned}</div>
                           <div className="text-[10px] text-yellow-500/70 font-bold uppercase tracking-widest">Free Tickets</div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-2">
                         <div className="flex justify-between text-xs font-mono">
                            <span className="text-white">{currentUser.points} pts</span>
                            <span className="text-steel-500">{pointsToNext} to next reward</span>
                         </div>
                         <div className="h-3 bg-midnight-950 rounded-full overflow-hidden border border-white/5 relative">
                            <MotionDiv 
                              initial={{ width: 0 }}
                              animate={{ width: `${progressPercent}%` }}
                              transition={{ duration: 1 }}
                              className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400"
                            />
                            {/* Marker lines for visual flair */}
                            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_20%,rgba(0,0,0,0.3)_21%,transparent_22%)] bg-[size:20%_100%]" />
                         </div>
                      </div>
                      
                      {freeTicketsEarned > 0 && (
                        <div className="mt-4 pt-4 border-t border-white/5">
                          <Button fullWidth variant="secondary" className="bg-gradient-to-r from-yellow-600 to-yellow-500 border-yellow-400/30 text-white shadow-lg shadow-yellow-500/20">
                             Redeem 1 Free Ride
                          </Button>
                        </div>
                      )}
                   </div>
                </GlassCard>

                {/* 3. Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <GlassCard className="p-4 flex flex-col items-center justify-center border-teal-500/20 bg-teal-500/5">
                    <p className="text-teal-400 text-[10px] uppercase tracking-widest mb-2 font-bold">Time Saved</p>
                    <div className="flex items-center gap-2">
                       <Clock className="w-5 h-5 text-teal-400" />
                       <p className="text-2xl font-mono text-white font-bold">3h 20m</p>
                    </div>
                  </GlassCard>

                  <GlassCard className="p-4 flex flex-col items-center justify-center">
                    <p className="text-steel-400 text-[10px] uppercase tracking-widest mb-2 font-bold">CO2 Avoided</p>
                    <div className="flex items-center gap-2">
                       <TrendingDown className="w-5 h-5 text-cyan-400" />
                       <p className="text-2xl font-mono text-white font-bold">124<span className="text-sm text-steel-500 ml-1 font-sans">kg</span></p>
                    </div>
                  </GlassCard>
                </div>

                <div className="pt-4">
                   <Button variant="outline" onClick={() => onNavigate({ section: 'landing' })}>Sign Out</Button>
                </div>
              </div>
            )}
         </div>
      </main>

      {/* Navigation - Solid Dock */}
      <nav className="fixed bottom-0 left-0 right-0 bg-midnight-950/90 backdrop-blur-xl border-t border-white/5 z-40 pb-safe">
        <div className="max-w-xl mx-auto px-4 py-3">
          <div className="grid grid-cols-3 gap-12 relative">
            
            <button 
              onClick={() => onNavigate({ section: 'app', view: 'home' })}
              className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 group ${activeView === 'home' ? 'text-cyan-400' : 'text-steel-500 hover:text-steel-300'}`}
            >
              <div className={`mb-1 p-1 rounded-lg transition-all ${activeView === 'home' ? 'bg-cyan-500/10 shadow-glow-cyan' : 'group-hover:bg-white/5'}`}>
                <Zap className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wide">Routes</span>
            </button>
            
            <button 
              onClick={() => onNavigate({ section: 'app', view: 'wallet' })}
              className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 group ${activeView === 'wallet' ? 'text-violet-400' : 'text-steel-500 hover:text-steel-300'}`}
            >
              <div className={`mb-1 p-1 rounded-lg transition-all ${activeView === 'wallet' ? 'bg-violet-500/10 shadow-glow-violet' : 'group-hover:bg-white/5'}`}>
                 <TicketIcon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wide">Pass</span>
            </button>
            
            <button 
              onClick={() => onNavigate({ section: 'app', view: 'profile' })}
              className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 group ${activeView === 'profile' ? 'text-teal-400' : 'text-steel-500 hover:text-steel-300'}`}
            >
              <div className={`mb-1 p-1 rounded-lg transition-all ${activeView === 'profile' ? 'bg-teal-500/10 shadow-glow-cyan' : 'group-hover:bg-white/5'}`}>
                <UserIcon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wide">Profile</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
};