import React from "react";
import { GlassCard } from "../../components/GlassCard";
import {
  Bus,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  ArrowRight,
} from "lucide-react";
import { MOCK_ROUTES } from "../../constants";

// Extending mock routes with more operational data for the fleet view
const FLEET_DATA = MOCK_ROUTES.map((route, i) => ({
  ...route,
  vehicleId: `BUS-${104 + i}`,
  statusDetail: route.etaMinutes > 5 ? "In Transit" : "Approaching Terminal",
  operationalState: route.etaMinutes > 10 ? "delayed" : "nominal",
  digitalQueue: Math.floor(Math.random() * 20) + 5, // People waiting virtually
  nextMaintenance: "4d",
}));

export const LiveFleet: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Live Fleet Operations
          </h2>
          <p className="text-steel-400 text-sm font-mono">
            Physical assets meeting digital demand.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-steel-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> 14 Active
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-steel-400">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> 2 Maintenance
          </div>
        </div>
      </header>

      {/* Grid of Vehicles */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {FLEET_DATA.map((bus) => (
          <GlassCard
            key={bus.vehicleId}
            className="group hover:border-cyan-500/30 transition-all duration-300 bg-gradient-to-br from-midnight-800/50 to-midnight-900/20"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center bg-midnight-800 border border-white/10 ${bus.operationalState === "delayed" ? "text-rose-400 shadow-glow-crimson" : "text-emerald-400 shadow-glow-cyan"}`}
                >
                  <Bus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg tracking-tight">
                    {bus.vehicleId}
                  </h3>
                  <div className="text-xs text-steel-500 flex items-center gap-1">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${bus.operationalState === "delayed" ? "bg-rose-500 animate-pulse" : "bg-emerald-500"}`}
                    />
                    {bus.operationalState === "delayed"
                      ? "Delay Warning"
                      : "Nominal"}
                  </div>
                </div>
              </div>
              <div
                className={`px-2 py-1 rounded text-[10px] font-mono uppercase font-bold border ${bus.operationalState === "delayed" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"}`}
              >
                GPS: Active
              </div>
            </div>

            {/* Route & Load Info */}
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center bg-midnight-950/50 p-3 rounded-lg border border-white/5">
                <div className="flex items-center gap-2">
                  <div className={`w-1 h-8 rounded-full ${bus.color}`} />
                  <div>
                    <div className="text-xs text-steel-400 uppercase font-bold tracking-wider">
                      Route
                    </div>
                    <div className="text-sm font-bold text-white">
                      {bus.name}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-steel-400 uppercase font-bold tracking-wider">
                    Next Stop
                  </div>
                  <div className="text-sm font-bold text-white flex items-center gap-1 justify-end">
                    {bus.nextStop}{" "}
                    <ArrowRight className="w-3 h-3 text-steel-500" />
                  </div>
                </div>
              </div>

              {/* Physical Load vs Digital Queue */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-midnight-800/30 p-3 rounded-lg border border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-3 h-3 text-steel-400" />
                    <span className="text-[10px] text-steel-500 uppercase font-bold">
                      Physical Load
                    </span>
                  </div>
                  <div className="relative pt-1">
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-white font-bold">
                        {bus.currentLoad}/{bus.capacity}
                      </span>
                      <span
                        className={
                          bus.crowdLevel === "Critical"
                            ? "text-rose-400"
                            : "text-teal-400"
                        }
                      >
                        {bus.capacity > 0
                          ? Math.floor((bus.currentLoad / bus.capacity) * 100)
                          : 0}
                        %
                      </span>
                    </div>
                    <div className="h-1.5 bg-midnight-950 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${bus.crowdLevel === "Critical" ? "bg-rose-500" : "bg-teal-500"}`}
                        style={{
                          width: `${bus.capacity > 0 ? (bus.currentLoad / bus.capacity) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-violet-500/10 p-3 rounded-lg border border-violet-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-3 h-3 text-violet-400" />
                    <span className="text-[10px] text-violet-300 uppercase font-bold">
                      Virtual Queue
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {bus.digitalQueue}
                  </div>
                  <div className="text-[9px] text-violet-400/70">
                    Pre-booked slots
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Metrics */}
            <div className="flex justify-between items-center text-[10px] text-steel-500 border-t border-white/5 pt-4 font-mono">
              <span>ID: {bus.id}</span>
              <span>
                Maint:{" "}
                <span className="text-steel-300">{bus.nextMaintenance}</span>
              </span>
              <span className="text-emerald-500 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Ready
              </span>
            </div>
          </GlassCard>
        ))}

        {/* Placeholder for Adding Fleet */}
        <div className="border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-steel-600 hover:border-steel-500 hover:text-steel-400 transition-colors cursor-pointer min-h-[300px]">
          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
            <Bus className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium">Connect New Vehicle</span>
        </div>
      </div>
    </div>
  );
};
