import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"

// Declare Deno for TypeScript environments that don't include Deno types
declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { mode, intensity } = await req.json() // mode: 'tick' | 'reset', intensity: number

    console.log(`[MOVU-BRAIN] 🧠 Pulse received. Mode: ${mode}, Intensity: ${intensity}`);

    if (mode === 'reset') {
      // Reset logic would go here
      return new Response(JSON.stringify({ message: 'Simulation Reset' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // --- 1. Fleet Simulation (Move Buses & Chaos) ---
    const { data: buses } = await supabase.from('buses').select('*');
    
    const updates = buses?.map(bus => {
      let newEta = bus.eta_minutes - 1;
      let newStatus = bus.status;
      let newLoad = bus.current_load;

      // 10% Chance of Chaos (Delay)
      if (Math.random() > 0.90) {
        newStatus = 'Delayed';
        newEta += Math.floor(Math.random() * 5) + 2; // Add 2-7 mins
        console.log(`[CHAOS] ⚠️ Bus ${bus.id} hit traffic! Delay added.`);
      } else if (newStatus === 'Delayed' && Math.random() > 0.5) {
        newStatus = 'On Time'; // Recover
      }

      // Arrival Logic
      if (newEta <= 0) {
        newStatus = 'Arriving';
        newEta = 0;
        // Offload passengers
        newLoad = Math.max(0, newLoad - Math.floor(Math.random() * 20));
      }

      // Reset loop (Mock Route)
      if (newEta === 0 && bus.status === 'Arriving' && Math.random() > 0.7) {
         newEta = 15; // Reset to start of loop
         newStatus = 'On Time';
         console.log(`[FLEET] 🔄 Bus ${bus.id} starting new loop.`);
      }

      return {
        id: bus.id,
        eta_minutes: newEta,
        status: newStatus,
        current_load: newLoad,
        updated_at: new Date().toISOString()
      }
    }) || [];

    if (updates.length > 0) {
      await supabase.from('buses').upsert(updates);
    }

    // --- 2. Dynamic Slot Allocation (Yield Management) ---
    // Business Logic: If bus is close (ETA < 10) and Stop is Dense, Open Incentive Slots
    
    const { data: stops } = await supabase.from('bus_stops').select('*');
    
    // Simple simulation: Pick a random stop that is a 'hotspot'
    const hotspot = stops?.find(s => s.is_hotspot);

    if (hotspot) {
      // Find buses heading here
      const inboundBus = updates.find(b => b.eta_minutes > 0 && b.eta_minutes < 10);
      
      if (inboundBus) {
        // PREDICTION: High demand expected
        const utilization = inboundBus.current_load / 60; // assume 60 capacity
        let incentive = null;

        if (utilization > 0.8) {
           // Bus full: Offer incentive to wait for NEXT bus (not implemented in mock, but logic stands)
           // Or Premium slot to guarantee board
           incentive = 'Priority Boarding (+100 pts)';
        } else if (utilization < 0.3) {
           // Bus empty: Offer incentive to board NOW
           incentive = 'Flash Deal: Free Coffee';
        } else {
           incentive = '50 pts';
        }

        // Create virtual slots
        const { error: slotError } = await supabase.from('slots').insert({
          bus_id: inboundBus.id,
          stop_id: hotspot.id,
          time_window_start: new Date(Date.now() + inboundBus.eta_minutes * 60000).toISOString(),
          time_window_end: new Date(Date.now() + (inboundBus.eta_minutes + 5) * 60000).toISOString(),
          max_users: 5, // Open 5 dynamic slots
          incentive_applied: incentive,
          status: 'open'
        });
        
        if (!slotError) {
          console.log(`[YIELD] 🎟️ Opened 5 slots for Bus ${inboundBus.id} with incentive: ${incentive}`);
        }
      }
    }

    // --- 3. Crowd Density Prediction (Updates Stops) ---
    // Simulate people arriving at stops
    const stopUpdates = stops?.map(stop => {
       const change = Math.floor(Math.random() * 5) - 2; // -2 to +2 pax
       // Hotspots grow faster
       const growthFactor = stop.is_hotspot ? 2 : 1;
       
       // Calculate new density label
       let currentPax = 50; // default base
       // In a real app we'd read waiting_pax column, assuming mock logic here:
       const density = Math.random() > 0.7 ? 'High' : 'Medium'; 

       return {
         id: stop.id,
         current_density: density
       }
    }) || [];

    if (stopUpdates.length > 0) {
      await supabase.from('bus_stops').upsert(stopUpdates);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        logs: [
          `${updates.length} buses updated`,
          `${stopUpdates.length} stops monitored`,
          `Yield management algorithms active`
        ] 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error(error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})