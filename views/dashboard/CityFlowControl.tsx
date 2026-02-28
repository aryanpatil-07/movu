import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { GlassCard } from '../../components/GlassCard';
import { getProjectedCrowd } from '../../services/simulationService';
import { SimulationState } from '../../types';
import { 
  CloudRain, Sun, Zap, AlertTriangle, 
  ToggleLeft, ToggleRight, Wind, Users, 
  TrendingDown, TrendingUp, Bus, MapPin, Navigation
} from 'lucide-react';
import { MOCK_STOPS } from '../../constants';

const MotionDiv = motion.div as any;

// Helper to create a smooth closed loop path from stops
// Order: Andheri -> Vile Parle -> Santacruz -> Khar -> Bandra -> Back to Andheri
const generateRoutePath = (stops: typeof MOCK_STOPS) => {
  if (stops.length < 3) return "";
  
  // Specific order for Andheri to Bandra visualization
  const idOrder = ['ST-AND', 'ST-VP', 'ST-SC', 'ST-KR', 'ST-BD', 'ST-KR', 'ST-SC', 'ST-VP', 'ST-AND'];
  
  const points = idOrder.map(id => stops.find(s => s.id === id)).filter(Boolean) as typeof stops;
  
  if (points.length === 0) return "";

  return points.reduce((path, stop, i) => {
    const x = stop.coordinates.x;
    const y = stop.coordinates.y;
    if (i === 0) return `M ${x} ${y}`;
    return `${path} L ${x} ${y}`;
  }, "");
};

