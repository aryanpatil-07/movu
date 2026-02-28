import React, { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { SimulationMetric } from "../../types";
import { MOCK_STOPS } from "../../constants";
import { generateNextMetric } from "../../services/simulationService";
import { GlassCard } from "../../components/GlassCard";
import { Button } from "../../components/Button";
import {
  Activity,
  Users,
  ShieldCheck,
  Play,
  Pause,
  AlertTriangle,
} from "lucide-react";

interface OverviewProps {
  activeTickets: number;
}

export const Overview: React.FC<OverviewProps> = ({ activeTickets }) => {
  const [data, setData] = useState<SimulationMetric[]>([]);
  const [simSpeed] = useState(1000);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const initialData: SimulationMetric[] = [];
    for (let i = 0; i < 20; i++) {
      initialData.push(
        generateNextMetric(initialData[initialData.length - 1], 0),
      );
    }
    setData(initialData);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setData((prev) => {
        const next = generateNextMetric(prev[prev.length - 1], activeTickets);
        const newData = [...prev, next];
        if (newData.length > 30) newData.shift();
        return newData;
      });
    }, simSpeed);
    return () => clearInterval(interval);
  }, [simSpeed, isPaused, activeTickets]);

  const currentMetric = data[data.length - 1] || {
    chaosIndex: 0,
    throughput: 0,
    satisfaction: 0,
  };
  const isHighChaos = currentMetric.chaosIndex > 75;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            System Overview
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span className="text-xs text-cyan-400 font-mono">
              LIVE FEED ACTIVE
            </span>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsPaused(!isPaused)}
          className="w-full sm:w-auto"
        >
          {isPaused ? (
            <Play className="w-4 h-4 mr-2" />
          ) : (
            <Pause className="w-4 h-4 mr-2" />
          )}
          {isPaused ? "RESUME" : "PAUSE"}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Chaos Index */}
        <GlassCard
          className={`flex flex-col justify-between h-36 border-t-4 bg-gradient-to-br from-midnight-800/50 to-midnight-900/20 ${isHighChaos ? "border-t-crimson-500 shadow-glow-crimson" : "border-t-teal-500"}`}
        >
          <div className="flex justify-between items-start">
            <span className="text-steel-400 text-xs font-bold uppercase tracking-widest">
              Chaos Index
            </span>
            <Activity
              className={`w-5 h-5 ${isHighChaos ? "text-crimson-500 animate-pulse" : "text-teal-400"}`}
            />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-5xl font-mono font-bold tracking-tighter ${isHighChaos ? "text-crimson-400" : "text-white"}`}
              >
                {currentMetric.chaosIndex}%
              </span>
              {isHighChaos && (
                <AlertTriangle className="w-6 h-6 text-crimson-500 animate-bounce" />
              )}
            </div>
            <div className="w-full bg-midnight-950 h-1.5 mt-3 rounded-full overflow-hidden border border-white/5">
              <div
                className={`h-full transition-all duration-500 relative ${isHighChaos ? "bg-crimson-500 shadow-glow-crimson" : "bg-teal-500 shadow-glow-cyan"}`}
                style={{ width: `${currentMetric.chaosIndex}%` }}
              >
                {/* Shimmer on bar */}
                <div className="absolute inset-0 bg-white/20 animate-[shimmer_1s_infinite]" />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Throughput */}
        <GlassCard className="flex flex-col justify-between h-36 border-t-4 border-t-violet-500 bg-gradient-to-br from-midnight-800/50 to-midnight-900/20">
          <div className="flex justify-between items-start">
            <span className="text-steel-400 text-xs font-bold uppercase tracking-widest">
              Throughput
            </span>
            <Users className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <span className="text-5xl font-mono font-bold text-white tracking-tighter">
              {currentMetric.throughput}
            </span>
            <span className="text-xs text-steel-500 ml-2 font-medium uppercase">
              pax/min
            </span>
          </div>
        </GlassCard>

        {/* Active Bookings */}
        <GlassCard className="flex flex-col justify-between h-36 border-t-4 border-t-cyan-500 bg-gradient-to-br from-midnight-800/50 to-midnight-900/20">
          <div className="flex justify-between items-start">
            <span className="text-steel-400 text-xs font-bold uppercase tracking-widest">
              Active Slots
            </span>
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <span className="text-5xl font-mono font-bold text-cyan-400 tracking-tighter drop-shadow-lg">
              {activeTickets}
            </span>
            <span className="text-xs text-steel-500 ml-2 font-medium uppercase">
              Reserved
            </span>
          </div>
        </GlassCard>

        {/* Efficiency Gain */}
        <GlassCard className="flex flex-col justify-between h-36 bg-gradient-to-br from-midnight-800 to-teal-900/20 border-t-4 border-t-teal-400">
          <div className="flex justify-between items-start">
            <span className="text-teal-200 text-xs font-bold uppercase tracking-widest">
              Optimization
            </span>
            <Activity className="w-5 h-5 text-teal-300" />
          </div>
          <div>
            <div className="text-4xl font-bold text-teal-400 font-mono tracking-tighter">
              +{Math.floor((activeTickets || 0) * 1.5)}%
            </div>
            <span className="text-xs text-teal-500/70 font-medium uppercase">
              Efficiency Gain
            </span>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Main Chart */}
        <GlassCard className="lg:col-span-2 flex flex-col bg-gradient-to-br from-midnight-900/80 to-midnight-800/40 min-w-0 border-t border-l border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-steel-100 uppercase tracking-widest">
              Live Metrics
            </h3>
            <div className="flex gap-4 text-[10px] font-mono">
              <span className="flex items-center gap-1 text-crimson-400">
                <span className="w-2 h-2 bg-crimson-500 rounded-full"></span>{" "}
                Chaos
              </span>
              <span className="flex items-center gap-1 text-teal-400">
                <span className="w-2 h-2 bg-teal-500 rounded-full"></span>{" "}
                Satisfaction
              </span>
            </div>
          </div>

          {/* Explicit pixel dimensions prevents Recharts width(-1) error */}
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorChaos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1E293B"
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  stroke="#475569"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#475569"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B0F15",
                    borderColor: "#334155",
                    borderRadius: "4px",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.5)",
                  }}
                  itemStyle={{ fontSize: "12px", fontWeight: "bold" }}
                  labelStyle={{
                    color: "#94A3B8",
                    fontSize: "10px",
                    marginBottom: "4px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="chaosIndex"
                  stroke="#F43F5E"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorChaos)"
                  animationDuration={500}
                />
                <Area
                  type="monotone"
                  dataKey="satisfaction"
                  stroke="#2DD4BF"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSat)"
                  animationDuration={500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Map Visualization */}
        <GlassCard className="relative min-h-[300px] bg-gradient-to-bl from-midnight-900/80 to-midnight-950/90 p-0 overflow-hidden border-t border-r border-white/5">
          <div className="absolute top-4 left-4 z-10">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-1">
              Stop Density
            </h3>
            <div className="text-[10px] text-steel-500 font-mono">
              RADAR VIEW
            </div>
          </div>

          <div className="w-full h-full relative">
            {/* Radar Grid */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(#1E293B 1px, transparent 1px), linear-gradient(0deg, transparent 24%, rgba(30, 41, 59, .3) 25%, rgba(30, 41, 59, .3) 26%, transparent 27%, transparent 74%, rgba(30, 41, 59, .3) 75%, rgba(30, 41, 59, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(30, 41, 59, .3) 25%, rgba(30, 41, 59, .3) 26%, transparent 27%, transparent 74%, rgba(30, 41, 59, .3) 75%, rgba(30, 41, 59, .3) 76%, transparent 77%, transparent)",
                backgroundSize: "30px 30px, 60px 60px, 60px 60px",
              }}
            />
            {/* Rotating Radar Sweep */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent animate-[spin_4s_linear_infinite] opacity-30 origin-bottom-right"
              style={{
                width: "150%",
                height: "150%",
                top: "-25%",
                left: "-25%",
              }}
            />

            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
              <path
                d="M 50% 50% L 20% 30% L 80% 20% L 70% 80%"
                stroke="#475569"
                strokeWidth="1"
                fill="none"
                strokeDasharray="4 4"
              />
            </svg>

            {MOCK_STOPS.map((stop) => (
              <div
                key={stop.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                style={{
                  left: `${stop.coordinates.x}%`,
                  top: `${stop.coordinates.y}%`,
                }}
              >
                <div className="relative">
                  {stop.isHotspot && (
                    <div className="absolute -inset-6 bg-crimson-500/20 rounded-full animate-ping"></div>
                  )}
                  {/* Glow */}
                  <div
                    className={`absolute -inset-2 rounded-full blur-md ${stop.isHotspot ? "bg-crimson-500/40" : "bg-teal-500/30"}`}
                  />

                  <div
                    className={`relative w-3 h-3 rounded-full border border-black shadow-lg transition-all duration-300 ${stop.isHotspot ? "bg-crimson-500 scale-125" : "bg-teal-500"}`}
                  />

                  {/* Tooltip on Hover */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-midnight-900/90 text-[10px] font-mono font-bold px-2 py-1 rounded border border-white/10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 text-white shadow-xl">
                    {stop.name} <span className="text-steel-400 mx-1">|</span>{" "}
                    {stop.waitingPax} PAX
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
