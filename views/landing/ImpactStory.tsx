import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  CloudFog,
  Zap,
  Globe,
  Activity,
  Wind,
  Heart,
  Sparkles,
  AlertTriangle,
  MapPin,
  Thermometer,
} from "lucide-react";
import { getLiveCommuterAdvice } from "../../services/gemini";
import { getMumbaiWeather } from "../../services/weather";
import { FrictionAtoms } from "../../components/FrictionAtoms";
import { TimeClock } from "../../components/TimeClock";

const MotionDiv = motion.div as any;

interface ImpactStoryProps {
  container?: React.RefObject<HTMLElement>;
}

const FadeInView = ({
  children,
  delay = 0,
  className = "",
}: {
  children?: React.ReactNode;
  delay?: number;
  className?: string;
}) => (
  <MotionDiv
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.8, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </MotionDiv>
);

export const ImpactStory: React.FC<ImpactStoryProps> = () => {
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [weatherState, setWeatherState] = useState<{
    cond: string;
    temp: number;
  } | null>(null);
  const [densityState, setDensityState] = useState<string>("Moderate");

  useEffect(() => {
    const initLiveAnalysis = async () => {
      // 1. Get Real Weather
      const weather = await getMumbaiWeather();
      setWeatherState({ cond: weather.condition, temp: weather.temperature });

      // 2. Calculate Density based on Time of Day (Mumbai Context)
      const now = new Date();
      const hour = now.getHours();
      const timeString = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      let density = "Moderate";
      if ((hour >= 8 && hour <= 11) || (hour >= 17 && hour <= 21)) {
        density = "Critical (Peak Hour)";
      } else if (hour >= 23 || hour <= 5) {
        density = "Low";
      }

      setDensityState(density);

      // 3. Generate Advice with Real Data + Time Context
      const advice = await getLiveCommuterAdvice(
        weather.condition,
        weather.temperature,
        density,
        timeString,
      );
      setAiAdvice(advice);
    };

    initLiveAnalysis();
  }, []);

  return (
    <div className="relative w-full bg-midnight-950 overflow-hidden">
      {/* --- Ambient Background Layer --- */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Subtle gradient flow */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-midnight-950 via-midnight-900 to-midnight-950" />

        {/* Soft glow orbs */}
        <div className="absolute top-[10%] left-[5%] w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] right-[5%] w-[600px] h-[600px] bg-teal-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] left-[20%] w-[400px] h-[400px] bg-rose-900/10 rounded-full blur-[120px]" />

        {/* Grid texture overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] opacity-20" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* --- LIVE AI INTERCEPT --- */}
        <section className="py-12 border-b border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-cyan-500/5" />
          <FadeInView className="relative max-w-4xl mx-auto text-center z-10">
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase tracking-widest">
                Gemini Live Analysis
              </span>
            </div>

            <div className="min-h-[80px] flex flex-col justify-center">
              {aiAdvice ? (
                <div className="text-xl md:text-2xl font-light text-white leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-700">
                  "{aiAdvice}"
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 text-steel-500">
                  <Activity className="w-4 h-4 animate-spin" />
                  <span className="text-sm font-mono">
                    Connecting to City Sensors...
                  </span>
                </div>
              )}
            </div>

            {aiAdvice && weatherState && (
              <div className="mt-4 flex flex-wrap justify-center gap-4 text-[10px] font-mono uppercase text-steel-500 tracking-wider animate-in fade-in zoom-in duration-500 delay-300">
                <span className="flex items-center gap-1 border border-white/5 px-2 py-1 rounded-full bg-midnight-900/50">
                  <MapPin className="w-3 h-3 text-violet-400" /> Sector:
                  Andheri-Bandra
                </span>
                <span className="flex items-center gap-1 border border-white/5 px-2 py-1 rounded-full bg-midnight-900/50">
                  <CloudFog className="w-3 h-3 text-steel-400" />{" "}
                  {weatherState.cond}
                </span>
                <span className="flex items-center gap-1 border border-white/5 px-2 py-1 rounded-full bg-midnight-900/50">
                  <Thermometer className="w-3 h-3 text-cyan-400" />{" "}
                  {weatherState.temp}°C
                </span>
                <span className="flex items-center gap-1 border border-white/5 px-2 py-1 rounded-full bg-midnight-900/50">
                  <AlertTriangle
                    className={`w-3 h-3 ${densityState.includes("Critical") ? "text-rose-400" : "text-teal-400"}`}
                  />{" "}
                  Density: {densityState}
                </span>
              </div>
            )}
          </FadeInView>
        </section>

        {/* --- BEAT 1: THE HIDDEN PROBLEM --- */}
        <section className="min-h-[80vh] flex flex-col justify-center py-24 border-b border-white/5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-7">
              <FadeInView>
                <div className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full border border-rose-500/20 bg-rose-500/5 text-rose-300">
                  <CloudFog className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-widest">
                    The Daily Reality
                  </span>
                </div>
                <h2 className="text-4xl md:text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1] mb-8">
                  The invisible friction <br />
                  <span className="text-steel-500">of the morning rush.</span>
                </h2>
                <p className="text-xl text-steel-400 leading-relaxed max-w-2xl">
                  It starts with uncertainty. The crowded platform. The silent
                  calculation of whether you'll fit on the next bus. Cities
                  today operate in a constant state of reactive panic, choked
                  not by a lack of vehicles, but by a lack of coordination.
                </p>
              </FadeInView>
            </div>

            <div className="lg:col-span-5 relative">
              <FadeInView delay={0.2}>
                {/* Abstract visual of chaos/density */}
                <div className="aspect-square rounded-3xl bg-gradient-to-br from-midnight-800 to-midnight-900 border border-white/5 p-8 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-noise-subtle opacity-50" />

                  {/* Friction Atoms Background */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
                    <FrictionAtoms className="w-[120%] h-[120%] text-rose-400" />
                  </div>

                  {/* Chaotic dots */}
                  {Array.from({ length: 40 }).map((_, i) => (
                    <MotionDiv
                      key={i}
                      className="absolute w-1.5 h-1.5 bg-rose-500/40 rounded-full"
                      style={{
                        top: `${Math.random() * 80 + 10}%`,
                        left: `${Math.random() * 80 + 10}%`,
                      }}
                      animate={{
                        x: [0, Math.random() * 20 - 10, 0],
                        y: [0, Math.random() * 20 - 10, 0],
                        opacity: [0.3, 0.8, 0.3],
                      }}
                      transition={{
                        duration: 2 + Math.random() * 2,
                        repeat: Infinity,
                      }}
                    />
                  ))}
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="text-4xl font-mono font-bold text-white mb-1">
                      8:00 AM
                    </div>
                    <div className="text-xs font-mono text-rose-400 uppercase tracking-widest">
                      Critical Density
                    </div>
                  </div>
                </div>
              </FadeInView>
            </div>
          </div>
        </section>

        {/* --- BEAT 2: THE INSIGHT --- */}
        <section className="min-h-[60vh] flex flex-col justify-center py-24">
          <FadeInView className="max-w-4xl mx-auto text-center">
            <div className="w-px h-20 bg-gradient-to-b from-transparent via-cyan-500 to-transparent mx-auto mb-12" />
            <h3 className="text-4xl md:text-5xl font-bold text-white mb-8 tracking-tight">
              The problem isn't capacity. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 to-teal-400">
                It's blindness.
              </span>
            </h3>
            <p className="text-2xl text-steel-400 font-light leading-relaxed">
              When commuters don't know, they rush. <br />
              When they rush, they bunch. <br />
              Efficiency collapses under the weight of panic.
            </p>
          </FadeInView>
        </section>

        {/* --- BEAT 3: THE SYSTEMIC IMPACT --- */}
        <section className="min-h-[80vh] py-24 border-t border-white/5">
          <div className="mb-16">
            <FadeInView>
              <h3 className="text-sm font-bold text-steel-500 uppercase tracking-widest mb-2">
                Systemic Failure
              </h3>
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                The Hidden Cost of Chaos
              </h2>
            </FadeInView>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FadeInView delay={0.1}>
              <div className="h-full bg-midnight-900/50 border border-white/5 p-8 rounded-2xl hover:border-rose-500/30 transition-colors group">
                <div className="w-12 h-12 bg-rose-500/10 rounded-lg flex items-center justify-center mb-6 text-rose-400 group-hover:scale-110 transition-transform">
                  <Clock className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">Time Loss</h4>
                <p className="text-steel-400 leading-relaxed">
                  300 million hours lost annually in major metros waiting for
                  "the next one" that never comes.
                </p>
              </div>
            </FadeInView>

            <FadeInView delay={0.2}>
              <div className="h-full bg-midnight-900/50 border border-white/5 p-8 rounded-2xl hover:border-violet-500/30 transition-colors group">
                <div className="w-12 h-12 bg-violet-500/10 rounded-lg flex items-center justify-center mb-6 text-violet-400 group-hover:scale-110 transition-transform">
                  <Wind className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">Emissions</h4>
                <p className="text-steel-400 leading-relaxed">
                  Stop-start traffic and bus bunching increase fleet emissions
                  by up to 15% compared to smooth flow.
                </p>
              </div>
            </FadeInView>

            <FadeInView delay={0.3}>
              <div className="h-full bg-midnight-900/50 border border-white/5 p-8 rounded-2xl hover:border-teal-500/30 transition-colors group">
                <div className="w-12 h-12 bg-teal-500/10 rounded-lg flex items-center justify-center mb-6 text-teal-400 group-hover:scale-110 transition-transform">
                  <Heart className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-white mb-3">
                  Human Stress
                </h4>
                <p className="text-steel-400 leading-relaxed">
                  Public transport is often a source of daily anxiety. It should
                  be the backbone of urban dignity.
                </p>
              </div>
            </FadeInView>
          </div>
        </section>

        {/* --- BEAT 4: THE SHIFT --- */}
        <section className="min-h-screen flex items-center py-24 relative overflow-hidden">
          {/* Background Highlight for this section */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[500px] bg-gradient-to-r from-teal-900/10 via-transparent to-violet-900/10 blur-3xl -z-10" />

          {/* Time Clock Background */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-15 overflow-hidden">
            <TimeClock className="w-[120%] max-w-none text-teal-400 translate-x-[20%]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center w-full relative z-10">
            <div className="order-2 lg:order-1">
              <FadeInView>
                <div className="relative aspect-[4/3] bg-midnight-800 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  {/* Smooth Flow Visual */}
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_49%,rgba(45,212,191,0.1)_50%,transparent_51%)] bg-[size:40px_100%]" />
                  {/* Animated Lines */}
                  {Array.from({ length: 5 }).map((_, i) => (
                    <MotionDiv
                      key={i}
                      className="absolute h-0.5 bg-teal-400/50 blur-[1px] w-full"
                      style={{ top: `${20 + i * 15}%` }}
                      animate={{ x: [-1000, 1000] }}
                      transition={{
                        duration: 3 + i,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  ))}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-6xl font-bold text-white tracking-tighter mb-2">
                        +42%
                      </div>
                      <div className="text-sm font-mono text-teal-400 uppercase tracking-widest">
                        Flow Efficiency
                      </div>
                    </div>
                  </div>
                </div>
              </FadeInView>
            </div>

            <div className="order-1 lg:order-2">
              <FadeInView delay={0.2}>
                <div className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full border border-teal-500/20 bg-teal-500/5 text-teal-300">
                  <Zap className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-widest">
                    The Shift
                  </span>
                </div>
                <h2 className="text-4xl md:text-5xl lg:text-7xl font-bold text-white tracking-tight leading-tight mb-8">
                  Cities don't need more space. <br />
                  <span className="text-teal-400">
                    They need better timing.
                  </span>
                </h2>
                <p className="text-lg text-steel-400 leading-relaxed mb-8">
                  Movu isn't just an app; it's a coordination layer for the
                  city. By incentivizing small shifts in arrival times, we
                  flatten the curve of rush hour without pouring a single cubic
                  meter of concrete.
                </p>
                <div className="border-l-4 border-violet-500 pl-6 py-2">
                  <p className="text-xl md:text-2xl font-medium text-white italic">
                    "When arrival is predictable, cities breathe."
                  </p>
                </div>
              </FadeInView>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
