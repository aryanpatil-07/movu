import React, { useState, useEffect } from 'react';
import { BusRoute, Ticket } from '../types';
import { MOCK_ROUTES } from '../constants';
import { Button } from '../components/Button';
import { GlassCard } from '../components/GlassCard';
import { Ticket as TicketIcon, Clock, Users, Zap, MapPin, ArrowRight, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MotionDiv = motion.div as any;

interface CommuterAppProps {
  onTicketBooked: () => void;
}

export const CommuterApp: React.FC<CommuterAppProps> = ({ onTicketBooked }) => {
  const [activeTab, setActiveTab] = useState<'routes' | 'wallet'>('routes');
  const [selectedRoute, setSelectedRoute] = useState<BusRoute | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [animatingPoints, setAnimatingPoints] = useState(false);
  const [userPoints, setUserPoints] = useState(2450);

  const handleBook = (route: BusRoute) => {
    // Simulate booking process
    const incentive = route.crowdLevel === 'Critical' ? 100 : route.crowdLevel === 'High' ? 50 : 10;
    const newTicket: Ticket = {
      id: `TCK-${Math.floor(Math.random() * 10000)}`,
      routeId: route.id,
      slotNumber: `A-${Math.floor(Math.random() * 20) + 1}`,
      timestamp: Date.now(),
      status: 'Active',
      incentivePoints: incentive,
    };
    
    setTicket(newTicket);
    setSelectedRoute(null);
    setActiveTab('wallet');
    onTicketBooked();

    // Trigger incentive animation
    setAnimatingPoints(true);
    setTimeout(() => {
      setAnimatingPoints(false);
      setUserPoints(prev => prev + incentive);
    }, 3000);
  };

  return (
    <div className="max-w-md mx-auto h-full flex flex-col relative pb-20">
      {/* Header */}
      <header className="p-6 flex justify-between items-center bg-slate-900/50 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-teal-300">
            Hello, Alex
          </h1>
          <p className="text-slate-400 text-xs">Ready for your commute?</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span className="font-mono font-bold text-sm">{userPoints.toLocaleString()}</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 space-y-8">
        
        {/* Points Animation Overlay */}
        <AnimatePresence>
          {animatingPoints && ticket && (
            <MotionDiv 
              initial={{ opacity: 0, y: 50, scale: 0.5 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -100 }}
              className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
            >
              <div className="bg-slate-900/90 p-8 rounded-3xl border border-yellow-500/30 shadow-2xl flex flex-col items-center">
                <Star className="w-16 h-16 text-yellow-400 fill-yellow-400 animate-spin-slow mb-4" />
                <h2 className="text-3xl font-bold text-white">+{ticket.incentivePoints} Pts</h2>
                <p className="text-slate-300">Smart Commute Bonus!</p>
              </div>
            </MotionDiv>
          )}
        </AnimatePresence>

        {activeTab === 'routes' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-200 px-1">Nearby Routes</h2>
            
            <div className="space-y-5">
            {MOCK_ROUTES.map((route) => {
              const incentive = route.crowdLevel === 'Critical' ? 100 : route.crowdLevel === 'High' ? 50 : 10;
              return (
              <MotionDiv 
                key={route.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard className="group relative bg-gradient-to-br from-slate-800/80 to-slate-900/40 border-t border-l border-white/5" hoverEffect>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${route.color} flex items-center justify-center text-white font-bold shadow-lg`}>
                        {route.id.split('-')[1]}
                      </div>
                      <div>
                        <h3 className="font-bold text-white">{route.name}</h3>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="w-3 h-3" />
                          <span>to {route.nextStop}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-2xl font-mono font-bold ${route.etaMinutes <= 2 ? 'text-rose-400 animate-pulse' : 'text-teal-400'}`}>
                        {route.etaMinutes}<span className="text-sm font-sans font-normal text-slate-400">min</span>
                      </span>
                    </div>
                  </div>

                  {/* Capacity Bar */}
                  <div className="space-y-1 mb-4">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Load</span>
                      <span className={route.crowdLevel === 'Critical' ? 'text-rose-400' : 'text-teal-400'}>
                        {route.capacity > 0 ? Math.floor((route.currentLoad / route.capacity) * 100) : 0}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          route.crowdLevel === 'Critical' ? 'bg-rose-500' : 
                          route.crowdLevel === 'High' ? 'bg-orange-400' : 'bg-teal-500'
                        }`}
                        style={{ width: `${route.capacity > 0 ? (route.currentLoad / route.capacity) * 100 : 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <Button 
                      fullWidth 
                      variant={route.crowdLevel === 'Critical' || route.crowdLevel === 'High' ? 'secondary' : 'primary'}
                      onClick={() => handleBook(route)}
                    >
                      <Star className="w-4 h-4 mr-2 text-yellow-400 fill-yellow-400" />
                      Book Slot (+{incentive} pts)
                    </Button>
                    {(route.crowdLevel === 'High' || route.crowdLevel === 'Critical') && (
                      <p className="text-[10px] text-center text-indigo-300">
                        *Smooth the curve! Book a slot to guarantee entry.
                      </p>
                    )}
                  </div>
                </GlassCard>
              </MotionDiv>
              );
            })}
            </div>
          </div>
        )}

        {activeTab === 'wallet' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-200">My Boarding Pass</h2>
            {ticket ? (
              <MotionDiv
                initial={{ rotateX: 90 }}
                animate={{ rotateX: 0 }}
                transition={{ type: "spring", stiffness: 100 }}
              >
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 shadow-2xl relative overflow-hidden border border-white/10">
                  {/* Decorative circles */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-teal-400/20 rounded-full -ml-10 -mb-10 blur-xl" />
                  
                  <div className="relative z-10 text-center space-y-4">
                    <div className="text-white/70 text-sm font-mono tracking-widest uppercase">Virtual Queue Token</div>
                    <div className="text-5xl font-bold text-white tracking-tighter">{ticket.slotNumber}</div>
                    
                    <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-indigo-200 text-xs uppercase">Route</span>
                        <span className="text-white font-bold">{MOCK_ROUTES.find(r => r.id === ticket.routeId)?.name}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-indigo-200 text-xs uppercase">Boarding</span>
                        <span className="text-teal-300 font-mono font-bold">~4 mins</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex flex-col items-center gap-2">
                      <div className="w-32 h-32 bg-white p-2 rounded-xl">
                        {/* Fake QR Code */}
                        <div className="w-full h-full bg-slate-900 pattern-grid-lg rounded-lg opacity-80" />
                      </div>
                      <span className="text-[10px] text-indigo-200">Scan at Bus Terminal Validator</span>
                    </div>
                  </div>
                </div>
              </MotionDiv>
            ) : (
              <div className="text-center py-20 text-slate-500">
                <TicketIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No active tickets.</p>
                <Button variant="outline" className="mt-4" onClick={() => setActiveTab('routes')}>Find a Bus</Button>
              </div>
            )}

            {/* Simulated Nudge */}
            {ticket && (
              <GlassCard className="border-l-4 border-l-teal-400">
                 <div className="flex gap-3">
                   <div className="bg-teal-500/20 p-2 rounded-full h-fit">
                     <Clock className="w-5 h-5 text-teal-400" />
                   </div>
                   <div>
                     <h4 className="font-bold text-slate-200">Just-in-Time Nudge</h4>
                     <p className="text-sm text-slate-400">Leave in 2 minutes to walk to the stop comfortably without waiting in the cold.</p>
                   </div>
                 </div>
              </GlassCard>
            )}
          </div>
        )}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 p-2 z-40 max-w-md mx-auto">
        <div className="grid grid-cols-2 gap-2">
          <button 
            onClick={() => setActiveTab('routes')}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${activeTab === 'routes' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <Zap className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">Routes</span>
          </button>
          <button 
            onClick={() => setActiveTab('wallet')}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${activeTab === 'wallet' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <TicketIcon className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">Wallet</span>
          </button>
        </div>
      </nav>
    </div>
  );
};