export const CityFlowControl: React.FC = () => {
  const [simState, setSimState] = useState<SimulationState>({
    weather: 'sunny',
    isRushHour: false,
    busDelay: false,
    movuEnabled: false
  });

  const [chartData, setChartData] = useState<any[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Update chart data when simulation params change
  useEffect(() => {
    const data = getProjectedCrowd(simState);
    setChartData(data);
  }, [simState]);

  // Generate the map path based on real stops
  const routePath = useMemo(() => generateRoutePath(MOCK_STOPS), []);

  const toggleMovu = () => {
    setSimState(prev => ({ ...prev, movuEnabled: !prev.movuEnabled }));
  };

  // --- Rain/Storm Particle System ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let drops: { x: number; y: number; l: number; v: number }[] = [];
    let lightningTimer = 0;
    let flashOpacity = 0;

    const initRain = () => {
      drops = [];
      const count = simState.weather === 'rain' ? 100 : simState.weather === 'storm' ? 300 : 0;
      for (let i = 0; i < count; i++) {
        drops.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          l: Math.random() * 20 + 10,
          v: Math.random() * 5 + 10 
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (simState.weather === 'sunny') return;

      if (simState.weather === 'storm') {
         if (lightningTimer > 0) lightningTimer--;
         else if (Math.random() > 0.99) {
           lightningTimer = Math.floor(Math.random() * 30) + 30; 
           flashOpacity = 1; 
         }

         if (flashOpacity > 0) {
           ctx.fillStyle = `rgba(255, 255, 255, ${flashOpacity * 0.3})`;
           ctx.fillRect(0, 0, canvas.width, canvas.height);
           flashOpacity -= 0.1;
         }
      }

      ctx.strokeStyle = 'rgba(174, 194, 224, 0.5)';
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';

      const wind = simState.weather === 'storm' ? -2 : 0;

      drops.forEach(drop => {
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + wind, drop.y + drop.l);
        ctx.stroke();

        drop.y += drop.v;
        drop.x += wind;

        if (drop.y > canvas.height) {
          drop.y = -20;
          drop.x = Math.random() * canvas.width;
        }
      });

      animationId = requestAnimationFrame(draw);
    };

    const resize = () => {
       const parent = canvas.parentElement;
       if (parent) {
         canvas.width = parent.clientWidth;
         canvas.height = parent.clientHeight;
         initRain();
       }
    };
    
    resize();
    window.addEventListener('resize', resize);
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, [simState.weather]);


  return (
    <div className="h-full flex flex-col space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white tracking-tight">Flow Control</h1>
           <p className="text-steel-400 text-sm font-mono uppercase">Simulation Engine Active</p>
        </div>
        
        {/* Master Toggle */}
        <div 
          onClick={toggleMovu}
          className={`
            w-full md:w-auto cursor-pointer flex items-center justify-between md:justify-start gap-4 px-6 py-3 rounded-xl border transition-all duration-500 backdrop-blur-md
            ${simState.movuEnabled 
              ? 'bg-teal-500/10 border-teal-500/50 shadow-glow-cyan' 
              : 'bg-crimson-500/10 border-crimson-500/50 shadow-glow-crimson'
            }
          `}
        >
          <div className="text-right">
            <div className={`text-[10px] font-bold uppercase tracking-widest ${simState.movuEnabled ? 'text-teal-400' : 'text-crimson-400'}`}>
              Optimization Status
            </div>
            <div className="text-lg font-bold text-white tracking-tight">
              {simState.movuEnabled ? 'MOVU ONLINE' : 'LEGACY MODE'}
            </div>
          </div>
          {simState.movuEnabled 
            ? <ToggleRight className="w-10 h-10 text-teal-400 drop-shadow-[0_0_10px_rgba(45,212,191,0.5)]" />
            : <ToggleLeft className="w-10 h-10 text-crimson-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
          }
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* Left Control Panel */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <GlassCard className="space-y-6 bg-gradient-to-br from-midnight-900/80 to-midnight-800/40 border-t border-l border-white/5">
            <h3 className="text-steel-400 text-xs font-bold uppercase tracking-widest">Parameters</h3>
            
            {/* Weather Control */}
            <div className="space-y-3">
              <label className="text-xs font-medium text-white flex items-center gap-2 uppercase tracking-wide">
                <Wind className="w-3 h-3 text-violet-400" /> Weather
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setSimState(s => ({ ...s, weather: 'sunny' }))}
                  className={`p-3 rounded-lg border flex flex-col items-center gap-2 transition-all duration-300 ${simState.weather === 'sunny' ? 'bg-violet-600 border-violet-500 text-white shadow-glow-violet' : 'bg-midnight-950 border-white/5 text-steel-500 hover:text-steel-300'}`}
                >
                  <Sun className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">Sunny</span>
                </button>
                <button 
                  onClick={() => setSimState(s => ({ ...s, weather: 'storm' }))}
                  className={`p-3 rounded-lg border flex flex-col items-center gap-2 transition-all duration-300 ${simState.weather === 'storm' ? 'bg-indigo-600 border-indigo-500 text-white shadow-glow-violet' : 'bg-midnight-950 border-white/5 text-steel-500 hover:text-steel-300'}`}
                >
                  <CloudRain className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">Storm</span>
                </button>
              </div>
            </div>

            {/* Event Surge */}
            <div className="space-y-3">
              <label className="text-xs font-medium text-white flex items-center gap-2 uppercase tracking-wide">
                <Users className="w-3 h-3 text-violet-400" /> Crowd Level
              </label>
              <button 
                  onClick={() => setSimState(s => ({ ...s, isRushHour: !s.isRushHour }))}
                  className={`w-full p-3 rounded-lg border flex items-center justify-between transition-all ${simState.isRushHour ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.2)]' : 'bg-midnight-950 border-white/5 text-steel-400'}`}
                >
                  <span className="text-sm font-bold">Rush Hour Surge</span>
                  <Zap className={`w-4 h-4 ${simState.isRushHour ? 'fill-current animate-pulse' : ''}`} />
              </button>
            </div>

             {/* Bus Delay */}
             <div className="space-y-3">
              <label className="text-xs font-medium text-white flex items-center gap-2 uppercase tracking-wide">
                <Bus className="w-3 h-3 text-violet-400" /> Fleet
              </label>
              <button 
                  onClick={() => setSimState(s => ({ ...s, busDelay: !s.busDelay }))}
                  className={`w-full p-3 rounded-lg border flex items-center justify-between transition-all ${simState.busDelay ? 'bg-crimson-500/20 border-crimson-500 text-crimson-400 shadow-glow-crimson' : 'bg-midnight-950 border-white/5 text-steel-400'}`}
                >
                  <span className="text-sm font-bold">Force Breakdown</span>
                  <AlertTriangle className={`w-4 h-4 ${simState.busDelay ? 'fill-current animate-bounce' : ''}`} />
              </button>
            </div>

            <div className="pt-4 border-t border-white/5">
               <div className="flex justify-between items-center text-xs text-steel-400 mb-2 font-mono">
                 <span>EFFICIENCY PROJECTED</span>
                 <span className={simState.movuEnabled ? "text-teal-400 font-bold" : "text-steel-500"}>
                   {simState.movuEnabled ? "+42%" : "0%"}
                 </span>
               </div>
               <div className="w-full bg-midnight-950 h-2 rounded-full overflow-hidden border border-white/5">
                 <MotionDiv 
                   className="h-full bg-gradient-to-r from-teal-600 to-cyan-400"
                   animate={{ width: simState.movuEnabled ? '85%' : '43%' }}
                   transition={{ duration: 0.8 }}
                 />
               </div>
            </div>
          </GlassCard>
        </div>

        {/* Main Map Visualization */}
        <div className="col-span-12 lg:col-span-6 relative">
          <GlassCard className="h-full min-h-[400px] p-0 overflow-hidden relative group border-0 bg-gradient-to-br from-midnight-900/80 to-midnight-950/90 shadow-2xl">
             
             {/* 1. Map Background Grid - Radar Look */}
             <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 opacity-20" style={{ 
                  backgroundImage: 'linear-gradient(rgba(50, 60, 80, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(50, 60, 80, 0.5) 1px, transparent 1px)', 
                  backgroundSize: '40px 40px'
                }} />
             </div>

             {/* 2. SVG Route Layer (Coherent to Stops) */}
             <svg className="absolute inset-0 w-full h-full z-10 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                   <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                </defs>

                {/* Road Base */}
                <path 
                  d={routePath} 
                  fill="none" 
                  stroke="#1E293B" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                
                {/* Route Line - Glowing */}
                <path 
                  d={routePath} 
                  fill="none" 
                  stroke={simState.busDelay ? '#E11D48' : '#4F46E5'} 
                  strokeWidth="1" 
                  filter="url(#neon-glow)"
                  className="transition-colors duration-500"
                />

                {/* Animated Buses */}
                {[0, 1, 2].map(i => (
                   <circle key={i} r="2" fill={simState.movuEnabled ? '#2DD4BF' : '#E2E8F0'} filter="url(#neon-glow)">
                     <animateMotion 
                        dur={`${10 + i * 2}s`} 
                        repeatCount="indefinite" 
                        path={routePath}
                        rotate="auto"
                     />
                   </circle>
                ))}
                
                {/* Traffic Flow (Movu Active) */}
                {simState.movuEnabled && (
                  <circle r="1.5" fill="#22D3EE" filter="url(#neon-glow)">
                    <animateMotion 
                      dur="3s" 
                      repeatCount="indefinite" 
                      path={routePath}
                    />
                  </circle>
                )}
             </svg>

             {/* 3. Stops Layer */}
             <div className="absolute inset-0 z-20 pointer-events-none">
               {MOCK_STOPS.map((stop) => {
                 let size = 12;
                 if (simState.isRushHour) size += 10;
                 if (simState.busDelay) size += 5;
                 if (simState.movuEnabled) size = Math.max(12, size * 0.4); 

                 return (
                   <div 
                    key={stop.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto group cursor-pointer"
                    style={{ left: `${stop.coordinates.x}%`, top: `${stop.coordinates.y}%` }}
                   >
                     {/* Crowd Heatmap Aura */}
                     <MotionDiv 
                        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl ${simState.movuEnabled ? 'bg-teal-500' : 'bg-crimson-500'}`}
                        animate={{ 
                          width: `${size * 6}px`, 
                          height: `${size * 6}px`,
                          opacity: simState.movuEnabled ? 0.2 : 0.4 
                        }}
                     />
                     
                     {/* Stop Marker Icon */}
                     <div className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all duration-300 z-10 ${stop.isHotspot ? 'bg-midnight-950 border-violet-500' : 'bg-midnight-800 border-steel-600'}`}>
                        {stop.isHotspot ? <Navigation className="w-4 h-4 text-violet-400" /> : <MapPin className="w-4 h-4 text-steel-400" />}
                     </div>
                     
                     {/* Label */}
                     <div className="absolute top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-midnight-900/90 backdrop-blur px-3 py-1.5 rounded border border-white/10 text-[10px] font-bold text-white shadow-xl opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                       {stop.name}
                     </div>
                   </div>
                 );
               })}
             </div>

             {/* 4. Weather Canvas Layer */}
             <canvas 
                ref={canvasRef}
                className="absolute inset-0 z-30 pointer-events-none w-full h-full"
             />

             {/* Map Controls Overlay */}
             <div className="absolute top-4 right-4 z-40 bg-midnight-900/80 backdrop-blur border border-white/10 p-3 rounded-xl text-[10px] space-y-2 shadow-2xl font-mono uppercase">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" /> Movu Flow
                </div>
                <div className="flex items-center gap-2">
                   <span className="w-2 h-2 rounded-full bg-crimson-500" /> Critical Load
                </div>
                {simState.weather !== 'sunny' && (
                  <div className="flex items-center gap-2 text-cyan-300 border-t border-white/10 pt-2 mt-2">
                     <CloudRain className="w-3 h-3" /> Weather Alert
                  </div>
                )}
             </div>
          </GlassCard>
        </div>

        {/* Right Analytics Panel */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          <GlassCard className="flex-1 flex flex-col bg-gradient-to-bl from-midnight-900/80 to-midnight-800/40 border-t border-r border-white/5">
             <h3 className="text-steel-400 text-xs font-bold uppercase tracking-widest mb-4">Capacity Forecast</h3>
             {/* Explicit pixel dimensions prevents Recharts width(-1) error */}
             <div className="w-full h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorLegacy" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#F43F5E" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorMovu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="time" stroke="#475569" fontSize={8} tickLine={false} axisLine={false} interval={2} />
                    <YAxis stroke="#475569" fontSize={8} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#05070A', borderColor: '#334155', borderRadius: '4px', fontSize: '10px' }}
                    />
                    <ReferenceLine y={100} stroke="#475569" strokeDasharray="3 3" />
                    
                    {!simState.movuEnabled && (
                      <Area 
                        type="monotone" 
                        dataKey="legacy" 
                        stroke="#F43F5E" 
                        fill="url(#colorLegacy)" 
                        strokeWidth={2}
                        animationDuration={500}
                      />
                    )}
                    
                    {simState.movuEnabled && (
                       <Area 
                        type="monotone" 
                        dataKey="optimized" 
                        stroke="#2DD4BF" 
                        fill="url(#colorMovu)" 
                        strokeWidth={2}
                        animationDuration={500}
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
             </div>
             <div className="mt-4 text-[10px] text-center text-steel-500 font-mono uppercase">
               Predictive Load (T+60 min)
             </div>
          </GlassCard>

          <div className="grid grid-cols-2 gap-4">
             <GlassCard className="p-4 flex flex-col items-center justify-center text-center bg-teal-500/5 border-teal-500/20">
                <TrendingDown className="w-6 h-6 text-teal-400 mb-2" />
                <div className="text-xl font-bold text-white font-mono">-32%</div>
                <div className="text-[10px] text-teal-200/50 font-bold uppercase">Wait Time</div>
             </GlassCard>
             <GlassCard className="p-4 flex flex-col items-center justify-center text-center bg-violet-500/5 border-violet-500/20">
                <TrendingUp className="w-6 h-6 text-violet-400 mb-2" />
                <div className="text-xl font-bold text-white font-mono">+15%</div>
                <div className="text-[10px] text-violet-200/50 font-bold uppercase">Flow Rate</div>
             </GlassCard>
          </div>
        </div>

      </div>
    </div>
  );
};