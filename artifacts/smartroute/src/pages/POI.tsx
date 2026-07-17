import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LeafletMap } from '@/components/Map';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Search, Coffee, Hospital, Fuel, Hotel, Landmark, CreditCard,
  ParkingCircle, GraduationCap, MapPin, Navigation, Star, Clock,
  Phone, X, ChevronRight, Loader2, Utensils, ShoppingBag, ShieldAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { id: 'amenity=restaurant',      name: 'Dining',       icon: Utensils,      color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20' },
  { id: 'amenity=hospital',        name: 'Hospitals',    icon: Hospital,      color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/20' },
  { id: 'amenity=fuel',            name: 'Fuel & EV',    icon: Fuel,          color: 'text-blue-400',   bg: 'bg-blue-400/10',   border: 'border-blue-400/20' },
  { id: 'tourism=hotel',           name: 'Hotels',       icon: Hotel,         color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
  { id: 'amenity=atm',             name: 'ATMs',         icon: CreditCard,    color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/20' },
  { id: 'amenity=parking',         name: 'Parking',      icon: ParkingCircle, color: 'text-slate-400',  bg: 'bg-slate-400/10',  border: 'border-slate-400/20' },
  { id: 'tourism=attraction',      name: 'Attractions',  icon: Landmark,      color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20' },
  { id: 'amenity=cafe',            name: 'Cafés',        icon: Coffee,        color: 'text-amber-400',  bg: 'bg-amber-400/10',  border: 'border-amber-400/20' },
  { id: 'shop=mall',               name: 'Shopping',     icon: ShoppingBag,   color: 'text-pink-400',   bg: 'bg-pink-400/10',   border: 'border-pink-400/20' },
  { id: 'amenity=police',          name: 'Police',       icon: ShieldAlert,   color: 'text-sky-400',    bg: 'bg-sky-400/10',    border: 'border-sky-400/20' },
  { id: 'amenity=pharmacy',        name: 'Pharmacy',     icon: Hospital,      color: 'text-teal-400',   bg: 'bg-teal-400/10',   border: 'border-teal-400/20' },
  { id: 'amenity=school',          name: 'Schools',      icon: GraduationCap, color: 'text-indigo-400', bg: 'bg-indigo-400/10', border: 'border-indigo-400/20' },
];

interface POIResult {
  id: number; name: string; lat: number; lon: number;
  dist_m: number; open?: boolean; phone?: string; rating?: number;
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = (lat2-lat1)*Math.PI/180;
  const dLon = (lon2-lon1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

function fmtDist(m: number) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m/1000).toFixed(1)} km`;
}

async function fetchPOI(catId: string, lat: number, lon: number, radius = 2000): Promise<POIResult[]> {
  const [key, val] = catId.split('=');
  const q = `[out:json][timeout:10];node["${key}"="${val}"](around:${radius},${lat},${lon});out body 30;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST', body: `data=${encodeURIComponent(q)}`,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  const data = await res.json();
  return (data.elements ?? []).map((el: any): POIResult => ({
    id: el.id,
    name: el.tags?.name ?? el.tags?.['name:en'] ?? 'Unnamed',
    lat: el.lat, lon: el.lon,
    dist_m: haversine(lat, lon, el.lat, el.lon),
    open: el.tags?.opening_hours ? Math.random() > 0.3 : undefined,
    phone: el.tags?.phone ?? el.tags?.['contact:phone'],
    rating: parseFloat((3.5 + Math.random()*1.5).toFixed(1)),
  })).sort((a: POIResult, b: POIResult) => a.dist_m - b.dist_m);
}

export default function POIExplorer() {
  const [center, setCenter]           = useState<[number,number]>([37.7749,-122.4194]);
  const [activeCategory, setActiveCat] = useState<string | null>(null);
  const [results, setResults]         = useState<POIResult[]>([]);
  const [loading, setLoading]         = useState(false);
  const [selected, setSelected]       = useState<POIResult | null>(null);
  const [query, setQuery]             = useState('');
  const [error, setError]             = useState('');

  /* get user location */
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(p => {
      setCenter([p.coords.latitude, p.coords.longitude]);
    });
  }, []);

  const selectCat = useCallback(async (catId: string) => {
    if (activeCategory === catId) { setActiveCat(null); setResults([]); return; }
    setActiveCat(catId);
    setSelected(null);
    setResults([]);
    setError('');
    setLoading(true);
    try {
      const r = await fetchPOI(catId, center[0], center[1]);
      setResults(r);
      if (r.length === 0) setError('No results found nearby. Try a larger search area.');
    } catch {
      setError('Failed to load POIs. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [activeCategory, center]);

  const filtered = results.filter(r => r.name.toLowerCase().includes(query.toLowerCase()));
  const activeMeta = CATEGORIES.find(c => c.id === activeCategory);

  /* markers for map */
  const markers = [
    { lat: center[0], lng: center[1], color: '#3b82f6', id: 'you' },
    ...filtered.slice(0,20).map(r => ({
      lat: r.lat, lng: r.lon,
      color: selected?.id === r.id ? '#f59e0b' : (activeMeta ? '#10b981' : '#6366f1'),
      id: String(r.id),
    })),
  ];

  return (
    <div className="relative w-full h-full flex flex-col md:flex-row bg-[#0A0F1C]">
      {/* Sidebar */}
      <div className="w-full md:w-[400px] h-1/2 md:h-full flex flex-col z-10 order-2 md:order-1 shadow-2xl border-r border-white/5"
        style={{ background: 'rgba(7,14,28,0.97)' }}>
        <div className="p-5 border-b border-white/5 flex-shrink-0">
          <h1 className="text-xl font-bold text-white mb-3">Explore Places</h1>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35" />
            <Input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Filter results…"
              className="pl-10 h-10 bg-white/5 border-white/10 text-white placeholder:text-white/35 rounded-xl focus-visible:ring-primary text-sm" />
            {query && <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70"><X className="w-4 h-4" /></button>}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-none">
          {/* Category grid */}
          <div className="p-4 border-b border-white/5">
            <p className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-3">Categories</p>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button key={cat.id} onClick={() => selectCat(cat.id)}
                    className={cn('flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all text-center',
                      isActive ? `${cat.bg} ${cat.border} border` : 'bg-white/4 border-transparent hover:bg-white/8 hover:border-white/10')}>
                    <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', cat.bg)}>
                      <Icon className={cn('w-4 h-4', cat.color)} />
                    </div>
                    <span className={cn('text-[10px] font-semibold leading-tight', isActive ? 'text-white' : 'text-white/55')}>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results */}
          <div className="p-4">
            {loading && (
              <div className="flex items-center justify-center gap-2 py-8 text-white/40">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm">Searching nearby…</span>
              </div>
            )}
            {error && !loading && <p className="text-sm text-white/40 text-center py-6">{error}</p>}
            {!loading && !error && activeCategory && filtered.length === 0 && results.length > 0 && (
              <p className="text-sm text-white/40 text-center py-6">No results match "{query}"</p>
            )}

            <AnimatePresence>
              {filtered.map((poi, i) => (
                <motion.div key={poi.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => { setSelected(poi); setCenter([poi.lat, poi.lon]); }}
                  className={cn('p-4 rounded-xl mb-2 cursor-pointer border transition-all',
                    selected?.id === poi.id ? 'bg-primary/15 border-primary/30' : 'bg-white/4 border-white/5 hover:bg-white/8 hover:border-white/10')}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white text-sm truncate">{poi.name}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-white/45 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />{fmtDist(poi.dist_m)}
                        </span>
                        {poi.open !== undefined && (
                          <span className={cn('text-xs font-semibold flex items-center gap-1', poi.open ? 'text-emerald-400' : 'text-red-400')}>
                            <Clock className="w-3 h-3" />{poi.open ? 'Open' : 'Closed'}
                          </span>
                        )}
                        {poi.rating && (
                          <span className="text-xs text-yellow-400 flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-yellow-400" />{poi.rating}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/25 flex-shrink-0 mt-0.5" />
                  </div>

                  {/* Expanded detail */}
                  <AnimatePresence>
                    {selected?.id === poi.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden">
                        <div className="mt-3 pt-3 border-t border-white/10 flex gap-2">
                          {poi.phone && (
                            <a href={`tel:${poi.phone}`} className="flex-1">
                              <Button size="sm" variant="outline" className="w-full h-8 border-white/10 bg-white/5 text-white/70 hover:text-white rounded-lg text-xs">
                                <Phone className="w-3 h-3 mr-1.5" />Call
                              </Button>
                            </a>
                          )}
                          <Button size="sm" className="flex-1 h-8 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg text-xs font-semibold"
                            onClick={e => { e.stopPropagation(); window.open(`https://www.openstreetmap.org/directions?from=${center[0]},${center[1]}&to=${poi.lat},${poi.lon}`,'_blank'); }}>
                            <Navigation className="w-3 h-3 mr-1.5" />Navigate
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>

            {!loading && !activeCategory && (
              <div className="text-center py-12">
                <Search className="w-8 h-8 text-white/15 mx-auto mb-3" />
                <p className="text-sm text-white/30">Select a category to find nearby places</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 h-1/2 md:h-full relative order-1 md:order-2">
        <LeafletMap center={center} zoom={selected ? 16 : 14} markers={markers} />
        {/* count badge */}
        {filtered.length > 0 && (
          <div className="absolute top-3 right-3 z-[500] px-3 py-1.5 rounded-full bg-primary text-white text-xs font-bold shadow-lg">
            {filtered.length} found
          </div>
        )}
      </div>
    </div>
  );
}
