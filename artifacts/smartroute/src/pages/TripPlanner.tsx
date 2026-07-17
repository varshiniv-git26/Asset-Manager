import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, MapPin, Sparkles, Navigation, List, Plus, X,
  Car, Bike, Clock, Route as RouteIcon, Leaf, DollarSign,
  ChevronRight, Users, Settings2, Zap,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAiTripPlan } from '@workspace/api-client-react';
import { cn } from '@/lib/utils';

const VEHICLE_OPTS = [
  { id: 'car',        label: 'Car',        icon: Car,  },
  { id: 'motorcycle', label: 'Moto',       icon: Car,  },
  { id: 'bicycle',    label: 'Bicycle',    icon: Bike, },
  { id: 'ev',         label: 'EV',         icon: Zap,  },
];

const PREF_OPTS = [
  { id: 'fastest', label: 'Fastest' },
  { id: 'scenic',  label: 'Scenic'  },
  { id: 'eco',     label: 'Eco'     },
  { id: 'no_tolls',label: 'No Tolls'},
];

export default function TripPlanner() {
  const [origin, setOrigin]       = useState('');
  const [destination, setDest]    = useState('');
  const [waypoints, setWaypoints] = useState<string[]>([]);
  const [newWp, setNewWp]         = useState('');
  const [vehicle, setVehicle]     = useState('car');
  const [pref, setPref]           = useState('scenic');
  const [passengers, setPassengers] = useState(1);
  const [date, setDate]           = useState('');

  const { mutate: generatePlan, isPending, data: plan, reset } = useAiTripPlan();

  const addWaypoint = () => {
    if (!newWp.trim()) return;
    setWaypoints(w => [...w, newWp.trim()]);
    setNewWp('');
  };
  const removeWaypoint = (i: number) => setWaypoints(w => w.filter((_, j) => j !== i));

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination) return;
    generatePlan({
      data: {
        origin, destination,
        preferences: { vehicleType: vehicle, routeType: pref, passengers, date },
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#0A0F1C] overflow-hidden">
      {/* Left panel */}
      <div className="w-full md:w-[430px] h-full flex flex-col border-r border-white/5 z-10 shadow-2xl overflow-y-auto scrollbar-none flex-shrink-0"
        style={{ background: 'rgba(7,14,28,0.97)' }}>
        <div className="p-6 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">AI Trip Planner</h1>
              <p className="text-xs text-white/45">Let intelligence craft your journey</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="flex-1 p-5 space-y-5">
          {/* Origin */}
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest">Route</label>
            <div className="space-y-1.5 relative">
              <div className="absolute left-[15px] top-[44px] w-px h-[28px] bg-white/15 z-0" />
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-primary z-10" />
                <Input value={origin} onChange={e => setOrigin(e.target.value)} placeholder="Starting point"
                  className="pl-9 h-11 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/30" />
              </div>

              {/* Waypoints */}
              <AnimatePresence>
                {waypoints.map((wp, i) => (
                  <motion.div key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-amber-400 z-10" />
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 pl-9 pr-2 h-10 bg-white/5 border border-white/8 rounded-xl flex items-center text-sm text-white/70">{wp}</div>
                      <button type="button" onClick={() => removeWaypoint(i)} className="p-1.5 text-white/30 hover:text-red-400 transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-500 z-10" />
                <Input value={destination} onChange={e => setDest(e.target.value)} placeholder="Destination"
                  className="pl-9 h-11 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/30" />
              </div>
            </div>

            {/* Add waypoint */}
            <div className="flex gap-1.5 mt-2">
              <Input value={newWp} onChange={e => setNewWp(e.target.value)} placeholder="Add a stop…"
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addWaypoint())}
                className="h-9 bg-white/4 border-white/8 text-white text-xs rounded-xl focus-visible:ring-primary placeholder:text-white/25" />
              <Button type="button" size="icon" onClick={addWaypoint} disabled={!newWp.trim()}
                className="h-9 w-9 rounded-xl bg-white/8 hover:bg-white/15 text-white/60 border border-white/10 flex-shrink-0">
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Vehicle */}
          <div>
            <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-2 block">Vehicle</label>
            <div className="flex gap-1 p-1 rounded-xl bg-white/4 border border-white/8">
              {VEHICLE_OPTS.map(v => (
                <button key={v.id} type="button" onClick={() => setVehicle(v.id)}
                  className={cn('flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg text-[11px] font-semibold transition-all',
                    vehicle === v.id ? 'bg-primary/25 text-primary border border-primary/30' : 'text-white/40 hover:text-white/70')}>
                  <v.icon className="w-3.5 h-3.5" />{v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preferences */}
          <div>
            <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-2 block">Route Preference</label>
            <div className="flex gap-1.5 flex-wrap">
              {PREF_OPTS.map(p => (
                <button key={p.id} type="button" onClick={() => setPref(p.id)}
                  className={cn('px-3 h-8 rounded-lg text-[11px] font-semibold transition-all',
                    pref === p.id ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-white/4 text-white/40 border border-white/8 hover:text-white/70')}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Passengers + Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-2 block flex items-center gap-1">
                <Users className="w-3 h-3" /> Passengers
              </label>
              <div className="flex items-center gap-2 h-10 bg-white/4 border border-white/8 rounded-xl px-3">
                <button type="button" onClick={() => setPassengers(p => Math.max(1,p-1))} className="text-white/40 hover:text-white text-lg font-bold leading-none">−</button>
                <span className="flex-1 text-center text-sm font-bold text-white">{passengers}</span>
                <button type="button" onClick={() => setPassengers(p => Math.min(8,p+1))} className="text-white/40 hover:text-white text-lg font-bold leading-none">+</button>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-2 block">Departure Date</label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="h-10 bg-white/4 border-white/8 text-white/70 text-xs rounded-xl focus-visible:ring-primary" />
            </div>
          </div>

          <Button type="submit" disabled={isPending || !origin || !destination}
            className="w-full h-12 text-sm font-bold rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
            {isPending
              ? <><Sparkles className="w-4 h-4 mr-2 animate-pulse" />Generating Itinerary…</>
              : <><Sparkles className="w-4 h-4 mr-2" />Generate Itinerary</>}
          </Button>

          {plan && (
            <button type="button" onClick={() => reset()} className="w-full text-xs text-white/30 hover:text-white/60 transition-colors py-1">
              Clear & start over
            </button>
          )}
        </form>
      </div>

      {/* Right panel */}
      <div className="flex-1 h-full relative overflow-y-auto scrollbar-none">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C]/70 via-[#0A0F1C]/80 to-[#0A0F1C]/95" />

        <div className="relative z-10 p-6">
          <AnimatePresence mode="wait">
            {plan ? (
              <motion.div key="plan" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-3xl mx-auto space-y-5">
                {/* Summary card */}
                <div className="glass-panel rounded-2xl p-6 border border-white/10">
                  <h2 className="text-2xl font-black text-white mb-2">{plan.title}</h2>
                  <p className="text-white/65 text-sm leading-relaxed mb-5">{plan.summary}</p>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { icon: Clock,     label: 'Duration',  value: plan.estimated_duration },
                      { icon: RouteIcon, label: 'Distance',  value: plan.estimated_distance },
                      { icon: DollarSign,label: 'Est. Cost', value: '$' + (Math.round(parseFloat(plan.estimated_distance ?? '0') * 0.18) || '~45') },
                      { icon: Leaf,      label: 'CO₂',       value: Math.round(parseFloat(plan.estimated_distance ?? '0') * 0.21) + ' kg' },
                    ].map(s => (
                      <div key={s.label} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/6 border border-white/8">
                        <s.icon className="w-4 h-4 text-primary/70" />
                        <div>
                          <p className="text-white/40 text-[10px] uppercase tracking-wide">{s.label}</p>
                          <p className="text-white font-bold text-sm">{s.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stops timeline */}
                <div>
                  <h3 className="text-sm font-semibold text-white/40 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <List className="w-4 h-4" />Recommended Stops
                  </h3>
                  <div className="relative space-y-3">
                    <div className="absolute left-5 top-5 bottom-5 w-px bg-white/10 z-0" />
                    {plan.stops.map((stop: any, i: number) => (
                      <motion.div key={i}
                        initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                        className="glass-panel rounded-2xl p-5 flex gap-4 hover:bg-white/8 transition-colors relative z-10">
                        <div className="w-10 h-10 shrink-0 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center text-primary font-black text-sm">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-base font-bold text-white leading-snug">{stop.name}</h4>
                            <ChevronRight className="w-4 h-4 text-white/20 flex-shrink-0 mt-0.5" />
                          </div>
                          <p className="text-primary/80 text-xs font-semibold mt-0.5 uppercase tracking-wide">{stop.type}</p>
                          <p className="text-white/55 text-sm mt-2 leading-relaxed">{stop.notes}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="w-full h-full min-h-[400px] flex flex-col items-center justify-center text-center px-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center mb-5">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Your journey awaits</h2>
                <p className="text-white/45 text-sm max-w-sm leading-relaxed">
                  Enter your origin and destination, add optional stops, and let our AI craft a personalised, optimised itinerary with estimated costs and CO₂ impact.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-2">
                  {['San Francisco → Los Angeles', 'New York → Boston', 'Miami → Orlando'].map(route => (
                    <button key={route} onClick={() => {
                      const [o, d] = route.split(' → ');
                      setOrigin(o); setDest(d);
                    }}
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-white/45 hover:text-white/80 hover:bg-white/8 text-xs font-medium transition-all">
                      {route}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
