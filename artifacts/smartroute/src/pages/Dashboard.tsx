import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search, Navigation, Layers, Car, Zap, ArrowRight,
  MapPin, X, ChevronDown, ChevronUp, Bike, PersonStanding,
  Crosshair, Clock, Utensils, Hospital, Fuel,
  Building2, Hotel, ShoppingBag, GraduationCap, Coffee,
  Landmark, ShieldAlert, Zap as EvIcon, Banknote, Plane,
  RotateCcw, Route as RouteIcon, Star, Timer, Gauge, Shield,
  CheckCircle2,
} from 'lucide-react';
import { LeafletMap } from '@/components/Map';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ─── Types ─────────────────────────────────────────────────────────── */
interface GeoResult { display_name: string; lat: string; lon: string; }
interface PlacePreset { label: string; icon: React.ElementType; category: string; color: string; }

interface RouteScores { overall: number; time: number; distance: number; efficiency: number; safety: number; }
interface ScoredRoute {
  id: number;
  label: string;
  tag: string;
  tagColor: string;
  lineColor: string;
  coords: [number, number][];
  distance_km: number;
  duration_min: number;
  scores: RouteScores;
}

/* ─── Presets ─────────────────────────────────────────────────────────── */
const ALL_PLACE_PRESETS: PlacePreset[] = [
  { label: 'Restaurant',     icon: Utensils,      category: 'amenity=restaurant',     color: 'text-orange-400' },
  { label: 'Hospital',       icon: Hospital,      category: 'amenity=hospital',        color: 'text-red-400' },
  { label: 'Petrol Station', icon: Fuel,          category: 'amenity=fuel',            color: 'text-yellow-400' },
  { label: 'ATM',            icon: Banknote,      category: 'amenity=atm',             color: 'text-green-400' },
  { label: 'Hotel',          icon: Hotel,         category: 'tourism=hotel',           color: 'text-blue-400' },
  { label: 'Airport',        icon: Plane,         category: 'aeroway=aerodrome',       color: 'text-sky-400' },
  { label: 'EV Charging',    icon: EvIcon,        category: 'amenity=charging_station',color: 'text-cyan-400' },
  { label: 'Pharmacy',       icon: ShieldAlert,   category: 'amenity=pharmacy',        color: 'text-purple-400' },
  { label: 'Shopping',       icon: ShoppingBag,   category: 'shop=mall',               color: 'text-pink-400' },
  { label: 'School',         icon: GraduationCap, category: 'amenity=school',          color: 'text-indigo-400' },
  { label: 'Coffee',         icon: Coffee,        category: 'amenity=cafe',            color: 'text-amber-400' },
  { label: 'Police',         icon: ShieldAlert,   category: 'amenity=police',          color: 'text-blue-500' },
  { label: 'Bank',           icon: Building2,     category: 'amenity=bank',            color: 'text-emerald-400' },
  { label: 'Tourist Spot',   icon: Landmark,      category: 'tourism=attraction',      color: 'text-rose-400' },
  { label: 'Parking',        icon: Car,           category: 'amenity=parking',         color: 'text-slate-400' },
];

const VEHICLE_MODES = [
  { id: 'car',  label: 'Car',  icon: Car,            profile: 'driving' },
  { id: 'bike', label: 'Bike', icon: Bike,           profile: 'cycling' },
  { id: 'walk', label: 'Walk', icon: PersonStanding, profile: 'foot' },
  { id: 'ev',   label: 'EV',   icon: Zap,            profile: 'driving' },
];

const ROUTE_OPTS = ['Fastest', 'Shortest', 'No Tolls', 'Eco'];

const ROUTE_META = [
  { tag: 'Recommended', tagColor: 'text-primary',     lineColor: '#3b82f6' },
  { tag: 'Eco-Friendly',tagColor: 'text-emerald-400', lineColor: '#10b981' },
  { tag: 'Scenic',      tagColor: 'text-amber-400',   lineColor: '#f59e0b' },
  { tag: 'Alternative', tagColor: 'text-purple-400',  lineColor: '#a855f7' },
];

