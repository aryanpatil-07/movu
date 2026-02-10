import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { SimulationMetric, StopData } from '../types';
import { MOCK_STOPS } from '../constants';
import { generateNextMetric } from '../services/simulationService';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { Activity, Users, AlertTriangle, ShieldCheck } from 'lucide-react';

interface CityDashboardProps {
  activeTickets: number;
}

export const CityDashboard: React.FC<CityDashboardProps> = ({ activeTickets }) => {
  const [data, setData] = useState<SimulationMetric[]>([]);
  const [simSpeed, setSimSpeed] = useState(1000); // ms
  const [isPaused, setIsPaused] = useState(false);

  // Initialize data
  useEffect(() => {
    const initialData: SimulationMetric[] = [];
    for (let i = 0; i < 20; i++) {
      initialData.push(generateNextMetric(initialData[initialData.length - 1], 0));
    }
    setData(initialData);
  }, []);

  // Simulation Loop
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setData(prev => {
        const next = generateNextMetric(prev[prev.length - 1], activeTickets);
        const newData = [...prev, next];
        if (newData.length > 30) newData.shift();
        return newData;
      });
    }, simSpeed);

    return () => clearInterval(interval);
  }, [simSpeed, isPaused, activeTickets]);

  const currentMetric = data[data.length - 1] || { chaosIndex: 0, throughput: 0, satisfaction: 0 };

  return (
    <div className="h-full flex flex-col p-6 space-y-6 overflow-y-auto">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">City Operations <span className="text-teal-400">Live</span></h2>
          <p className="text-slate-400">Real-time crowd monitoring and chaos prediction.</p>
        </div>
        <div className="flex gap-2">
           <Button size="sm" variant={isPaused ? "primary" : "outline"} onClick={() => setIsPaused(!isPaused)}>
             {isPaused ? "Resume Sim" : "Pause Sim"}
           </Button>
           <div className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             System Nominal
           </div>
        </div>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-sm font-medium">Chaos Index</span>
            <Activity className={`w-5 h-5 ${currentMetric.chaosIndex > 75 ? 'text-rose-500' : 'text-teal-400'}`} />
          </div>
          <div>
            <span className={`text-4xl font-mono font-bold ${currentMetric.chaosIndex > 75 ? 'text-rose-400' : 'text-white'}`}>
              {currentMetric.chaosIndex}%
            </span>
            <div className="w-full bg-slate-700 h-1 mt-2 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${currentMetric.chaosIndex > 75 ? 'bg-rose-500' : 'bg-teal-500'}`}
                style={{ width: `${currentMetric.chaosIndex}%` }}
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-sm font-medium">Throughput</span>
            <Users className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <span className="text-4xl font-mono font-bold text-white">
              {currentMetric.throughput}
            </span>
            <span className="text-xs text-slate-500 ml-1">pax/min</span>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-sm font-medium">Active Bookings</span>
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <span className="text-4xl font-mono font-bold text-indigo-400">
              {activeTickets}
            </span>
            <span className="text-xs text-slate-500 ml-1">slots reserved</span>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between h-32 bg-gradient-to-br from-slate-800 to-indigo-900/40">
           <div className="flex justify-between items-start">
            <span className="text-indigo-200 text-sm font-medium">Crowd Smoothing</span>
            <Activity className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
             <span className="text-xs text-slate-400">Efficiency Gain</span>
             <div className="text-2xl font-bold text-green-400">+{Math.floor(activeTickets * 1.5)}%</div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">
        {/* Main Chart */}
        <GlassCard className="lg:col-span-2 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-4">Live Chaos vs. Movu Optimization</h3>
          {/* FIXED HEIGHT HERE */}
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorChaos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="chaosIndex" 
                  stroke="#f43f5e" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorChaos)" 
                  name="Chaos Index"
                  animationDuration={500}
                />
                <Area 
                  type="monotone" 
                  dataKey="satisfaction" 
                  stroke="#2dd4bf" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSat)" 
                  name="Satisfaction"
                  animationDuration={500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Map Visualization */}
        <GlassCard className="relative min-h-[300px]">
          <h3 className="text-lg font-semibold text-white mb-4">Stop Density</h3>
          <div className="absolute inset-0 top-14 p-6">
            <div className="w-full h-full bg-slate-900 rounded-xl relative border border-slate-700/50 overflow-hidden">
              {/* Map Grid Lines */}
              <div className="absolute inset-0" 
                style={{ 
                  backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)', 
                  backgroundSize: '20px 20px',
                  opacity: 0.3
                }} 
              />
              
              {/* Connecting Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <path d="M 50% 50% L 20% 30% L 80% 20% L 70% 80%" stroke="#475569" strokeWidth="2" fill="none" strokeDasharray="4 4" />
              </svg>

              {/* Stops */}
              {MOCK_STOPS.map((stop) => (
                <div 
                  key={stop.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  style={{ left: `${stop.coordinates.x}%`, top: `${stop.coordinates.y}%` }}
                >
                  <div className="relative">
                     {/* Pulse Effect for hotspots */}
                    {stop.isHotspot && (
                       <div className="absolute -inset-4 bg-rose-500/30 rounded-full animate-ping"></div>
                    )}
                    <div className={`w-4 h-4 rounded-full border-2 border-slate-900 shadow-xl transition-all duration-300 ${stop.isHotspot ? 'bg-rose-500 scale-125' : 'bg-teal-500'}`} />
                    
                    {/* Tooltip on Hover */}
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-800 text-xs px-2 py-1 rounded border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      {stop.name}: {stop.waitingPax} waiting
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};