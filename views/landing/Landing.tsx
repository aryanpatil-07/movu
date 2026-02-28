import React, { useRef } from "react";
import { Button } from "../../components/Button";
import { AppRoute } from "../../types";
import { motion } from "framer-motion";
import { GlassCard } from "../../components/GlassCard";
import { CrowdSim } from "../../components/CrowdSim";
import { ImpactStory } from "./ImpactStory";
import { F1CarSideView } from "../../components/F1CarSideView";
import { MobilityWaves } from "../../components/MobilityWaves";
import {
  ArrowRight,
  Users,
  Clock,
  Zap,
  Activity,
  Leaf,
  ShieldCheck,
  TrendingUp,
  Bus,
  MapPin,
  Smartphone,
} from "lucide-react";

const MotionDiv = motion.div as any;

interface LandingProps {
  onNavigate: (route: AppRoute) => void;
}

// --- Internal Components ---

const FeatureCard = ({
  icon: Icon,
  title,
  desc,
  delay,
}: {
  icon: any;
  title: string;
  desc: string;
  delay: number;
}) => (
  <MotionDiv
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
  >
    <GlassCard className="h-full hover:border-cyan-500/30 transition-colors group bg-midnight-900/60 backdrop-blur-md">
      <div className="w-12 h-12 rounded-xl bg-midnight-800 flex items-center justify-center mb-4 group-hover:bg-cyan-500/10 border border-white/5 group-hover:border-cyan-500/20 transition-all">
        <Icon className="w-6 h-6 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
      </div>
      <h3 className="text-lg font-bold text-steel-100 mb-2 font-mono tracking-tight">
        {title}
      </h3>
      <p className="text-steel-500 leading-relaxed text-sm">{desc}</p>
    </GlassCard>
  </MotionDiv>
);

export const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  // Ref for the scrollable container to drive ImpactStory animations
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollContainerRef}
      className="h-full overflow-y-auto bg-midnight-900 overflow-x-hidden selection:bg-cyan-500/30 scroll-smooth relative"
    >
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-midnight-900/80 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div
            className="text-2xl font-bold tracking-tighter text-white cursor-pointer flex items-center gap-1"
            onClick={() => onNavigate({ section: "landing" })}
          >
            movu<span className="text-cyan-400">.</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={() =>
                onNavigate({ section: "dashboard", view: "overview" })
              }
              className="hidden md:block text-sm font-medium text-steel-400 hover:text-white transition-colors"
            >
              Live Dashboard
            </button>
            <button
              onClick={() => onNavigate({ section: "app", view: "home" })}
              className="hidden md:block text-sm font-medium text-steel-400 hover:text-white transition-colors"
            >
              Booking
            </button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate({ section: "auth", mode: "login" })}
            >
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-12 px-6 overflow-hidden min-h-screen flex flex-col justify-center bg-midnight-950">
        {/* Background F1 Car Outline */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-15 overflow-hidden">
          <F1CarSideView className="w-[150%] max-w-none text-white translate-x-[10%] translate-y-[10%]" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[10px] font-bold uppercase tracking-widest mb-8 shadow-glow-cyan">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              System Online v2.0
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-[1.1] mb-6 font-sans drop-shadow-2xl">
              Arrive when <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">
                you're needed.
              </span>
            </h1>

            <p className="text-xl text-steel-400 leading-relaxed max-w-2xl mx-auto mb-10 font-light">
              Movu replaces physical queues with virtual slots, dynamic
              incentives, and real-time crowd smoothing.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-10 w-full sm:w-auto">
              <Button
                size="lg"
                onClick={() => onNavigate({ section: "app", view: "home" })}
                className="group shadow-glow-cyan w-full sm:w-auto"
              >
                Launch Commuter App{" "}
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() =>
                  onNavigate({ section: "dashboard", view: "overview" })
                }
                className="w-full sm:w-auto"
              >
                City Control Room
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-sm text-steel-500 font-medium">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-500" /> Secure
              </span>
              <span className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-teal-500" /> Sustainable
              </span>
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-violet-500" /> Real-time
              </span>
            </div>
          </MotionDiv>
        </div>
      </section>

      {/* --- NEW SECTION: IMPACT STORYTELLING --- */}
      {/* Passing the scroll container ref ensures sticky positioning and scroll-linked animations work */}
      <ImpactStory container={scrollContainerRef} />

      {/* Visual Section (Sim) */}
      <section className="px-6 py-20 relative z-10 bg-midnight-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white tracking-tight">
              The mechanics of flow.
            </h2>
            <p className="text-steel-400 mt-2">
              Compare unregulated chaos vs. Movu coordinated movement.
            </p>
          </div>
          <MotionDiv
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="relative"
          >
            {/* Canvas Sim */}
            <CrowdSim />

            {/* Decorative Elements */}
            <div className="absolute -z-10 -inset-1 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 blur-3xl opacity-20 rounded-full" />
          </MotionDiv>
        </div>
      </section>

      {/* Solution Features */}
      <section id="features" className="py-32 px-6 bg-midnight-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl font-bold text-white mb-6 tracking-tight">
              Order out of Chaos
            </h2>
            <p className="text-xl text-steel-400">
              Movu shifts demand using behavioural economics and real-time data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              delay={0.1}
              icon={Smartphone}
              title="Virtual Boarding Pass"
              desc="Book a specific slot on your bus. Wait at home or a coffee shop, not on the curb. Scan to board."
            />
            <FeatureCard
              delay={0.2}
              icon={TrendingUp}
              title="Demand Smoothing"
              desc="We analyze crowd patterns and nudge users to arrive 5 minutes earlier or later using dynamic pricing and rewards."
            />
            <FeatureCard
              delay={0.3}
              icon={Activity}
              title="Live City Ops"
              desc="City officials get a God's-eye view of transit flow, enabling instant reaction to surges and delays."
            />
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section
        id="impact"
        className="py-20 bg-midnight-950 border-t border-white/5"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "Wait Time Reduction", value: "45%" },
              { label: "Passenger Satisfaction", value: "4.8/5" },
              { label: "Crowd Density", value: "-30%" },
              { label: "City Partners", value: "12" },
            ].map((stat, i) => (
              <MotionDiv
                key={i}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative"
              >
                <div className="text-4xl md:text-5xl font-bold text-white mb-2 font-mono">
                  {stat.value}
                </div>
                <div className="text-xs font-bold text-cyan-500 uppercase tracking-widest">
                  {stat.label}
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-6 text-center relative overflow-hidden bg-midnight-950">
        {/* Faint Grid in CTA background */}
        <div className="absolute inset-0 bg-cyber-grid opacity-30 pointer-events-none" />

        {/* Background Mobility Waves */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 overflow-hidden">
          <MobilityWaves className="w-[150%] max-w-none text-cyan-400 translate-y-[20%]" />
        </div>

        <div className="max-w-3xl mx-auto relative z-10">
          <h2 className="text-4xl font-bold text-white mb-8 tracking-tight">
            Ready to transform urban mobility?
          </h2>
          <Button
            size="lg"
            className="w-full sm:w-auto px-12 shadow-glow-cyan"
            onClick={() => onNavigate({ section: "auth", mode: "signup" })}
          >
            Get Your Boarding Pass
          </Button>
          <p className="mt-6 text-xs text-steel-500">
            Open source civic technology. Built for the future.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5 bg-midnight-950 text-center text-steel-600 text-xs">
        <p>&copy; {new Date().getFullYear()} Movu Technologies.</p>
      </footer>
    </div>
  );
};
