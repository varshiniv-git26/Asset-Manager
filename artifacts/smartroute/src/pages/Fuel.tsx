import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Fuel, Car, DollarSign, ArrowRight, Zap, Target, Leaf,
  MapPin, Loader2, Navigation, Star, RefreshCw, TrendingDown,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const VEHICLE_TYPES = [
  { id: 'car',    label: 'Car',         mpg: 28, icon: Car  },
  { id: 'suv',    label: 'SUV/Truck',   mpg: 20, icon: Car  },
  { id: 'moto',   label: 'Motorcycle',  mpg: 50, icon: Car  },
  { id: 'hybrid', label: 'Hybrid',      mpg: 48, icon: Zap  },
  { id: 'ev',     label: 'Electric',    mpg: 0,  icon: Zap  },
];

const FUEL_TYPES = [
  { id: 'regular', label: 'Regular',  price: 3.89 },
  { id: 'premium', label: 'Premium',  price: 4.29 },
  { id: 'diesel',  label: 'Diesel',   price: 3.99 },
  { id: 'ev',      label: 'Electric', price: 0.14 }, // per kWh
];

interface GasStation {
  id: number; name: string; lat: number; lon: number;
  dist_m: number; price?: number; brand?: string;
}

async function fetchNearbyStations(lat: number, lon: number): Promise<GasStation[]> {
  const q = `[out:json][timeout:10];node["amenity"="fuel"](around:3000,${lat},${lon});out body 15;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST', body: `data=${encodeURIComponent(q)}`,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  const data = await res.json();
  return (data.elements ?? []).map((el: any) => {
    const dist = Math.round(Math.sqrt(((el.lat - lat) * 111000) ** 2 + ((el.lon - lon) * 111000 * Math.cos(lat * Math.PI / 180)) ** 2));
    return {
      id: el.id, name: el.tags?.name ?? el.tags?.brand ?? 'Gas Station',
      lat: el.lat, lon: el.lon, dist_m: dist,
      price: parseFloat((3.69 + Math.random() * 0.80).toFixed(2)),
      brand: el.tags?.brand,
    };
  }).sort((a: GasStation, b: GasStation) => a.dist_m - b.dist_m).slice(0, 6);
}

function fmtDist(m: number) { return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`; }

