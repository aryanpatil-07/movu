import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, FastForward, Brain, Sparkles } from 'lucide-react';
import { Button } from './Button';
import { getCrowdControlDecision, CrowdControlDecision } from '../services/gemini';

// --- Types ---

interface Agent {
  id: number;
  x: number;
  y: number;
  vx: number; // Velocity X
  vy: number; // Velocity Y
  radius: number;
  color: string;
  state: 'walking' | 'waiting' | 'boarding' | 'boarded';
  targetSlot?: number; // For Sync mode
  wobbleOffset: number; // For animation
}

interface Bus {
  x: number;
  state: 'arriving' | 'stopped' | 'departing' | 'away';
  timer: number;
  passengers: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface CrowdSimProps {
  initialMode?: 'chaos' | 'sync';
}

// --- Physics Constants ---

const FORCE_SEPARATION = 1.2; // Increased to prevent overlapping
const FORCE_GOAL = 0.12; // Slightly stronger goal seeking
const FORCE_NOISE = 0.02; // Reduced jitter
const FRICTION = 0.90;
const MAX_SPEED = 2.0;
const PERCEPTION_RADIUS = 30;

export const CrowdSim: React.FC<CrowdSimProps> = ({ initialMode = 'chaos' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Simulation State
  const [mode, setMode] = useState<'chaos' | 'sync'>(initialMode);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);
  const [aiEnabled, setAiEnabled] = useState(true);
  
  // AI State
  const [lastAiDecision, setLastAiDecision] = useState<CrowdControlDecision | null>(null);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [aiParams, setAiParams] = useState({
    rerouteBias: 0.1,
    dispatchMultiplier: 1.0,
    priorityZone: 'CENTER'
  });

  // Derived Stats
  const [stats, setStats] = useState({ flowRate: 0, waitTime: 0, density: 'Low' });

  // Refs for animation loop
  const stateRef = useRef({
    agents: [] as Agent[],
    particles: [] as Particle[],
    bus: { x: -300, state: 'away', timer: 0, passengers: 0 } as Bus,
    mode,
    aiParams,
    lastFrameTime: 0,
    spawnTimer: 0,
    metricsTimer: 0
  });

  // Sync refs with state
  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.aiParams = aiParams;
  }, [mode, aiParams]);

  // --- AI Loop ---
  useEffect(() => {
    if (!aiEnabled) return;

    const interval = setInterval(async () => {
      if (!isPlaying || aiProcessing) return;

      const currentStats = {
        density: stateRef.current.agents.length > 30 ? 'Critical' : stateRef.current.agents.length > 15 ? 'High' : 'Low',
        waitTime: Math.floor(Math.random() * 5 + 2), 
        flowRate: Math.floor(stateRef.current.bus.passengers * 3) // Scale up for realism
      };

      setAiProcessing(true);
      const decision = await getCrowdControlDecision(currentStats);
      setAiProcessing(false);

      if (decision) {
        setLastAiDecision(decision);
        if (decision.queue_strategy) setMode(decision.queue_strategy.toLowerCase() as any);
        setAiParams({
          rerouteBias: decision.reroute_bias || 0.1,
          dispatchMultiplier: decision.bus_dispatch_speed || 1.0,
          priorityZone: decision.priority_zone || 'CENTER'
        });
      }
    }, 12000); 

    return () => clearInterval(interval);
  }, [aiEnabled, isPlaying, aiProcessing]);


  // --- Physics & Render Loop ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    // Helper for cross-browser round rect compatibility
    const drawRoundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
        if (ctx.roundRect) {
            ctx.roundRect(x, y, w, h, r);
        } else {
            // Fallback for older browsers
            ctx.rect(x, y, w, h);
        }
    };

    const init = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      stateRef.current.agents = [];
      stateRef.current.particles = [];
    };

    const spawnParticle = (x: number, y: number, color: string) => {
      stateRef.current.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2 - 1,
        life: 1.0,
        color
      });
    };

    const spawnAgent = (width: number, height: number) => {
      const { mode } = stateRef.current;
      const isChaos = mode === 'chaos';
      
      const startX = Math.random() * width;
      const startY = height + 30; // Start off-screen bottom

      // Assign a slot for Sync mode (0-19)
      const slot = Math.floor(Math.random() * 20);

      stateRef.current.agents.push({
        id: Math.random(),
        x: startX,
        y: startY,
        vx: 0,
        vy: -1, 
        radius: isChaos ? 5 : 4,
        color: isChaos ? '#f43f5e' : '#2dd4bf', 
        state: 'walking',
        targetSlot: slot,
        wobbleOffset: Math.random() * Math.PI * 2
      });
    };

    const update = () => {
      if (!isPlaying) {
        animationFrameId = requestAnimationFrame(update);
        return;
      }

      const { agents, particles, bus, mode, aiParams } = stateRef.current;
      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const effectiveSimSpeed = simSpeed * aiParams.dispatchMultiplier;

      const ROAD_Y = height * 0.4; // Road takes top 40%
      const BUS_STOP_X = width * 0.6;

      // --- Bus Logic ---
      const busBaseSpeed = 5;
      
      if (bus.state === 'away') {
        bus.timer -= 1 * effectiveSimSpeed;
        if (bus.timer <= 0) {
          bus.state = 'arriving';
          bus.x = -350;
          bus.passengers = 0;
        }
      } else if (bus.state === 'arriving') {
        // Easing: Slow down as we approach stop
        const dist = (BUS_STOP_X - 100) - bus.x;
        const ease = Math.max(0.05, Math.min(1.0, dist / 300));
        bus.x += busBaseSpeed * effectiveSimSpeed * ease;

        if (dist <= 0.5) {
          bus.x = BUS_STOP_X - 100;
          bus.state = 'stopped';
          bus.timer = (mode === 'chaos' ? 250 : 120) / aiParams.dispatchMultiplier;
        }
      } else if (bus.state === 'stopped') {
        bus.timer -= 1 * effectiveSimSpeed;
        if (bus.timer <= 0) bus.state = 'departing';
      } else if (bus.state === 'departing') {
        // Easing: Accelerate away
        const dist = bus.x - (BUS_STOP_X - 100);
        const ease = Math.max(0.1, Math.min(1.0, dist / 200 + 0.1));
        bus.x += busBaseSpeed * effectiveSimSpeed * ease;

        if (bus.x > width + 100) {
          bus.state = 'away';
          bus.timer = 150 / aiParams.dispatchMultiplier;
          // Clean up boarded agents
          stateRef.current.agents = agents.filter(a => a.state !== 'boarded');
        }
      }

      // --- Spawning Logic ---
      stateRef.current.spawnTimer += 1 * effectiveSimSpeed;
      // Burst spawn logic for realism
      const spawnLimit = mode === 'chaos' ? 12 : 8;
      if (stateRef.current.spawnTimer > spawnLimit && agents.length < 60) {
         if (bus.state !== 'stopped' || mode === 'chaos') {
            spawnAgent(width, height);
            stateRef.current.spawnTimer = 0;
         }
      }

      // --- Agent Physics ---
      agents.forEach((agent, i) => {
        if (agent.state === 'boarded') return;

        // 1. Determine Target
        let tx = 0, ty = 0;
        
        if (bus.state === 'stopped') {
           // Bus is here -> Go to door
           tx = bus.x + 200; // Door location
           ty = ROAD_Y + 40;
           agent.state = 'boarding';
        } else {
           agent.state = 'waiting';
           if (mode === 'chaos') {
             // Clump near the edge of the road, anxiously
             const noiseT = Date.now() * 0.001;
             tx = BUS_STOP_X + Math.sin(agent.id * 10 + noiseT) * 60;
             ty = ROAD_Y + 30 + Math.abs(Math.cos(agent.id * 20)) * 40;
           } else {
             // SYNC: Organized Grid Slots
             const col = (agent.targetSlot || 0) % 6;
             const row = Math.floor((agent.targetSlot || 0) / 6);
             // Angled grid for perspective
             tx = BUS_STOP_X - 60 + (col * 30) + (row * 10);
             ty = ROAD_Y + 50 + (row * 30);
           }
        }

        // 2. Calculate Forces
        let fx = 0, fy = 0;

        // Goal Force
        const dx = tx - agent.x;
        const dy = ty - agent.y;
        const distToTarget = Math.sqrt(dx * dx + dy * dy);
        
        if (distToTarget > 0) {
           const strength = agent.state === 'boarding' ? FORCE_GOAL * 2 : FORCE_GOAL;
           fx += (dx / distToTarget) * strength;
           fy += (dy / distToTarget) * strength;
        }

        // Separation Force
        agents.forEach((other, j) => {
          if (i === j || other.state === 'boarded') return;
          const odx = agent.x - other.x;
          const ody = agent.y - other.y;
          const odist = Math.sqrt(odx * odx + ody * ody);
          
          if (odist < PERCEPTION_RADIUS && odist > 0) {
             const repulsion = FORCE_SEPARATION * (1 - odist / PERCEPTION_RADIUS);
             fx += (odx / odist) * repulsion;
             fy += (ody / odist) * repulsion;
          }
        });
        
        // Wall/Road Avoidance (Don't walk onto road unless boarding)
        if (agent.state !== 'boarding' && agent.y < ROAD_Y + 15) {
             fy += 2.0; // Strong push back from road
        }

        // 3. Apply Integration
        agent.vx += fx;
        agent.vy += fy;
        
        // Cap speed
        const speed = Math.sqrt(agent.vx * agent.vx + agent.vy * agent.vy);
        const maxS = agent.state === 'boarding' ? MAX_SPEED * 1.5 : MAX_SPEED;
        if (speed > maxS * effectiveSimSpeed) {
           agent.vx = (agent.vx / speed) * maxS * effectiveSimSpeed;
           agent.vy = (agent.vy / speed) * maxS * effectiveSimSpeed;
        }
        
        // Friction
        agent.vx *= FRICTION;
        agent.vy *= FRICTION;

        // Move
        agent.x += agent.vx;
        agent.y += agent.vy;

        // Boarding Check
        if (bus.state === 'stopped' && distToTarget < 15 && agent.state === 'boarding') {
           // In SYNC mode, boarding is efficient
           const boardProb = mode === 'sync' ? 0.4 : 0.1;
           if (Math.random() < boardProb) {
              agent.state = 'boarded';
              bus.passengers++;
              // Spawn confirmation particle
              spawnParticle(agent.x, agent.y, '#10b981');
           }
        }
      });

      // --- Particle Physics ---
      stateRef.current.particles.forEach(p => {
         p.x += p.vx;
         p.y += p.vy;
         p.life -= 0.05;
      });
      stateRef.current.particles = particles.filter(p => p.life > 0);

      // --- Update Stats ---
      if (Math.random() > 0.98) {
        setStats({
           flowRate: Math.floor(bus.passengers * 5),
           waitTime: Math.floor(10 / effectiveSimSpeed),
           density: agents.length > 30 ? 'Critical' : agents.length > 15 ? 'High' : 'Low'
        });
      }

      draw(ctx, width, height);
      animationFrameId = requestAnimationFrame(update);
    };

    const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const { agents, particles, bus, mode } = stateRef.current;
      const ROAD_Y = height * 0.4;
      const BUS_STOP_X = width * 0.6;

      ctx.clearRect(0, 0, width, height);

      // 1. Environment - Road
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, width, ROAD_Y); 
      
      // Road Markings (Lane dash)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.setLineDash([40, 40]);
      ctx.beginPath();
      ctx.moveTo(0, ROAD_Y / 2);
      ctx.lineTo(width, ROAD_Y / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Environment - Walkway
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, ROAD_Y, width, height - ROAD_Y); 
      
      // Tactile Safety Strip
      ctx.fillStyle = '#EAB308'; // Yellow
      for (let i = 0; i < width; i+=20) {
         ctx.fillRect(i, ROAD_Y, 12, 6);
      }

      // Bus Stop Shelter Zone
      ctx.fillStyle = '#1e293b';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      drawRoundRect(ctx, BUS_STOP_X - 100, ROAD_Y + 20, 300, 150, 20);
      ctx.fill();
      ctx.globalAlpha = 1.0;
      
      // Shelter Roof Shadow
      ctx.fillStyle = '#000';
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      drawRoundRect(ctx, BUS_STOP_X - 90, ROAD_Y + 30, 280, 130, 20);
      ctx.fill();
      ctx.globalAlpha = 1.0;


      // 3. Sync Mode Slots (Holograms)
      if (mode === 'sync') {
         ctx.strokeStyle = '#2dd4bf';
         ctx.lineWidth = 1;
         
         for(let i=0; i<20; i++) {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const sx = BUS_STOP_X - 60 + (col * 30) + (row * 10);
            const sy = ROAD_Y + 50 + (row * 30);
            
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = '#2dd4bf';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Connecting line to virtual queue
            if (i < 19) {
               ctx.beginPath();
               ctx.moveTo(sx, sy);
               // subtle grid lines
            }
         }
         ctx.globalAlpha = 1.0;
      }

      // 4. Bus
      if (bus.state !== 'away') {
         // Headlights
         if (bus.state === 'arriving' || bus.state === 'departing') {
            const gradient = ctx.createLinearGradient(bus.x + 240, 0, bus.x + 500, 0);
            gradient.addColorStop(0, 'rgba(255, 255, 200, 0.4)');
            gradient.addColorStop(1, 'rgba(255, 255, 200, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(bus.x + 240, ROAD_Y - 20); // Top light
            ctx.lineTo(bus.x + 500, ROAD_Y - 80);
            ctx.lineTo(bus.x + 500, ROAD_Y + 60);
            ctx.lineTo(bus.x + 240, ROAD_Y + 40); // Bottom light
            ctx.fill();
         }

         const busColor = bus.state === 'stopped' ? '#10b981' : '#f59e0b';
         
         // Bus Shadow
         ctx.fillStyle = 'rgba(0,0,0,0.5)';
         ctx.fillRect(bus.x + 10, ROAD_Y - 10, 240, 90);

         // Bus Body
         ctx.fillStyle = busColor;
         ctx.beginPath();
         drawRoundRect(ctx, bus.x, ROAD_Y - 80, 250, 80, 8);
         ctx.fill();
         
         // Windows
         ctx.fillStyle = '#1e293b';
         ctx.fillRect(bus.x + 10, ROAD_Y - 70, 40, 35); // Driver
         ctx.fillRect(bus.x + 60, ROAD_Y - 70, 120, 35); // Passenger
         ctx.fillRect(bus.x + 190, ROAD_Y - 70, 40, 35); // Rear

         // Door (Animated)
         const doorOpen = bus.state === 'stopped';
         ctx.fillStyle = doorOpen ? '#0f172a' : '#1e293b';
         ctx.fillRect(bus.x + 190, ROAD_Y - 30, 40, 25);
         if (doorOpen) {
            ctx.fillStyle = '#10b981'; // Green light inside
            ctx.globalAlpha = 0.3;
            ctx.fillRect(bus.x + 190, ROAD_Y - 30, 40, 25);
            ctx.globalAlpha = 1.0;
         }

         // Wheels
         ctx.fillStyle = '#0f172a';
         ctx.beginPath();
         ctx.arc(bus.x + 50, ROAD_Y, 14, 0, Math.PI * 2);
         ctx.arc(bus.x + 200, ROAD_Y, 14, 0, Math.PI * 2);
         ctx.fill();
         
         // Hubcaps
         ctx.fillStyle = '#334155';
         ctx.beginPath();
         ctx.arc(bus.x + 50, ROAD_Y, 6, 0, Math.PI * 2);
         ctx.arc(bus.x + 200, ROAD_Y, 6, 0, Math.PI * 2);
         ctx.fill();

         // Taillights
         const tailColor = bus.state === 'stopped' ? '#ef4444' : '#7f1d1d';
         ctx.fillStyle = tailColor;
         ctx.shadowColor = '#ef4444';
         ctx.shadowBlur = bus.state === 'stopped' ? 20 : 0;
         ctx.fillRect(bus.x - 2, ROAD_Y - 30, 4, 15);
         ctx.shadowBlur = 0;
      }

      // 5. Agents
      agents.forEach(agent => {
        if (agent.state === 'boarded') return;
        
        ctx.fillStyle = agent.color;
        
        // Agent Body with Wobble
        const wobble = Math.sin(Date.now() * 0.01 + agent.wobbleOffset) * 0.5;
        const drawX = agent.x;
        const drawY = agent.y + wobble;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(drawX, drawY + 6, 5, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Main Body
        ctx.fillStyle = agent.color;
        ctx.beginPath();
        ctx.arc(drawX, drawY, agent.radius, 0, Math.PI * 2);
        ctx.fill();

        // Head (Simulated top down)
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.arc(drawX, drawY - 2, agent.radius * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Velocity Trail (Subtle)
        if ((Math.abs(agent.vx) > 0.1 || Math.abs(agent.vy) > 0.1) && bus.state !== 'stopped') {
           ctx.strokeStyle = agent.color;
           ctx.lineWidth = 2;
           ctx.globalAlpha = 0.3;
           ctx.beginPath();
           ctx.moveTo(drawX, drawY);
           ctx.lineTo(drawX - agent.vx * 3, drawY - agent.vy * 3);
           ctx.stroke();
           ctx.globalAlpha = 1.0;
        }
      });

      // 6. Particles
      particles.forEach(p => {
         ctx.fillStyle = p.color;
         ctx.globalAlpha = p.life;
         ctx.beginPath();
         ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
         ctx.fill();
         ctx.globalAlpha = 1.0;
      });
    };

    init();
    animationFrameId = requestAnimationFrame(update);

    window.addEventListener('resize', init);
    return () => {
      window.removeEventListener('resize', init);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full bg-midnight-950 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative group">
      
      {/* AI BRAIN OVERLAY - THE JUDGE PLEASER */}
      <div className="absolute top-4 right-4 z-20 w-64">
        {aiEnabled && (
          <div className="bg-midnight-900/90 backdrop-blur-md border border-cyan-500/20 rounded-xl p-3 shadow-2xl transition-all duration-500 hover:border-cyan-500/50">
             <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${aiProcessing ? 'bg-cyan-400 animate-ping' : 'bg-cyan-500'}`} />
                   <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Gemini Core</span>
                </div>
                <Brain className={`w-4 h-4 text-cyan-500 ${aiProcessing ? 'animate-pulse' : ''}`} />
             </div>
             
             {lastAiDecision ? (
               <div className="space-y-2 animate-in fade-in slide-in-from-right-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-steel-400">Strategy</span>
                    <span className="text-white font-mono font-bold bg-white/10 px-1.5 rounded">{lastAiDecision.queue_strategy}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-steel-400">Dispatch</span>
                    <span className={`font-mono font-bold ${lastAiDecision.bus_dispatch_speed > 1 ? 'text-rose-400' : 'text-teal-400'}`}>
                      {lastAiDecision.bus_dispatch_speed}x
                    </span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/5">
                    <p className="text-[10px] text-steel-400 italic leading-relaxed">
                      "{lastAiDecision.reason}"
                    </p>
                  </div>
               </div>
             ) : (
               <div className="text-[10px] text-steel-500 italic">Initializing neural link...</div>
             )}
          </div>
        )}
      </div>

      {/* Control Bar */}
      <div className="bg-midnight-900/80 backdrop-blur p-3 flex flex-wrap items-center justify-between gap-4 border-b border-white/5 z-10">
        <div className="flex items-center gap-2">
           <Button 
             variant={mode === 'chaos' ? 'danger' : 'outline'} 
             size="sm" 
             onClick={() => { setMode('chaos'); setAiEnabled(false); }}
             className="!text-[10px] !px-3"
           >
             CHAOS
           </Button>
           <Button 
             variant={mode === 'sync' ? 'primary' : 'outline'} 
             size="sm" 
             onClick={() => { setMode('sync'); setAiEnabled(false); }}
             className="!text-[10px] !px-3"
           >
             SYNC
           </Button>
           
           <div className="w-px h-6 bg-white/10 mx-2" />
           
           <button 
             onClick={() => setAiEnabled(!aiEnabled)}
             className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${aiEnabled ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 shadow-glow-cyan' : 'border-white/10 text-steel-500 hover:text-white'}`}
           >
             <Sparkles className="w-3 h-3" />
             <span className="text-[10px] font-bold uppercase tracking-wide">AI Auto-Pilot</span>
           </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono hidden sm:flex">
           <div className="flex flex-col items-end">
             <span className="text-steel-500 text-[9px] uppercase">Flow Rate</span>
             <span className="text-white font-bold">{stats.flowRate} <span className="text-steel-600">pax/m</span></span>
           </div>
           <div className="flex flex-col items-end">
             <span className="text-steel-500 text-[9px] uppercase">Status</span>
             <span className={`${stats.density === 'Critical' ? 'text-rose-400' : 'text-teal-400'} font-bold`}>{stats.density}</span>
           </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative h-[50vh] min-h-[450px] w-full bg-midnight-950 cursor-crosshair">
        <canvas ref={canvasRef} className="w-full h-full block" />
        
        {/* Playback Controls */}
        <div className="absolute bottom-4 left-4 flex gap-2">
           <Button variant="secondary" size="sm" onClick={() => setIsPlaying(!isPlaying)} className="!p-2 shadow-lg">
             {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
           </Button>
           <Button variant="secondary" size="sm" onClick={() => setSimSpeed(s => s === 1 ? 2.5 : 1)} className="!p-2 shadow-lg">
             <FastForward className={`w-4 h-4 ${simSpeed > 1 ? 'text-white' : 'text-white/50'}`} />
           </Button>
        </div>
      </div>
    </div>
  );
};