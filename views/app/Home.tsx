import React from "react";
import { motion } from "framer-motion";
import { GlassCard } from "../../components/GlassCard";
import { Button } from "../../components/Button";
import { MOCK_ROUTES } from "../../constants";
import { MapPin, ArrowRight, Star } from "lucide-react";

const MotionDiv = motion.div as any;

interface HomeProps {
  onSelectRoute: (routeId: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onSelectRoute }) => {
  return (
    <div className="space-y-8 py-4">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-2xl font-bold text-steel-100 tracking-tight">
          Nearby Routes
        </h2>
        <div className="text-xs text-cyan-400 font-mono animate-pulse bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">
          LIVE UPDATES ACTIVE
        </div>
      </div>

      {/* Route List: Horizontal Carousel on Mobile, Grid on Tablet/Desktop */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-6 -mx-4 px-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:overflow-visible md:pb-0 md:px-0">
        {MOCK_ROUTES.map((route, i) => {
          const incentive =
            route.crowdLevel === "Critical"
              ? 100
              : route.crowdLevel === "High"
                ? 50
                : 10;
          return (
            <MotionDiv
              key={route.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.1 }}
              className="flex-shrink-0 w-[85vw] md:w-auto snap-center"
            >
              <GlassCard
                className="group relative h-full flex flex-col justify-between bg-gradient-to-br from-midnight-800/80 to-midnight-900/40 border-t border-l border-white/5"
                hoverEffect
              >
                <div
                  onClick={() => onSelectRoute(route.id)}
                  className="cursor-pointer"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 rounded-lg bg-midnight-800 border border-white/10 flex items-center justify-center text-white font-bold text-lg shadow-lg`}
                      >
                        <span className={route.color.replace("bg-", "text-")}>
                          {route.id.split("-")[1]}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg tracking-tight group-hover:text-cyan-400 transition-colors">
                          {route.name}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-steel-400 mt-1">
                          <MapPin className="w-3 h-3 text-steel-500" />
                          <span>
                            to{" "}
                            <span className="text-steel-300 font-medium">
                              {route.nextStop}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-3xl font-mono font-bold ${route.etaMinutes <= 2 ? "text-crimson-400 animate-pulse" : "text-teal-400"}`}
                      >
                        {route.etaMinutes}
                        <span className="text-xs font-sans font-medium text-steel-500 ml-1 block -mt-1">
                          min
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Data Bars */}
                  <div className="space-y-3 mb-6 bg-midnight-950/50 p-4 rounded-xl border border-white/5">
                    <div className="flex justify-between text-[10px] text-steel-400 font-medium uppercase tracking-wider">
                      <span>Current Load</span>
                      <span
                        className={
                          route.crowdLevel === "Critical"
                            ? "text-crimson-400"
                            : "text-teal-400"
                        }
                      >
                        {route.capacity > 0
                          ? Math.floor(
                              (route.currentLoad / route.capacity) * 100,
                            )
                          : 0}
                        %
                      </span>
                    </div>
                    {/* Segmented Progress Bar */}
                    <div className="flex gap-1 h-1.5">
                      {[...Array(10)].map((_, i) => {
                        const fill =
                          route.capacity > 0
                            ? (route.currentLoad / route.capacity) * 10 > i
                            : false;
                        let color = "bg-steel-700";
                        if (fill) {
                          if (route.crowdLevel === "Critical")
                            color = "bg-crimson-500";
                          else if (route.crowdLevel === "High")
                            color = "bg-orange-500";
                          else color = "bg-teal-500";
                        }
                        return (
                          <div
                            key={i}
                            className={`flex-1 rounded-full transition-colors duration-500 ${color} ${fill ? "shadow-[0_0_8px_rgba(0,0,0,0.5)]" : ""}`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-3 mt-auto pt-4">
                    <Button
                      fullWidth
                      variant={
                        route.crowdLevel === "Critical" ||
                        route.crowdLevel === "High"
                          ? "secondary"
                          : "primary"
                      }
                      className={
                        route.crowdLevel === "Critical" ||
                        route.crowdLevel === "High"
                          ? "shadow-glow-violet"
                          : ""
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectRoute(route.id);
                      }}
                    >
                      <Star className="w-4 h-4 mr-2 text-yellow-400 fill-yellow-400" />
                      Book Slot{" "}
                      <span className="ml-2 text-xs bg-white/20 px-1.5 py-0.5 rounded text-white">
                        +{incentive} pts
                      </span>
                    </Button>
                    {(route.crowdLevel === "High" ||
                      route.crowdLevel === "Critical") && (
                      <p className="text-[10px] text-center text-violet-300 font-medium opacity-80 group-hover:opacity-100 transition-opacity">
                        *Guaranteed entry recommended
                      </p>
                    )}
                  </div>
                </div>
              </GlassCard>
            </MotionDiv>
          );
        })}
      </div>
    </div>
  );
};