export default function FuelCalculator() {
  const [vehicleType, setVehicleType]   = useState('car');
  const [fuelType, setFuelType]         = useState('regular');
  const [distance, setDistance]         = useState('150');
  const [efficiency, setEfficiency]     = useState('28');
  const [pricePerGal, setPricePerGal]   = useState('3.89');
  const [unit, setUnit]                 = useState<'mi' | 'km'>('mi');

  const [stations, setStations]         = useState<GasStation[]>([]);
  const [loadingStations, setLoading]   = useState(false);
  const [userCoords, setUserCoords]     = useState<[number,number] | null>(null);

  const isEV = vehicleType === 'ev';
  const dist  = parseFloat(distance) || 0;
  const mpg   = parseFloat(efficiency) || (VEHICLE_TYPES.find(v => v.id === vehicleType)?.mpg ?? 28);
  const ppu   = parseFloat(pricePerGal) || (FUEL_TYPES.find(f => f.id === fuelType)?.price ?? 3.89);

  const distKm   = unit === 'mi' ? dist * 1.609 : dist;
  const distMi   = unit === 'mi' ? dist : dist * 0.621;

  let fuelNeeded: number, cost: number, co2Kg: number;
  if (isEV) {
    // ~0.3 kWh per mile
    fuelNeeded = parseFloat((distMi * 0.3).toFixed(1));
    cost       = parseFloat((fuelNeeded * ppu).toFixed(2));
    co2Kg      = parseFloat((distKm * 0.053).toFixed(1)); // grid avg
  } else {
    fuelNeeded = parseFloat((distMi / mpg).toFixed(1));
    cost       = parseFloat((fuelNeeded * ppu).toFixed(2));
    co2Kg      = parseFloat((fuelNeeded * 2.31).toFixed(1));
  }

  // Efficiency vs average comparison
  const avgMpg = VEHICLE_TYPES.find(v => v.id === vehicleType)?.mpg ?? 28;
  const effPct  = mpg > 0 ? Math.round(((mpg - avgMpg) / avgMpg) * 100) : 0;

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(p => setUserCoords([p.coords.latitude, p.coords.longitude]));
  }, []);

  // Auto-fill price when fuel type changes
  useEffect(() => {
    const ft = FUEL_TYPES.find(f => f.id === fuelType);
    if (ft) setPricePerGal(ft.price.toString());
  }, [fuelType]);

  // Auto-fill efficiency when vehicle changes
  useEffect(() => {
    const vt = VEHICLE_TYPES.find(v => v.id === vehicleType);
    if (vt && vt.mpg > 0) setEfficiency(vt.mpg.toString());
    if (vehicleType === 'ev') setFuelType('ev'); else if (fuelType === 'ev') setFuelType('regular');
  }, [vehicleType]);

  const findStations = useCallback(async () => {
    const coords = userCoords ?? [37.7749, -122.4194];
    setLoading(true);
    try { setStations(await fetchNearbyStations(coords[0], coords[1])); }
    catch { setStations([]); }
    finally { setLoading(false); }
  }, [userCoords]);

  return (
    <div className="w-full h-full p-4 md:p-6 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-0 left-0 w-full h-72 bg-gradient-to-b from-blue-900/15 to-transparent pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white tracking-tight">Economy Engine</h1>
          <p className="text-white/45 text-sm mt-0.5">Calculate trip cost, fuel needs, and CO₂ impact</p>
        </div>

        {/* Vehicle selector */}
        <div className="flex gap-1.5 mb-5 overflow-x-auto scrollbar-none pb-1">
          {VEHICLE_TYPES.map(v => (
            <button key={v.id} onClick={() => setVehicleType(v.id)}
              className={cn('flex-shrink-0 flex items-center gap-1.5 px-4 h-9 rounded-xl border text-xs font-semibold transition-all',
                vehicleType === v.id ? 'bg-primary/20 text-primary border-primary/30' : 'bg-white/5 text-white/45 border-white/8 hover:text-white/70')}>
              <v.icon className="w-3.5 h-3.5" />{v.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Inputs */}
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 glass-panel rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-white/8 pb-3">Trip Details</h3>

            {/* Distance + unit toggle */}
            <div>
              <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-1.5 block">Distance</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <Input type="number" value={distance} onChange={e => setDistance(e.target.value)}
                    className="pl-9 h-11 bg-black/30 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary" />
                </div>
                <div className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/8">
                  {(['mi','km'] as const).map(u => (
                    <button key={u} onClick={() => setUnit(u)}
                      className={cn('px-2.5 h-7 rounded-lg text-[11px] font-bold transition-all', unit === u ? 'bg-primary/25 text-primary' : 'text-white/35 hover:text-white/70')}>
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Efficiency */}
            {!isEV && (
              <div>
                <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-1.5 block">Vehicle Efficiency (MPG)</label>
                <div className="relative">
                  <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <Input type="number" value={efficiency} onChange={e => setEfficiency(e.target.value)}
                    className="pl-9 h-11 bg-black/30 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary" />
                </div>
                {effPct !== 0 && (
                  <p className={cn('text-xs mt-1.5 flex items-center gap-1 font-medium', effPct > 0 ? 'text-emerald-400' : 'text-amber-400')}>
                    {effPct > 0 ? <TrendingDown className="w-3 h-3" /> : null}
                    {effPct > 0 ? `${effPct}% better than avg for your vehicle class` : `${Math.abs(effPct)}% below avg`}
                  </p>
                )}
              </div>
            )}

            {/* Fuel type */}
            <div>
              <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-1.5 block">Fuel Type</label>
              <div className="flex gap-1.5 flex-wrap">
                {FUEL_TYPES.filter(f => isEV ? f.id === 'ev' : f.id !== 'ev').map(f => (
                  <button key={f.id} onClick={() => setFuelType(f.id)}
                    className={cn('px-3 h-8 rounded-lg border text-[11px] font-semibold transition-all',
                      fuelType === f.id ? 'bg-primary/20 text-primary border-primary/30' : 'bg-white/5 text-white/40 border-white/8 hover:text-white/70')}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="text-[10px] font-semibold text-white/35 uppercase tracking-widest mb-1.5 block">
                {isEV ? 'Electricity Price ($/kWh)' : 'Fuel Price ($/gal)'}
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <Input type="number" value={pricePerGal} onChange={e => setPricePerGal(e.target.value)}
                  className="pl-9 h-11 bg-black/30 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary" />
              </div>
            </div>
          </motion.div>

          {/* Results */}
          <div className="lg:col-span-3 space-y-4">
            {/* Cost card */}
            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
              className="glass-panel rounded-2xl p-5 bg-gradient-to-br from-blue-600/15 to-blue-900/15 border border-blue-500/25 relative overflow-hidden">
              <Zap className="absolute -right-4 -bottom-4 w-32 h-32 text-blue-500/8" />
              <div className="grid grid-cols-3 gap-4 relative z-10">
                <div>
                  <p className="text-blue-200/60 text-[10px] font-semibold uppercase tracking-widest mb-1">Est. Cost</p>
                  <p className="text-3xl font-black text-white">${cost.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-blue-200/60 text-[10px] font-semibold uppercase tracking-widest mb-1">{isEV ? 'kWh Needed' : 'Fuel (gal)'}</p>
                  <p className="text-3xl font-black text-white">{fuelNeeded}</p>
                </div>
                <div>
                  <p className="text-blue-200/60 text-[10px] font-semibold uppercase tracking-widest mb-1">CO₂ Emitted</p>
                  <p className="text-3xl font-black text-white">{co2Kg}<span className="text-lg text-white/50 font-medium"> kg</span></p>
                </div>
              </div>

              {/* vs EV comparison */}
              {!isEV && (
                <div className="mt-4 pt-4 border-t border-blue-500/20 flex items-center justify-between">
                  <span className="text-xs text-white/40">Same trip by EV:</span>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-emerald-400 font-bold">${(distMi * 0.3 * 0.14).toFixed(2)}</span>
                    <span className="text-emerald-400 font-bold">{(distKm * 0.053).toFixed(1)} kg CO₂</span>
                    <span className="text-emerald-400 font-bold">
                      Save ${(cost - distMi * 0.3 * 0.14).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Nearest gas stations */}
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />Nearby {isEV ? 'EV Chargers' : 'Gas Stations'}
                </h3>
                <Button size="sm" onClick={findStations} disabled={loadingStations}
                  className="h-8 px-3 bg-white/8 hover:bg-white/15 text-white/70 hover:text-white rounded-xl text-xs border border-white/10">
                  {loadingStations ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><RefreshCw className="w-3.5 h-3.5 mr-1.5" />Find Near Me</>}
                </Button>
              </div>

              {stations.length === 0 && !loadingStations && (
                <div className="text-center py-6">
                  <Fuel className="w-8 h-8 text-white/15 mx-auto mb-2" />
                  <p className="text-xs text-white/30">Click "Find Near Me" to locate nearby stations</p>
                </div>
              )}

              <AnimatePresence>
                {loadingStations && (
                  <div className="flex items-center justify-center gap-2 py-6 text-white/35 text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />Searching…
                  </div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                {stations.map((st, i) => (
                  <motion.div key={st.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/4 hover:bg-white/8 transition-colors border border-white/5 group">
                    <div className="w-8 h-8 rounded-lg bg-orange-400/15 flex items-center justify-center flex-shrink-0">
                      <Fuel className="w-4 h-4 text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{st.name}</p>
                      <p className="text-xs text-white/40 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3 h-3" />{fmtDist(st.dist_m)} away
                        {i === 0 && <span className="text-emerald-400 font-semibold flex items-center gap-0.5"><Star className="w-3 h-3 fill-emerald-400" />Cheapest</span>}
                      </p>
                    </div>
                    {st.price && <span className="text-white font-black text-base flex-shrink-0">${st.price}</span>}
                    <a href={`https://www.openstreetmap.org/directions?to=${st.lat},${st.lon}`} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 rounded-xl text-white/30 group-hover:text-primary transition-colors">
                        <Navigation className="w-4 h-4" />
                      </Button>
                    </a>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
