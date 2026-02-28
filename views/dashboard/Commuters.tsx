import React from "react";
import { GlassCard } from "../../components/GlassCard";
import {
  Users,
  TrendingUp,
  Award,
  Zap,
  Smile,
  Map,
  Activity,
} from "lucide-react";
import { motion } from "framer-motion";

const MotionDiv = motion.div as any;

const SUPER_COMMUTERS = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "Daily Rider",
    points: 4250,
    badge: "Peak Shifter",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
  },
  {
    id: 2,
    name: "Marcus Jo",
    role: "Student",
    points: 3890,
    badge: "Eco Warrior",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus",
  },
  {
    id: 3,
    name: "Elena R.",
    role: "Daily Rider",
    points: 3100,
    badge: "Early Bird",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena",
  },
  {
    id: 4,
    name: "David Kim",
    role: "Professional",
    points: 2800,
    badge: "Peak Shifter",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
  },
];

export const Commuters: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Commuter Intelligence
          </h2>
          <p className="text-steel-400 text-sm font-mono">
            Understanding how the city moves.
          </p>
        </div>
        <div className="flex gap-2 text-xs font-mono text-steel-500 border border-white/10 px-3 py-1.5 rounded-lg bg-midnight-900/50">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse my-auto" />
          LIVE DATA STREAM
        </div>
      </header>

      {/* 1. Key Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="border-l-4 border-l-cyan-500 h-32 flex flex-col justify-between bg-gradient-to-br from-midnight-800/50 to-midnight-900/20">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-steel-400 uppercase tracking-widest">
              Active Commuters
            </span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="text-3xl font-bold text-white">14,205</div>
            <div className="text-xs text-cyan-400 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" /> +12% this week
            </div>
          </div>
        </GlassCard>

        <GlassCard className="border-l-4 border-l-violet-500 h-32 flex flex-col justify-between bg-gradient-to-br from-midnight-800/50 to-midnight-900/20">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-steel-400 uppercase tracking-widest">
              Peak Adoption
            </span>
            <Zap className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <div className="text-3xl font-bold text-white">68%</div>
            <div className="text-xs text-steel-500 mt-1">
              Using virtual queues
            </div>
          </div>
        </GlassCard>

        <GlassCard className="border-l-4 border-l-teal-500 h-32 flex flex-col justify-between bg-gradient-to-br from-midnight-800/50 to-midnight-900/20">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-steel-400 uppercase tracking-widest">
              Stress Reduction
            </span>
            <Smile className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <div className="text-3xl font-bold text-white">-45%</div>
            <div className="text-xs text-steel-500 mt-1">Wait-time anxiety</div>
          </div>
        </GlassCard>

        <GlassCard className="border-l-4 border-l-indigo-500 h-32 flex flex-col justify-between bg-gradient-to-br from-indigo-900/20 to-transparent">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-steel-400 uppercase tracking-widest">
              Rewards Claimed
            </span>
            <Award className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="text-3xl font-bold text-white">85k</div>
            <div className="text-xs text-indigo-300 mt-1">Points redeemed</div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 2. Super Commuters List */}
        <GlassCard className="col-span-1 flex flex-col bg-gradient-to-br from-midnight-900/80 to-midnight-800/40 border-t border-l border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">
              Top Loyalty Users
            </h3>
            <span className="text-xs text-steel-500">Last 24h</span>
          </div>

          <div className="space-y-4 flex-1">
            {SUPER_COMMUTERS.map((user, i) => (
              <div
                key={user.id}
                className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/30 hover:bg-white/10 transition-all group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-midnight-800 border border-white/10 overflow-hidden relative">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full"
                  />
                  {i === 0 && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border border-midnight-950 animate-pulse" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white">
                    {user.name}
                  </div>
                  <div className="text-[10px] text-steel-400">{user.role}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-bold text-cyan-400">
                    {user.points}
                  </div>
                  <div className="text-[9px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 inline-block mt-1">
                    {user.badge}
                  </div>
                </div>
              </div>
            ))}
            <div className="text-center pt-4">
              <button className="text-xs text-steel-500 hover:text-white transition-colors">
                View All Commuters
              </button>
            </div>
          </div>
        </GlassCard>

        {/* 3. Behavioral Heatmap (Abstract) */}
        <GlassCard className="col-span-1 lg:col-span-2 relative overflow-hidden bg-gradient-to-bl from-midnight-900/80 to-midnight-950/90 border-t border-r border-white/5">
          <div className="absolute top-6 left-6 z-10">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-1 flex items-center gap-2">
              <Map className="w-4 h-4 text-cyan-500" />
              Density Heatmap
            </h3>
            <p className="text-xs text-steel-500 font-mono">
              Real-time platform load distribution
            </p>
          </div>

          {/* Stylized Grid Map */}
          <div className="w-full h-[400px] grid grid-cols-12 grid-rows-8 gap-1 p-1 opacity-80">
            {Array.from({ length: 96 }).map((_, i) => {
              // Generate a random "heat" for visual simulation
              const heat = Math.random();
              let color = "bg-midnight-800";
              let pulse = "";

              // Clusters of heat
              if (i % 5 === 0 || (i > 40 && i < 55)) {
                if (heat > 0.8) {
                  color = "bg-crimson-500/80";
                  pulse = "animate-pulse";
                } else if (heat > 0.5) {
                  color = "bg-orange-500/60";
                } else {
                  color = "bg-teal-500/40";
                }
              } else if (Math.random() > 0.9) {
                color = "bg-violet-500/30";
              }

              return (
                <MotionDiv
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.005 }}
                  className={`rounded-sm ${color} ${pulse} hover:opacity-100 transition-opacity duration-500`}
                />
              );
            })}
          </div>

          {/* Overlay Legend */}
          <div className="absolute bottom-6 right-6 flex gap-4 text-[10px] font-mono bg-midnight-950/80 p-2 rounded-lg border border-white/10 backdrop-blur">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded bg-crimson-500" /> Critical
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded bg-orange-500" /> High
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded bg-teal-500" /> Nominal
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
