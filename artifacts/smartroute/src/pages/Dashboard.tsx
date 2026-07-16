import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search, Navigation, Layers, Car, Zap, ArrowRight,
  MapPin, X, ChevronDown, ChevronUp, Bike, PersonStanding,
  Crosshair, Clock, Star, Utensils, Hospital, Fuel,
  Building2, Hotel, ShoppingBag, GraduationCap, Coffee,
  Landmark, ShieldAlert, Zap as EvIcon, Banknote, Plane,
  RotateCcw, Route as RouteIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LeafletMap } from '@/components/Map';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ─── Types ─────────────────────────────────────────────────────────── */
interface GeoResult { display_name: string; lat: string; lon: string; }
interface PlacePreset { label: string; icon: React.ElementType; category: string; color: string; }

/* ─── Presets shown under each input ─────────────────────────────────── */
const ALL_PLACE_PRESETS: PlacePreset[] = [
  { label: 'Restaurant',    icon: Utensils,      category: 'amenity=restaurant',    color: 'text-orange-400' },
  { label: 'Hospital',      icon: Hospital,      category: 'amenity=hospital',       color: 'text-red-400' },
  { label: 'Petrol Station',icon: Fuel,          category: 'amenity=fuel',           color: 'text-yellow-400' },
  { label: 'ATM',           icon: Banknote,      category: 'amenity=atm',            color: 'text-green-400' },
  { label: 'Hotel',         icon: Hotel,         category: 'tourism=hotel',          color: 'text-blue-400' },
  { label: 'Airport',       icon: Plane,         category: 'aeroway=aerodrome',      color: 'text-sky-400' },
  { label: 'EV Charging',   icon: EvIcon,        category: 'amenity=charging_station',color: 'text-cyan-400'},
  { label: 'Pharmacy',      icon: ShieldAlert,   category: 'amenity=pharmacy',       color: 'text-purple-400' },
  { label: 'Shopping',      icon: ShoppingBag,   category: 'shop=mall',              color: 'text-pink-400' },
  { label: 'School',        icon: GraduationCap, category: 'amenity=school',         color: 'text-indigo-400' },
  { label: 'Coffee',        icon: Coffee,        category: 'amenity=cafe',           color: 'text-amber-400' },
  { label: 'Police',        icon: ShieldAlert,   category: 'amenity=police',         color: 'text-blue-500' },
  { label: 'Bank',          icon: Building2,     category: 'amenity=bank',           color: 'text-emerald-400' },
  { label: 'Tourist Spot',  icon: Landmark,      category: 'tourism=attraction',     color: 'text-rose-400' },
  { label: 'Parking',       icon: Car,           category: 'amenity=parking',        color: 'text-slate-400' },
];

const VEHICLE_MODES = [
  { id: 'car',  label: 'Car',   icon: Car,            profile: 'driving' },
  { id: 'bike', label: 'Bike',  icon: Bike,           profile: 'cycling' },
  { id: 'walk', label: 'Walk',  icon: PersonStanding, profile: 'foot' },
  { id: 'ev',   label: 'EV',    icon: Zap,            profile: 'driving' },
];

const ROUTE_OPTS = ['Fastest', 'Shortest', 'No Tolls', 'Eco'];

