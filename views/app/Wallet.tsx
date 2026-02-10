import React from 'react';
import { motion } from 'framer-motion';
import { Ticket, BusRoute } from '../../types';
import { MOCK_ROUTES } from '../../constants';
import { Button } from '../../components/Button';
import { GlassCard } from '../../components/GlassCard';
import { Ticket as TicketIcon, Clock, MapPin, QrCode } from 'lucide-react';

const MotionDiv = motion.div as any;

interface WalletProps {
  ticket: Ticket | null;
  onFindBus: () => void;
}

export const Wallet: React.FC<WalletProps> = ({ ticket, onFindBus }) => {
  const route = ticket ? MOCK_ROUTES.find(r => r.id === ticket.routeId) : null;

  return (
    <div className="space-y-8 max-w-xl mx-auto pb-10">
      <h2 className="text-xl font-bold text-steel-100 text-center md:text-left tracking-tight">Active Passes</h2>
      
      {ticket && route ? (
        <MotionDiv
          initial={{ rotateX: 90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 60, damping: 12 }}
        >
          {/* Ticket Container */}
          <div className="relative bg-gradient-to-b from-midnight-800 to-midnight-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl max-w-md mx-auto group">
            
            {/* Top Holographic Strip */}
            <div className="h-2 bg-gradient-to-r from-cyan-500 via-violet-500 to-cyan-500 animate-[shimmer_3s_infinite] bg-[length:200%_100%]" />

            <div className="p-8 relative z-10">
               {/* Background Noise/Pattern */}
               <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '10px 10px' }} />

               <div className="text-center space-y-6">
                 {/* Slot Number */}
                 <div>
                    <div className="text-steel-500 text-[10px] font-mono tracking-[0.2em] uppercase mb-2">Slot Allocation</div>
                    <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-steel-400 tracking-tighter drop-shadow-2xl">
                      {ticket.slotNumber}
                    </div>
                 </div>
                 
                 {/* Route Info Box */}
                 <div className="bg-midnight-950/50 rounded-xl p-5 border border-white/5 space-y-3 backdrop-blur-md">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <span className="text-steel-400 text-xs uppercase font-bold tracking-wider">Bus Line</span>
                      <span className="text-cyan-400 font-bold text-lg font-mono tracking-tight">{route.id}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <span className="text-steel-400 text-xs uppercase font-bold tracking-wider">Destination</span>
                      <div className="flex items-center gap-1.5 text-white font-medium text-sm">
                         <MapPin className="w-3.5 h-3.5 text-violet-400" /> {route.nextStop}
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-steel-400 text-xs uppercase font-bold tracking-wider">ETA</span>
                      <span className="text-teal-400 font-mono font-bold text-xl animate-pulse">~4 mins</span>
                    </div>
                 </div>

                 {/* QR Code Area */}
                 <div className="flex flex-col items-center gap-4 pt-2">
                    <div className="p-3 bg-white rounded-2xl shadow-[0_0_30px_-5px_rgba(255,255,255,0.2)]">
                      <div className="w-32 h-32 bg-midnight-950 pattern-grid-lg rounded-lg opacity-90 flex items-center justify-center">
                         <QrCode className="w-16 h-16 text-midnight-900" /> {/* Mock QR */}
                      </div>
                    </div>
                    <span className="text-[10px] text-steel-500 font-mono uppercase tracking-widest">Scan at Terminal Validator</span>
                 </div>
               </div>
            </div>

            {/* Bottom Shine */}
            <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-cyan-500/10 to-transparent pointer-events-none" />
          </div>
        </MotionDiv>
      ) : (
        <div className="text-center py-24 text-steel-500 bg-midnight-800/20 rounded-3xl border border-white/5 border-dashed">
          <TicketIcon className="w-12 h-12 mx-auto mb-6 opacity-20" />
          <p className="text-sm font-medium mb-6">No active boarding passes.</p>
          <Button onClick={onFindBus} variant="outline" size="sm">Find a Bus</Button>
        </div>
      )}

      {/* Just-in-Time Nudge */}
      {ticket && (
        <MotionDiv initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} delay={0.5}>
            <GlassCard className="border-l-4 border-l-teal-500 max-w-md mx-auto bg-gradient-to-r from-teal-500/5 to-transparent">
            <div className="flex gap-4 items-center">
                <div className="bg-teal-500/20 p-3 rounded-full h-fit border border-teal-500/20 shadow-glow-cyan">
                   <Clock className="w-5 h-5 text-teal-400" />
                </div>
                <div>
                <h4 className="font-bold text-white text-sm tracking-wide">Departure Nudge</h4>
                <p className="text-xs text-steel-400 leading-relaxed mt-1">Leave in <span className="text-white font-bold">2 mins</span> to arrive exactly as the bus pulls in.</p>
                </div>
            </div>
            </GlassCard>
        </MotionDiv>
      )}
    </div>
  );
};