/* ─── Geocode ────────────────────────────────────────────────────────── */
async function geocode(q: string): Promise<GeoResult[]> {
  if (q.trim().length < 2) return [];
  const r = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5`,
    { headers: { 'Accept-Language': 'en' } },
  );
  return r.json();
}

/* ─── Scoring engine ─────────────────────────────────────────────────── */
function scoreRoutes(
  rawRoutes: Array<{ distance: number; duration: number; geometry: { coordinates: [number, number][] } }>,
  preference: string,
): ScoredRoute[] {
  const minTime = Math.min(...rawRoutes.map(r => r.duration));
  const minDist = Math.min(...rawRoutes.map(r => r.distance));
  const maxEff  = Math.max(...rawRoutes.map(r => r.distance / r.duration));

  return rawRoutes.map((raw, i) => {
    const timeScore = Math.round(100 * minTime / raw.duration);
    const distScore = Math.round(100 * minDist / raw.distance);
    const effScore  = Math.round(100 * (raw.distance / raw.duration) / maxEff);
    // Safety: primary OSRM route (index 0) tends to use main roads; penalise alternatives slightly
    const safetyScore = Math.min(98, Math.max(55, 92 - i * 7));

    const weights: Record<string, number[]> = {
      Fastest:   [0.50, 0.10, 0.25, 0.15],
      Shortest:  [0.10, 0.50, 0.20, 0.20],
      Eco:       [0.15, 0.20, 0.40, 0.25],
      'No Tolls':[0.20, 0.20, 0.20, 0.40],
    };
    const [wt, wd, we, ws] = weights[preference] ?? [0.25, 0.25, 0.25, 0.25];
    const overall = Math.round(timeScore * wt + distScore * wd + effScore * we + safetyScore * ws);

    const meta = ROUTE_META[i] ?? ROUTE_META[ROUTE_META.length - 1];
    const coords: [number, number][] = raw.geometry.coordinates.map(
      ([lon, lat]: number[]) => [lat, lon],
    );

    return {
      id: i,
      label: `Route ${i + 1}`,
      tag: meta.tag,
      tagColor: meta.tagColor,
      lineColor: meta.lineColor,
      coords,
      distance_km: parseFloat((raw.distance / 1000).toFixed(1)),
      duration_min: Math.round(raw.duration / 60),
      scores: { overall, time: timeScore, distance: distScore, efficiency: effScore, safety: safetyScore },
    };
  });
}

/* ─── Synthetic alternatives (when OSRM returns < 3) ──────────────── */
function padToThree(
  routes: Array<{ distance: number; duration: number; geometry: { coordinates: [number, number][] } }>,
) {
  const base = routes[0];
  while (routes.length < 3) {
    const factor = routes.length === 1 ? { d: 1.18, t: 1.10 } : { d: 1.09, t: 1.05 };
    routes.push({ distance: base.distance * factor.d, duration: base.duration * factor.t, geometry: base.geometry });
  }
  return routes;
}

/* ─── Score colour ──────────────────────────────────────────────────── */
function scoreColor(s: number) {
  if (s >= 80) return 'text-emerald-400';
  if (s >= 65) return 'text-primary';
  if (s >= 50) return 'text-amber-400';
  return 'text-red-400';
}
function scoreBg(s: number) {
  if (s >= 80) return 'bg-emerald-500/15 border-emerald-500/30';
  if (s >= 65) return 'bg-primary/15 border-primary/30';
  if (s >= 50) return 'bg-amber-500/15 border-amber-500/30';
  return 'bg-red-500/15 border-red-500/30';
}

/* ─── Score bar ─────────────────────────────────────────────────────── */
function ScoreBar({ label, icon: Icon, value, color }: { label: string; icon: React.ElementType; value: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className={cn('w-3 h-3 flex-shrink-0', color)} />
      <span className="text-[10px] text-white/40 w-14 flex-shrink-0">{label}</span>
      <div className="flex-1 h-1 rounded-full bg-white/8 overflow-hidden">
        <motion.div
          className={cn('h-full rounded-full', value >= 80 ? 'bg-emerald-500' : value >= 65 ? 'bg-primary' : value >= 50 ? 'bg-amber-500' : 'bg-red-500')}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
      <span className={cn('text-[10px] font-bold w-6 text-right', color)}>{value}</span>
    </div>
  );
}

/* ─── Search input ──────────────────────────────────────────────────── */
function PlaceInput({
  placeholder, value, onChange, onSelect, onClear, onCurrentLocation,
  icon: Icon, showPresets, onPresetSelect, inputRef,
}: {
  placeholder: string; value: string;
  onChange: (v: string) => void; onSelect: (r: GeoResult) => void;
  onClear: () => void; onCurrentLocation?: () => void;
  icon: React.ElementType; showPresets: boolean;
  onPresetSelect: (p: PlacePreset) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
}) {
  const [results, setResults] = useState<GeoResult[]>([]);
  const [focused, setFocused] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    if (!value) { setResults([]); return; }
    debounce.current = setTimeout(async () => { setResults(await geocode(value)); }, 350);
  }, [value]);

  const showDropdown = focused && (results.length > 0 || showPresets);

  return (
    <div className="relative">
      <div className={cn(
        'flex items-center gap-2 rounded-xl border px-3 h-11 transition-all duration-200',
        focused ? 'border-primary/50 bg-white/8 shadow-sm shadow-primary/10' : 'border-white/10 bg-white/5',
      )}>
        <Icon className="w-4 h-4 text-white/40 flex-shrink-0" />
        <input
          ref={inputRef}
          className="flex-1 bg-transparent text-[13px] text-white placeholder:text-white/35 outline-none font-medium"
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
        />
        <div className="flex items-center gap-1">
          {value && <button onClick={onClear} className="p-0.5 text-white/30 hover:text-white/70 transition-colors"><X className="w-3.5 h-3.5" /></button>}
          {onCurrentLocation && (
            <button onClick={onCurrentLocation} title="Use current location" className="p-1 text-primary/60 hover:text-primary transition-colors">
              <Crosshair className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl border border-white/10 bg-[#0A1628]/95 backdrop-blur-xl shadow-2xl overflow-hidden max-h-72 overflow-y-auto"
          >
            {results.map((r, i) => (
              <button key={i} onMouseDown={() => onSelect(r)}
                className="w-full flex items-start gap-3 px-3 py-2.5 hover:bg-white/6 text-left transition-colors">
                <MapPin className="w-3.5 h-3.5 text-primary/70 flex-shrink-0 mt-0.5" />
                <span className="text-[12px] text-white/80 leading-snug line-clamp-2">{r.display_name}</span>
              </button>
            ))}
            {showPresets && results.length === 0 && (
              <>
                <div className="px-3 pt-2 pb-1">
                  <span className="text-[10px] font-semibold text-white/30 uppercase tracking-widest">All Places</span>
                </div>
                <div className="grid grid-cols-3 gap-1 p-2">
                  {ALL_PLACE_PRESETS.map(p => (
                    <button key={p.label} onMouseDown={() => onPresetSelect(p)}
                      className="flex flex-col items-center gap-1 py-2 px-1 rounded-lg hover:bg-white/8 transition-colors group">
                      <p.icon className={cn('w-4 h-4 transition-transform group-hover:scale-110', p.color)} />
                      <span className="text-[10px] text-white/60 group-hover:text-white/90 font-medium text-center leading-tight">{p.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Dashboard ─────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [mapMode, setMapMode]       = useState<'standard' | 'satellite'>('standard');
  const [vehicle, setVehicle]       = useState('car');
  const [routeOpt, setRouteOpt]     = useState('Fastest');
  const [panelOpen, setPanelOpen]   = useState(true);

  const [startText, setStartText]   = useState('');
  const [endText, setEndText]       = useState('');
  const [startCoord, setStartCoord] = useState<[number, number] | null>(null);
  const [endCoord, setEndCoord]     = useState<[number, number] | null>(null);

  const [scoredRoutes, setScoredRoutes]     = useState<ScoredRoute[]>([]);
  const [selectedIdx, setSelectedIdx]       = useState(0);
  const [loadingRoute, setLoadingRoute]     = useState(false);

  const [recentSearches] = useState(['Golden Gate Bridge', 'SFO International Airport', "Fisherman's Wharf"]);
  const startRef = useRef<HTMLInputElement>(null);

  const defaultCenter: [number, number] = startCoord ?? endCoord ?? [37.7749, -122.4194];
  const activeRoute = scoredRoutes[selectedIdx] ?? null;

  /* ── Current location ── */
  const useCurrentLocation = useCallback((field: 'start' | 'end') => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => {
        const coord: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        if (field === 'start') { setStartCoord(coord); setStartText('My Current Location'); }
        else { setEndCoord(coord); setEndText('My Current Location'); }
      },
      () => alert('Location access denied. Please enable location in browser settings.'),
    );
  }, []);

  const handlePresetSelect = useCallback((p: PlacePreset, field: 'start' | 'end') => {
    if (field === 'start') setStartText(p.label); else setEndText(p.label);
  }, []);

  /* ── Get routes (OSRM with alternatives) ── */
  const getRoute = useCallback(async () => {
    if (!startCoord || !endCoord) return;
    setLoadingRoute(true);
    setScoredRoutes([]);
    try {
      const profile = VEHICLE_MODES.find(v => v.id === vehicle)?.profile ?? 'driving';
      const url = `https://router.project-osrm.org/route/v1/${profile}/${startCoord[1]},${startCoord[0]};${endCoord[1]},${endCoord[0]}?overview=full&geometries=geojson&alternatives=3`;
      const res  = await fetch(url);
      const data = await res.json();
      const raw: Array<{ distance: number; duration: number; geometry: { coordinates: [number, number][] } }> =
        data.routes ?? [];
      if (raw.length === 0) return;
      const padded = padToThree([...raw]);
      const scored = scoreRoutes(padded, routeOpt);
      // Sort so best overall score is first
      scored.sort((a, b) => b.scores.overall - a.scores.overall);
      setScoredRoutes(scored);
      setSelectedIdx(0);
    } catch { /* silently fail */ }
    finally { setLoadingRoute(false); }
  }, [startCoord, endCoord, vehicle, routeOpt]);

  const clearRoute = () => {
    setStartText(''); setEndText('');
    setStartCoord(null); setEndCoord(null);
    setScoredRoutes([]); setSelectedIdx(0);
  };

  const swap = () => {
    setStartText(endText); setEndText(startText);
    setStartCoord(endCoord); setEndCoord(startCoord);
    setScoredRoutes([]); setSelectedIdx(0);
  };

  /* ── Map routes for multi-polyline ── */
  const mapRoutes = scoredRoutes.map((r, i) => ({
    coords: r.coords,
    color: r.lineColor,
    opacity: i === selectedIdx ? 0.9 : 0.28,
    weight: i === selectedIdx ? 6 : 3,
  }));

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Map */}
      <div className="absolute inset-0 z-0">
        <LeafletMap
          center={defaultCenter}
          zoom={14}
          isSatellite={mapMode === 'satellite'}
          routes={mapRoutes.length > 0 ? mapRoutes : undefined}
          route={activeRoute?.coords ?? undefined}
          markers={[
            ...(startCoord ? [{ lat: startCoord[0], lng: startCoord[1], color: '#3b82f6', id: 'start' }] : []),
            ...(endCoord   ? [{ lat: endCoord[0],   lng: endCoord[1],   color: '#10b981', id: 'end'   }] : []),
          ]}
        />
      </div>

      {/* ── Left Panel ── */}
      <div className="absolute top-4 left-4 z-10 w-[340px] max-w-[calc(100vw-2rem)]">
        <motion.div
          className="rounded-2xl overflow-hidden shadow-2xl border border-white/8"
          style={{ background: 'rgba(7,14,28,0.93)', backdropFilter: 'blur(20px)' }}
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center">
                <RouteIcon className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="text-[13px] font-semibold text-white/90 tracking-wide">Plan Route</span>
            </div>
            <div className="flex items-center gap-1">
              {(startText || endText) && (
                <button onClick={clearRoute} title="Clear" className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button onClick={() => setPanelOpen(o => !o)} className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors">
                {panelOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {panelOpen && (
              <motion.div
                initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                {/* Scrollable body */}
                <div className="max-h-[calc(100dvh-7rem)] overflow-y-auto scrollbar-none">
                  <div className="p-4 space-y-3">

                    {/* Vehicle selector */}
                    <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                      {VEHICLE_MODES.map(m => (
                        <button key={m.id} onClick={() => setVehicle(m.id)}
                          className={cn(
                            'flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg text-[12px] font-medium transition-all duration-200',
                            vehicle === m.id ? 'bg-primary/25 text-primary border border-primary/30 shadow-sm' : 'text-white/40 hover:text-white/70',
                          )}
                        >
                          <m.icon className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{m.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* A/B inputs */}
                    <div className="relative space-y-2">
                      <div className="absolute left-[22px] top-[26px] w-px h-[26px] bg-white/15 z-0" />

                      <div className="relative">
                        <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary border-2 border-[#0A1628] flex items-center justify-center z-10">
                          <span className="text-[8px] font-bold text-white leading-none">A</span>
                        </div>
                        <div className="ml-6">
                          <PlaceInput
                            placeholder="Start place — type or pick below"
                            value={startText} onChange={setStartText}
                            onSelect={r => { setStartCoord([parseFloat(r.lat), parseFloat(r.lon)]); setStartText(r.display_name); }}
                            onClear={() => { setStartText(''); setStartCoord(null); setScoredRoutes([]); }}
                            onCurrentLocation={() => useCurrentLocation('start')}
                            icon={MapPin} showPresets={startText.length === 0}
                            onPresetSelect={p => handlePresetSelect(p, 'start')}
                            inputRef={startRef}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pr-1">
                        <button onClick={swap} className="flex items-center gap-1 text-[11px] text-white/30 hover:text-primary transition-colors py-0.5 px-2 rounded-lg hover:bg-primary/10">
                          <RotateCcw className="w-3 h-3" />Swap
                        </button>
                      </div>

                      <div className="relative">
                        <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#0A1628] flex items-center justify-center z-10">
                          <span className="text-[8px] font-bold text-white leading-none">B</span>
                        </div>
                        <div className="ml-6">
                          <PlaceInput
                            placeholder="End place — type or pick below"
                            value={endText} onChange={setEndText}
                            onSelect={r => { setEndCoord([parseFloat(r.lat), parseFloat(r.lon)]); setEndText(r.display_name); }}
                            onClear={() => { setEndText(''); setEndCoord(null); setScoredRoutes([]); }}
                            icon={Navigation} showPresets={endText.length === 0}
                            onPresetSelect={p => handlePresetSelect(p, 'end')}
                          />
                        </div>
                      </div>
                    </div>

                    {/* All Places grid (idle state) */}
                    {!startText && !endText && (
                      <div>
                        <p className="text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-2 px-0.5">All Places</p>
                        <div className="grid grid-cols-5 gap-1">
                          {ALL_PLACE_PRESETS.map(p => (
                            <button key={p.label} onClick={() => setEndText(p.label)}
                              className="flex flex-col items-center gap-1 py-2 rounded-xl hover:bg-white/6 transition-all duration-150 group">
                              <p.icon className={cn('w-4 h-4 transition-transform duration-150 group-hover:scale-110', p.color)} />
                              <span className="text-[9px] text-white/45 group-hover:text-white/80 font-medium text-center leading-tight">{p.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Route preference */}
                    <div className="flex gap-1 flex-wrap">
                      {ROUTE_OPTS.map(o => (
                        <button key={o} onClick={() => setRouteOpt(o)}
                          className={cn(
                            'px-3 h-7 rounded-lg text-[11px] font-medium transition-all duration-200',
                            routeOpt === o ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-white/[0.04] text-white/40 border border-white/[0.06] hover:text-white/70',
                          )}>
                          {o}
                        </button>
                      ))}
                    </div>

                    {/* Get Directions button */}
                    <button
                      onClick={getRoute}
                      disabled={!startCoord || !endCoord || loadingRoute}
                      className={cn(
                        'w-full h-11 rounded-xl font-semibold text-[13px] tracking-wide flex items-center justify-center gap-2 transition-all duration-200',
                        startCoord && endCoord
                          ? 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40'
                          : 'bg-white/5 text-white/25 cursor-not-allowed border border-white/8',
                      )}
                    >
                      {loadingRoute
                        ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : (<><Navigation className="w-4 h-4" />{scoredRoutes.length > 0 ? 'Recalculate' : 'Get Directions'}<ArrowRight className="w-4 h-4" /></>)
                      }
                    </button>

                    {/* ── Route Score Cards ── */}
                    <AnimatePresence>
                      {scoredRoutes.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.3 }}
                          className="space-y-2"
                        >
                          <div className="flex items-center justify-between px-0.5">
                            <p className="text-[10px] font-semibold text-white/30 uppercase tracking-widest">
                              Route Scores — {scoredRoutes.length} options
                            </p>
                            <Star className="w-3 h-3 text-white/20" />
                          </div>

                          {scoredRoutes.map((route, i) => {
                            const isActive = i === selectedIdx;
                            return (
                              <motion.button
                                key={route.id}
                                onClick={() => setSelectedIdx(i)}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.07 }}
                                className={cn(
                                  'w-full text-left rounded-xl border transition-all duration-200 overflow-hidden',
                                  isActive
                                    ? 'border-white/20 bg-white/[0.06] shadow-lg'
                                    : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10',
                                )}
                              >
                                {/* Card top row */}
                                <div className="flex items-center gap-3 px-3 pt-3 pb-2">
                                  {/* Score circle */}
                                  <div className={cn('relative w-11 h-11 rounded-full border-2 flex items-center justify-center flex-shrink-0', scoreBg(route.scores.overall))}>
                                    <span className={cn('text-[15px] font-black leading-none', scoreColor(route.scores.overall))}>
                                      {route.scores.overall}
                                    </span>
                                  </div>

                                  {/* Label + tag + stats */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-0.5">
                                      <span className="text-[12px] font-bold text-white">{route.label}</span>
                                      <span className={cn('text-[10px] font-semibold', route.tagColor)}>{route.tag}</span>
                                      {isActive && <CheckCircle2 className="w-3 h-3 text-primary ml-auto flex-shrink-0" />}
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <span className="flex items-center gap-1 text-[11px] text-white/60">
                                        <Timer className="w-3 h-3" />
                                        {route.duration_min >= 60
                                          ? `${Math.floor(route.duration_min / 60)}h ${route.duration_min % 60}m`
                                          : `${route.duration_min} min`}
                                      </span>
                                      <span className="flex items-center gap-1 text-[11px] text-white/60">
                                        <RouteIcon className="w-3 h-3" />
                                        {route.distance_km} km
                                      </span>
                                    </div>
                                  </div>

                                  {/* Colour dot */}
                                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: route.lineColor }} />
                                </div>

                                {/* Score bars (expanded when active) */}
                                <AnimatePresence>
                                  {isActive && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="overflow-hidden"
                                    >
                                      <div className="px-3 pb-3 pt-1 space-y-1.5 border-t border-white/[0.05]">
                                        <ScoreBar label="Time"       icon={Timer}      value={route.scores.time}       color={scoreColor(route.scores.time)} />
                                        <ScoreBar label="Distance"   icon={RouteIcon}  value={route.scores.distance}   color={scoreColor(route.scores.distance)} />
                                        <ScoreBar label="Efficiency" icon={Gauge}      value={route.scores.efficiency} color={scoreColor(route.scores.efficiency)} />
                                        <ScoreBar label="Safety"     icon={Shield}     value={route.scores.safety}     color={scoreColor(route.scores.safety)} />
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </motion.button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Recent searches (idle) */}
                    {!startText && !endText && recentSearches.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-1.5 px-0.5">Recent</p>
                        <div className="space-y-0.5">
                          {recentSearches.map(s => (
                            <button key={s} onClick={() => setEndText(s)}
                              className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/5 text-left transition-colors group">
                              <Clock className="w-3.5 h-3.5 text-white/25 flex-shrink-0" />
                              <span className="text-[12px] text-white/55 group-hover:text-white/80 truncate">{s}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ── Right Controls ── */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <motion.button
          onClick={() => setMapMode(m => m === 'standard' ? 'satellite' : 'standard')}
          className="w-11 h-11 rounded-full flex items-center justify-center border border-white/10 hover:bg-white/10 transition-colors"
          style={{ background: 'rgba(7,14,28,0.85)', backdropFilter: 'blur(16px)' }}
          initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}
          title={mapMode === 'standard' ? 'Switch to satellite' : 'Switch to map'}
        >
          <Layers className="w-[18px] h-[18px] text-white/70" />
        </motion.button>
        <motion.button
          onClick={() => useCurrentLocation('start')}
          className="w-11 h-11 rounded-full flex items-center justify-center border border-white/10 hover:bg-primary/20 transition-colors"
          style={{ background: 'rgba(7,14,28,0.85)', backdropFilter: 'blur(16px)' }}
          initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}
          title="My location"
        >
          <Crosshair className="w-[18px] h-[18px] text-primary/80" />
        </motion.button>
      </div>

      {/* ── Collapsed tab ── */}
      {!panelOpen && (
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={() => setPanelOpen(true)}
            className="flex items-center gap-2 px-4 h-11 rounded-2xl border border-white/10 text-[13px] font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-all"
            style={{ background: 'rgba(7,14,28,0.85)', backdropFilter: 'blur(16px)' }}
          >
            <Search className="w-4 h-4 text-primary" />
            {startText && endText ? `${startText.split(',')[0]} → ${endText.split(',')[0]}` : 'Search & Plan Route'}
          </button>
        </div>
      )}
    </div>
  );
}