/* ─── Nominatim Geocode ──────────────────────────────────────────────── */
async function geocode(q: string): Promise<GeoResult[]> {
  if (q.trim().length < 2) return [];
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5`;
  const r = await fetch(url, { headers: { 'Accept-Language': 'en' } });
  return r.json();
}

/* ─── Search input with autocomplete ────────────────────────────────── */
function PlaceInput({
  placeholder, value, onChange, onSelect, onClear, onCurrentLocation,
  icon: Icon, showPresets, onPresetSelect, inputRef,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onSelect: (r: GeoResult) => void;
  onClear: () => void;
  onCurrentLocation?: () => void;
  icon: React.ElementType;
  showPresets: boolean;
  onPresetSelect: (p: PlacePreset) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
}) {
  const [results, setResults] = useState<GeoResult[]>([]);
  const [focused, setFocused] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    if (!value) { setResults([]); return; }
    debounce.current = setTimeout(async () => {
      const r = await geocode(value);
      setResults(r);
    }, 350);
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
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
        />
        <div className="flex items-center gap-1">
          {value && (
            <button onClick={onClear} className="p-0.5 text-white/30 hover:text-white/70 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {onCurrentLocation && (
            <button
              onClick={onCurrentLocation}
              title="Use current location"
              className="p-1 text-primary/60 hover:text-primary transition-colors"
            >
              <Crosshair className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl border border-white/10 bg-[#0A1628]/95 backdrop-blur-xl shadow-2xl overflow-hidden max-h-72 overflow-y-auto"
          >
            {/* Geocode results */}
            {results.map((r, i) => (
              <button
                key={i}
                onMouseDown={() => onSelect(r)}
                className="w-full flex items-start gap-3 px-3 py-2.5 hover:bg-white/6 text-left transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-primary/70 flex-shrink-0 mt-0.5" />
                <span className="text-[12px] text-white/80 leading-snug line-clamp-2">{r.display_name}</span>
              </button>
            ))}

            {/* All-places presets */}
            {showPresets && results.length === 0 && (
              <>
                <div className="px-3 pt-2 pb-1 flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-white/30 uppercase tracking-widest">All Places</span>
                </div>
                <div className="grid grid-cols-3 gap-1 p-2">
                  {ALL_PLACE_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onMouseDown={() => onPresetSelect(p)}
                      className="flex flex-col items-center gap-1 py-2 px-1 rounded-lg hover:bg-white/8 transition-colors group"
                    >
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

/* ─── Main Dashboard ─────────────────────────────────────────────────── */
export default function Dashboard() {
  const [mapMode, setMapMode] = useState<'standard' | 'satellite'>('standard');
  const [vehicle, setVehicle] = useState('car');
  const [routeOpt, setRouteOpt] = useState('Fastest');
  const [panelOpen, setPanelOpen] = useState(true);

  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [startCoord, setStartCoord] = useState<[number, number] | null>(null);
  const [endCoord, setEndCoord] = useState<[number, number] | null>(null);

  const [routeLine, setRouteLine] = useState<[number, number][] | null>(null);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [recentSearches] = useState(['Golden Gate Bridge', 'SFO International Airport', 'Fisherman\'s Wharf']);

  const startRef = useRef<HTMLInputElement>(null);

  const defaultCenter: [number, number] = startCoord ?? endCoord ?? [37.7749, -122.4194];

  /* ── Current location ── */
  const useCurrentLocation = useCallback((field: 'start' | 'end') => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coord: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        if (field === 'start') {
          setStartCoord(coord);
          setStartText('My Current Location');
        } else {
          setEndCoord(coord);
          setEndText('My Current Location');
        }
      },
      () => alert('Location access denied. Please enable location in browser settings.'),
    );
  }, []);

  /* ── Preset select (All Places) ── */
  const handlePresetSelect = useCallback((p: PlacePreset, field: 'start' | 'end') => {
    if (field === 'start') {
      setStartText(p.label);
    } else {
      setEndText(p.label);
    }
  }, []);

  /* ── Get route (OSRM) ── */
  const getRoute = useCallback(async () => {
    if (!startCoord || !endCoord) return;
    setLoadingRoute(true);
    try {
      const profile = VEHICLE_MODES.find((v) => v.id === vehicle)?.profile ?? 'driving';
      const url = `https://router.project-osrm.org/route/v1/${profile}/${startCoord[1]},${startCoord[0]};${endCoord[1]},${endCoord[0]}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      const route = data.routes?.[0];
      if (!route) return;
      const coords: [number, number][] = route.geometry.coordinates.map(([lon, lat]: number[]) => [lat, lon]);
      setRouteLine(coords);
      const km = (route.distance / 1000).toFixed(1);
      const mins = Math.round(route.duration / 60);
      setRouteInfo({ distance: `${km} km`, duration: mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min` });
    } catch {
      /* silently fail */
    } finally {
      setLoadingRoute(false);
    }
  }, [startCoord, endCoord, vehicle]);

  const clearRoute = () => {
    setStartText(''); setEndText('');
    setStartCoord(null); setEndCoord(null);
    setRouteLine(null); setRouteInfo(null);
  };

  /* ── Swap start/end ── */
  const swap = () => {
    setStartText(endText); setEndText(startText);
    setStartCoord(endCoord); setEndCoord(startCoord);
    setRouteLine(null); setRouteInfo(null);
  };

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Map */}
      <div className="absolute inset-0 z-0">
        <LeafletMap
          center={defaultCenter}
          zoom={14}
          isSatellite={mapMode === 'satellite'}
          route={routeLine ?? undefined}
          markers={[
            ...(startCoord ? [{ lat: startCoord[0], lng: startCoord[1], color: '#3b82f6', id: 'start' }] : []),
            ...(endCoord ? [{ lat: endCoord[0], lng: endCoord[1], color: '#10b981', id: 'end' }] : []),
          ]}
        />
      </div>

      {/* ── Left Route Panel ── */}
      <div className="absolute top-4 left-4 md:left-4 z-10 w-[340px] max-w-[calc(100vw-2rem)]">
        <motion.div
          className="rounded-2xl overflow-hidden shadow-2xl border border-white/8"
          style={{ background: 'rgba(7,14,28,0.92)', backdropFilter: 'blur(20px)' }}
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
                <button onClick={clearRoute} className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors" title="Clear">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button onClick={() => setPanelOpen((o) => !o)} className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors">
                {panelOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {panelOpen && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="p-4 space-y-3">
                  {/* Vehicle selector */}
                  <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                    {VEHICLE_MODES.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setVehicle(m.id)}
                        className={cn(
                          'flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg text-[12px] font-medium transition-all duration-200',
                          vehicle === m.id
                            ? 'bg-primary/25 text-primary border border-primary/30 shadow-sm'
                            : 'text-white/40 hover:text-white/70',
                        )}
                      >
                        <m.icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{m.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Start / End inputs */}
                  <div className="relative space-y-2">
                    {/* Connecting line between A/B dots */}
                    <div className="absolute left-[22px] top-[26px] w-px h-[26px] bg-white/15 z-0" />

                    <div className="relative">
                      <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary border-2 border-[#0A1628] flex items-center justify-center z-10 -ml-0">
                        <span className="text-[8px] font-bold text-white leading-none">A</span>
                      </div>
                      <div className="ml-6">
                        <PlaceInput
                          placeholder="Start place — type or pick below"
                          value={startText}
                          onChange={setStartText}
                          onSelect={(r) => { setStartCoord([parseFloat(r.lat), parseFloat(r.lon)]); setStartText(r.display_name); }}
                          onClear={() => { setStartText(''); setStartCoord(null); setRouteLine(null); }}
                          onCurrentLocation={() => useCurrentLocation('start')}
                          icon={MapPin}
                          showPresets={startText.length === 0}
                          onPresetSelect={(p) => handlePresetSelect(p, 'start')}
                          inputRef={startRef}
                        />
                      </div>
                    </div>

                    {/* Swap button */}
                    <div className="flex justify-end pr-1">
                      <button
                        onClick={swap}
                        className="flex items-center gap-1 text-[11px] text-white/30 hover:text-primary transition-colors py-0.5 px-2 rounded-lg hover:bg-primary/10"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Swap
                      </button>
                    </div>

                    <div className="relative">
                      <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#0A1628] flex items-center justify-center z-10">
                        <span className="text-[8px] font-bold text-white leading-none">B</span>
                      </div>
                      <div className="ml-6">
                        <PlaceInput
                          placeholder="End place — type or pick below"
                          value={endText}
                          onChange={setEndText}
                          onSelect={(r) => { setEndCoord([parseFloat(r.lat), parseFloat(r.lon)]); setEndText(r.display_name); }}
                          onClear={() => { setEndText(''); setEndCoord(null); setRouteLine(null); }}
                          icon={Navigation}
                          showPresets={endText.length === 0}
                          onPresetSelect={(p) => handlePresetSelect(p, 'end')}
                        />
                      </div>
                    </div>
                  </div>

                  {/* All Places grid (always visible when both empty) */}
                  {!startText && !endText && (
                    <div>
                      <p className="text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-2 px-0.5">All Places</p>
                      <div className="grid grid-cols-5 gap-1">
                        {ALL_PLACE_PRESETS.map((p) => (
                          <button
                            key={p.label}
                            onClick={() => { setEndText(p.label); }}
                            className="flex flex-col items-center gap-1 py-2 rounded-xl hover:bg-white/6 transition-all duration-150 group"
                          >
                            <p.icon className={cn('w-4 h-4 transition-transform duration-150 group-hover:scale-110', p.color)} />
                            <span className="text-[9px] text-white/45 group-hover:text-white/80 font-medium text-center leading-tight">{p.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Route options */}
                  <div className="flex gap-1 flex-wrap">
                    {ROUTE_OPTS.map((o) => (
                      <button
                        key={o}
                        onClick={() => setRouteOpt(o)}
                        className={cn(
                          'px-3 h-7 rounded-lg text-[11px] font-medium transition-all duration-200',
                          routeOpt === o
                            ? 'bg-primary/20 text-primary border border-primary/30'
                            : 'bg-white/[0.04] text-white/40 border border-white/[0.06] hover:text-white/70',
                        )}
                      >
                        {o}
                      </button>
                    ))}
                  </div>

                  {/* Route info strip */}
                  <AnimatePresence>
                    {routeInfo && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="flex items-center gap-3 px-3 py-2 rounded-xl bg-primary/10 border border-primary/20"
                      >
                        <RouteIcon className="w-4 h-4 text-primary flex-shrink-0" />
                        <div className="flex gap-4 flex-1">
                          <span className="text-[12px] font-bold text-white">{routeInfo.distance}</span>
                          <span className="text-[12px] font-bold text-primary">{routeInfo.duration}</span>
                        </div>
                        <span className="text-[10px] text-white/40 font-medium">{routeOpt}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Go button */}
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
                    {loadingRoute ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Navigation className="w-4 h-4" />
                        {routeInfo ? 'Update Route' : 'Get Directions'}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {/* Recent searches (when empty) */}
                  {!startText && !endText && recentSearches.length > 0 && (
                    <div>
                      <p className="text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-1.5 px-0.5">Recent</p>
                      <div className="space-y-0.5">
                        {recentSearches.map((s) => (
                          <button
                            key={s}
                            onClick={() => setEndText(s)}
                            className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/5 text-left transition-colors group"
                          >
                            <Clock className="w-3.5 h-3.5 text-white/25 flex-shrink-0" />
                            <span className="text-[12px] text-white/55 group-hover:text-white/80 truncate">{s}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ── Right Controls ── */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <motion.button
          onClick={() => setMapMode((m) => (m === 'standard' ? 'satellite' : 'standard'))}
          className="w-11 h-11 rounded-full flex items-center justify-center border border-white/10 hover:bg-white/10 transition-colors"
          style={{ background: 'rgba(7,14,28,0.85)', backdropFilter: 'blur(16px)' }}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          title={mapMode === 'standard' ? 'Switch to satellite' : 'Switch to map'}
        >
          <Layers className="w-4.5 h-4.5 text-white/70" />
        </motion.button>
        <motion.button
          onClick={() => useCurrentLocation('start')}
          className="w-11 h-11 rounded-full flex items-center justify-center border border-white/10 hover:bg-primary/20 transition-colors"
          style={{ background: 'rgba(7,14,28,0.85)', backdropFilter: 'blur(16px)' }}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          title="My location"
        >
          <Crosshair className="w-4.5 h-4.5 text-primary/80" />
        </motion.button>
      </div>

      {/* ── Collapsed panel tab ── */}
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
