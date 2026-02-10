import { SimulationMetric, SimulationState } from "../types";
import { supabase, isSupabaseConfigured } from "./supabase";

export const generateNextMetric = (prevMetric: SimulationMetric | null, activeTickets: number): SimulationMetric => {
  const now = new Date();
  const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // Base chaos logic
  let baseChaos = 65;
  if (prevMetric) {
    // fluctuate slightly
    baseChaos = prevMetric.chaosIndex + (Math.random() * 10 - 5);
  }

  // Effect: More active tickets (appointments) = LESS chaos
  const chaosReduction = Math.min(activeTickets * 2, 50); 
  const chaos = Math.max(10, Math.min(95, baseChaos - chaosReduction));

  return {
    time: timeString,
    chaosIndex: Math.floor(chaos),
    throughput: Math.floor(120 + (100 - chaos)), 
    satisfaction: Math.floor(100 - (chaos * 0.8)),
  };
};

export const getProjectedCrowd = (state: SimulationState) => {
  const baseLoad = state.isRushHour ? 80 : 40;
  const weatherMultiplier = state.weather === 'rain' ? 1.2 : state.weather === 'storm' ? 1.5 : 1.0;
  const delayMultiplier = state.busDelay ? 1.4 : 1.0;
  
  const data = [];
  const now = new Date();
  
  for (let i = 0; i < 15; i++) {
    const time = new Date(now.getTime() + i * 5 * 60000); 
    
    let rawLoad = baseLoad + Math.sin(i * 0.5) * 20; 
    let actualLoad = rawLoad * weatherMultiplier * delayMultiplier;
    
    let optimizedLoad = actualLoad;
    if (state.movuEnabled) {
      if (actualLoad > 60) {
        optimizedLoad = 60 + (actualLoad - 60) * 0.3;
      }
    }

    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      legacy: Math.floor(actualLoad),
      optimized: Math.floor(optimizedLoad),
      capacity: 100 
    });
  }
  return data;
};

// --- Trigger Backend Logic ---

export const triggerSimulationTick = async (intensity: number = 1) => {
  // If Supabase is not initialized (offline demo), just log
  if (!isSupabaseConfigured) {
    console.log('[Mock Sim] Skipping Edge Function call (Supabase not configured)');
    return { success: true, logs: ['Simulation running in local mock mode'] };
  }

  try {
    const { data, error } = await supabase.functions.invoke('movu-brain', {
      body: { mode: 'tick', intensity }
    });

    if (error) throw error;
    console.log('[Edge Function] Tick Success:', data);
    return data;
  } catch (err) {
    console.warn('[Edge Function] Simulation trigger failed:', err);
    // Fallback to purely local state if cloud function fails (resilience)
    return null;
  }
};