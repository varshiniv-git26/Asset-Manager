import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History, Clock, Navigation, Leaf, DollarSign, Car, Zap,
  ChevronDown, ChevronUp, Search, X, Calendar, Filter,
  TrendingUp, MapPin, Star, BarChart2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/* ─── Data model ─────────────────────────────────────────── */
interface Trip {
  id: string;
  date: string;          // human-readable date label
  ts: number;            // unix ms for sorting
  startTime: string;     // e.g. "08:14 AM"
  endTime: string;       // e.g. "08:47 AM"
  origin: string;
  destination: string;
  distKm: number;
  durationMin: number;
  vehicle: 'car' | 'ev' | 'hybrid' | 'bike' | 'walk';
  fuelL: number | null;  // null for EV/bike/walk
  costUSD: number;
  co2Kg: number;
  ecoScore: number;      // 0–100
  avgSpeedKph: number;
  stops: number;         // traffic stops / red lights
  weather: string;
}

const now = Date.now();
const day  = 86_400_000;

const HISTORY: Trip[] = [
  {
    id: 't1', date: 'Today', ts: now - 2 * 3_600_000,
    startTime: '07:02 AM', endTime: '07:34 AM',
    origin: 'Home — 412 Maple Dr', destination: 'Downtown HQ Tower',
    distKm: 19.8, durationMin: 32, vehicle: 'ev',
    fuelL: null, costUSD: 0.84, co2Kg: 1.05, ecoScore: 94,
    avgSpeedKph: 37, stops: 14, weather: '☁️ Cloudy',
  },
  {
    id: 't2', date: 'Today', ts: now - 5 * 3_600_000,
    startTime: '12:18 PM', endTime: '12:29 PM',
    origin: 'Downtown HQ Tower', destination: 'The Embarcadero Grill',
    distKm: 4.2, durationMin: 11, vehicle: 'ev',
    fuelL: null, costUSD: 0.18, co2Kg: 0.22, ecoScore: 97,
    avgSpeedKph: 23, stops: 7, weather: '☁️ Cloudy',
  },
  {
    id: 't3', date: 'Yesterday', ts: now - day - 1 * 3_600_000,
    startTime: '08:05 AM', endTime: '08:41 AM',
    origin: 'Home — 412 Maple Dr', destination: 'Downtown HQ Tower',
    distKm: 21.1, durationMin: 36, vehicle: 'car',
    fuelL: 1.9, costUSD: 7.39, co2Kg: 4.39, ecoScore: 71,
    avgSpeedKph: 35, stops: 22, weather: '🌧️ Rain',
  },
  {
    id: 't4', date: 'Yesterday', ts: now - day - 6 * 3_600_000,
    startTime: '06:45 PM', endTime: '07:28 PM',
    origin: 'Downtown HQ Tower', destination: 'SFO Terminal 2',
    distKm: 38.7, durationMin: 43, vehicle: 'car',
    fuelL: 3.5, costUSD: 13.61, co2Kg: 8.09, ecoScore: 66,
    avgSpeedKph: 54, stops: 18, weather: '🌧️ Rain',
  },
  {
    id: 't5', date: 'Mon, Jul 14', ts: now - 3 * day,
    startTime: '08:11 AM', endTime: '08:39 AM',
    origin: 'Home — 412 Maple Dr', destination: 'Downtown HQ Tower',
    distKm: 19.8, durationMin: 28, vehicle: 'hybrid',
    fuelL: 0.9, costUSD: 3.50, co2Kg: 2.08, ecoScore: 87,
    avgSpeedKph: 42, stops: 12, weather: '☀️ Sunny',
  },
  {
    id: 't6', date: 'Mon, Jul 14', ts: now - 3 * day - 4 * 3_600_000,
    startTime: '01:30 PM', endTime: '02:52 PM',
    origin: 'Downtown HQ Tower', destination: 'Twin Peaks Viewpoint',
    distKm: 28.4, durationMin: 82, vehicle: 'hybrid',
    fuelL: 1.5, costUSD: 5.83, co2Kg: 3.47, ecoScore: 78,
    avgSpeedKph: 21, stops: 31, weather: '☀️ Sunny',
  },
  {
    id: 't7', date: 'Sun, Jul 13', ts: now - 4 * day,
    startTime: '09:00 AM', endTime: '03:30 PM',
    origin: 'Home — 412 Maple Dr', destination: 'Lake Tahoe, CA',
    distKm: 295, durationMin: 195, vehicle: 'car',
    fuelL: 26.3, costUSD: 102.30, co2Kg: 60.75, ecoScore: 48,
    avgSpeedKph: 91, stops: 6, weather: '🌤️ Partly Cloudy',
  },
  {
    id: 't8', date: 'Sat, Jul 12', ts: now - 5 * day,
    startTime: '10:14 AM', endTime: '10:28 AM',
    origin: 'Home — 412 Maple Dr', destination: 'Bay Leaf Market',
    distKm: 3.6, durationMin: 14, vehicle: 'bike',
    fuelL: null, costUSD: 0, co2Kg: 0, ecoScore: 100,
    avgSpeedKph: 15, stops: 5, weather: '☀️ Sunny',
  },
  {
    id: 't9', date: 'Fri, Jul 11', ts: now - 6 * day,
    startTime: '07:58 AM', endTime: '08:26 AM',
    origin: 'Home — 412 Maple Dr', destination: 'Downtown HQ Tower',
    distKm: 19.8, durationMin: 28, vehicle: 'ev',
    fuelL: null, costUSD: 0.83, co2Kg: 1.05, ecoScore: 95,
    avgSpeedKph: 42, stops: 11, weather: '☀️ Sunny',
  },
  {
    id: 't10', date: 'Thu, Jul 10', ts: now - 7 * day,
    startTime: '05:30 PM', endTime: '06:15 PM',
    origin: 'Downtown HQ Tower', destination: 'Golden Gate Park',
    distKm: 11.2, durationMin: 45, vehicle: 'car',
    fuelL: 1.0, costUSD: 3.89, co2Kg: 2.31, ecoScore: 74,
    avgSpeedKph: 15, stops: 28, weather: '🌫️ Foggy',
  },
];

/* ─── Helpers ─────────────────────────────────────────────── */
const VEHICLE_ICONS: Record<Trip['vehicle'], string> = {
  car: '🚗', ev: '⚡', hybrid: '🔋', bike: '🚲', walk: '🚶',
};
const VEHICLE_COLORS: Record<Trip['vehicle'], string> = {
  car: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  ev:  'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  hybrid: 'text-teal-400 bg-teal-400/10 border-teal-400/20',
  bike: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  walk: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
};

function scoreColor(s: number) {
  if (s >= 90) return 'text-emerald-400';
  if (s >= 75) return 'text-primary';
  if (s >= 60) return 'text-amber-400';
  return 'text-red-400';
}
function scoreBg(s: number) {
  if (s >= 90) return 'bg-emerald-500';
  if (s >= 75) return 'bg-primary';
  if (s >= 60) return 'bg-amber-500';
  return 'bg-red-500';
}
function fmtDur(min: number) {
  return min >= 60 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${min} min`;
}

type VehicleFilter = Trip['vehicle'] | 'all';
type SortKey = 'date' | 'distance' | 'score' | 'cost';

/* ─── Component ───────────────────────────────────────────── */
export default function TripHistory() {
  const [query, setQuery]         = useState('');
  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>('all');
  const [sort, setSort]           = useState<SortKey>('date');
  const [expanded, setExpanded]   = useState<string | null>(null);

  const toggle = useCallback((id: string) => setExpanded(e => e === id ? null : id), []);

  /* Derived list */
  const filtered = HISTORY
    .filter(t => {
      if (vehicleFilter !== 'all' && t.vehicle !== vehicleFilter) return false;
      const q = query.toLowerCase();
      return !q || t.origin.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q) || t.date.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sort === 'date')     return b.ts - a.ts;
      if (sort === 'distance') return b.distKm - a.distKm;
      if (sort === 'score')    return b.ecoScore - a.ecoScore;
      if (sort === 'cost')     return b.costUSD - a.costUSD;
      return 0;
    });

  /* Summary stats */
  const totalKm   = HISTORY.reduce((s, t) => s + t.distKm, 0).toFixed(0);
  const totalCost = HISTORY.reduce((s, t) => s + t.costUSD, 0).toFixed(2);
  const avgScore  = Math.round(HISTORY.reduce((s, t) => s + t.ecoScore, 0) / HISTORY.length);
  const totalCO2  = HISTORY.reduce((s, t) => s + t.co2Kg, 0).toFixed(1);

  /* Group by date label */
  const groups: { label: string; trips: Trip[] }[] = [];
  for (const trip of filtered) {
    const last = groups[groups.length - 1];
    if (last && last.label === trip.date) {
      last.trips.push(trip);
    } else {
      groups.push({ label: trip.date, trips: [trip] });
    }
  }

  return (
    <div className="w-full h-full bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      {/* BG glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-500/6 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 py-6 relative z-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-violet-500/20 border border-violet-500/25 flex items-center justify-center">
            <History className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Trip History</h1>
            <p className="text-white/40 text-sm">Every journey you've taken</p>
          </div>
        </div>

        {/* Summary bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { icon: Navigation, label: 'Total Distance', value: `${totalKm} km`, color: 'text-primary' },
            { icon: DollarSign, label: 'Total Spent',    value: `$${totalCost}`, color: 'text-emerald-400' },
            { icon: Leaf,       label: 'CO₂ Emitted',   value: `${totalCO2} kg`, color: 'text-teal-400' },
            { icon: Star,       label: 'Avg Eco Score',  value: `${avgScore}/100`, color: 'text-amber-400' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="glass-panel rounded-2xl p-4 relative overflow-hidden">
              <s.icon className={cn('absolute -right-3 -bottom-3 w-12 h-12 opacity-[0.07]', s.color)} />
              <p className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-1">{s.label}</p>
              <p className={cn('text-xl font-black', s.color)}>{s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-5">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search trips…"
              className="pl-9 h-10 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/25" />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Vehicle filter */}
          <div className="flex gap-1 flex-wrap">
            {(['all', 'ev', 'car', 'hybrid', 'bike'] as VehicleFilter[]).map(v => (
              <button key={v} onClick={() => setVehicleFilter(v)}
                className={cn('px-3 h-10 rounded-xl border text-xs font-semibold transition-all capitalize',
                  vehicleFilter === v
                    ? 'bg-primary/20 text-primary border-primary/30'
                    : 'bg-white/5 text-white/40 border-white/8 hover:text-white/70')}>
                {v === 'all' ? 'All' : `${VEHICLE_ICONS[v as Trip['vehicle']]} ${v.toUpperCase()}`}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="flex gap-1">
            {(['date', 'distance', 'score', 'cost'] as SortKey[]).map(k => (
              <button key={k} onClick={() => setSort(k)}
                className={cn('px-3 h-10 rounded-xl border text-xs font-semibold transition-all capitalize',
                  sort === k
                    ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
                    : 'bg-white/5 text-white/35 border-white/8 hover:text-white/60')}>
                {k}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center py-20 text-center">
            <History className="w-12 h-12 text-white/10 mb-4" />
            <p className="text-white/35 text-sm">No trips match your filters.</p>
          </div>
        )}

        {/* Grouped trip list */}
        <div className="space-y-6">
          {groups.map(group => (
            <div key={group.label}>
              {/* Date divider */}
              <div className="flex items-center gap-3 mb-3">
                <Calendar className="w-3.5 h-3.5 text-white/25" />
                <span className="text-[11px] font-bold text-white/30 uppercase tracking-widest">{group.label}</span>
                <div className="flex-1 h-px bg-white/[0.05]" />
                <span className="text-[10px] text-white/20">{group.trips.length} trip{group.trips.length > 1 ? 's' : ''}</span>
              </div>

              <div className="space-y-2">
                {group.trips.map((trip, i) => (
                  <motion.div key={trip.id}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>

                    {/* Row */}
                    <button onClick={() => toggle(trip.id)} className="w-full text-left">
                      <div className={cn(
                        'rounded-2xl border transition-all duration-200 overflow-hidden',
                        expanded === trip.id
                          ? 'border-white/12 bg-white/[0.055]'
                          : 'border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.05] hover:border-white/10',
                      )}>
                        {/* Main row */}
                        <div className="flex items-center gap-3 px-4 py-3.5">
                          {/* Vehicle badge */}
                          <div className={cn('flex-shrink-0 w-10 h-10 rounded-xl border flex items-center justify-center text-lg', VEHICLE_COLORS[trip.vehicle])}>
                            {VEHICLE_ICONS[trip.vehicle]}
                          </div>

                          {/* Route */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <p className="text-sm font-bold text-white truncate">{trip.origin.split('—')[0].trim()}</p>
                              <Navigation className="w-3 h-3 text-white/25 flex-shrink-0" />
                              <p className="text-sm font-bold text-white truncate">{trip.destination}</p>
                            </div>
                            <div className="flex items-center gap-3 mt-0.5 text-xs text-white/35">
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{trip.startTime} → {trip.endTime}</span>
                              <span>{trip.distKm} km</span>
                              <span>{fmtDur(trip.durationMin)}</span>
                            </div>
                          </div>

                          {/* Score pill */}
                          <div className="flex-shrink-0 flex flex-col items-end gap-1">
                            <span className={cn('text-lg font-black', scoreColor(trip.ecoScore))}>{trip.ecoScore}</span>
                            <span className="text-[10px] text-white/25 font-semibold">score</span>
                          </div>

                          {/* Expand icon */}
                          <div className="text-white/25 flex-shrink-0 ml-1">
                            {expanded === trip.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                        </div>

                        {/* Expanded detail */}
                        <AnimatePresence>
                          {expanded === trip.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22 }}
                              className="overflow-hidden border-t border-white/[0.06]">
                              <div className="px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">

                                {/* Eco score bar */}
                                <div className="col-span-2 md:col-span-4">
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-[10px] font-semibold text-white/35 uppercase tracking-widest">Eco Score</span>
                                    <span className={cn('text-xs font-black', scoreColor(trip.ecoScore))}>{trip.ecoScore}/100</span>
                                  </div>
                                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                    <motion.div
                                      initial={{ width: 0 }} animate={{ width: `${trip.ecoScore}%` }} transition={{ duration: 0.6, ease: 'easeOut' }}
                                      className={cn('h-full rounded-full', scoreBg(trip.ecoScore))} />
                                  </div>
                                </div>

                                {[
                                  { icon: Navigation, label: 'Distance',     value: `${trip.distKm} km` },
                                  { icon: Clock,      label: 'Duration',     value: fmtDur(trip.durationMin) },
                                  { icon: BarChart2,  label: 'Avg Speed',    value: `${trip.avgSpeedKph} km/h` },
                                  { icon: MapPin,     label: 'Stops',        value: `${trip.stops} stops` },
                                  { icon: Leaf,       label: 'CO₂ Emitted',  value: `${trip.co2Kg} kg` },
                                  { icon: DollarSign, label: 'Trip Cost',    value: trip.costUSD === 0 ? 'Free 🎉' : `$${trip.costUSD.toFixed(2)}` },
                                  { icon: Car,        label: 'Fuel Used',    value: trip.fuelL !== null ? `${trip.fuelL} L` : '0 (EV/Zero)' },
                                  { icon: null,       label: 'Weather',      value: trip.weather },
                                ].map((d, idx) => (
                                  <div key={idx} className="flex flex-col gap-0.5">
                                    <span className="text-[10px] font-semibold text-white/30 uppercase tracking-widest flex items-center gap-1">
                                      {d.icon && <d.icon className="w-3 h-3" />}{d.label}
                                    </span>
                                    <span className="text-sm font-bold text-white/80">{d.value}</span>
                                  </div>
                                ))}

                                {/* Full route */}
                                <div className="col-span-2 md:col-span-4 pt-2 border-t border-white/[0.06]">
                                  <p className="text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-2">Full Route</p>
                                  <div className="flex items-start gap-3">
                                    <div className="flex flex-col items-center gap-1 pt-0.5">
                                      <div className="w-2.5 h-2.5 rounded-full border-2 border-primary" />
                                      <div className="w-px h-6 bg-white/10" />
                                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                    </div>
                                    <div className="space-y-3">
                                      <p className="text-xs text-white/60 font-medium">{trip.origin}</p>
                                      <p className="text-xs text-white/60 font-medium">{trip.destination}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer count */}
        {filtered.length > 0 && (
          <p className="text-center text-xs text-white/20 mt-8 pb-4">
            Showing {filtered.length} of {HISTORY.length} trips
          </p>
        )}
      </div>
    </div>
  );
}
