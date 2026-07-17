import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bookmark, MapPin, Navigation, Trash2, Clock, Plus, Search,
  X, Route as RouteIcon, Star, Tag, ChevronDown, CheckCircle2,
  Edit3, Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'smartroute_saved_routes';

interface SavedRoute {
  id: string; name: string; origin: string; destination: string;
  distKm: number; durationMin: number; vehicle: string;
  tags: string[]; saved: number; favourite: boolean;
}

const SEED_ROUTES: SavedRoute[] = [
  { id: '1', name: 'Home to Office', origin: '123 Oak Ave', destination: 'Downtown HQ Tower', distKm: 19.8, durationMin: 28, vehicle: 'car', tags: ['Commute', 'Daily'], saved: Date.now() - 86400000 * 3, favourite: true },
  { id: '2', name: 'Weekend Cabin', origin: 'Home', destination: 'Lake Tahoe, CA', distKm: 295, durationMin: 195, vehicle: 'car', tags: ['Leisure', 'Scenic'], saved: Date.now() - 86400000 * 10, favourite: false },
  { id: '3', name: 'Airport Run', origin: 'Home', destination: 'SFO Terminal 2', distKm: 38.7, durationMin: 35, vehicle: 'car', tags: ['Travel'], saved: Date.now() - 86400000, favourite: false },
];

function loadRoutes(): SavedRoute[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '') || SEED_ROUTES; } catch { return SEED_ROUTES; }
}
function saveRoutes(routes: SavedRoute[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(routes)); } catch {}
}

const TAG_COLORS: Record<string, string> = {
  Commute: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
  Daily:   'bg-sky-500/15 text-sky-400 border-sky-500/25',
  Leisure: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  Scenic:  'bg-amber-500/15 text-amber-400 border-amber-500/25',
  Travel:  'bg-purple-500/15 text-purple-400 border-purple-500/25',
};

export default function SavedRoutes() {
  const [routes, setRoutes]   = useState<SavedRoute[]>(loadRoutes);
  const [query, setQuery]     = useState('');
  const [sort, setSort]       = useState<'recent' | 'distance' | 'duration'>('recent');
  const [adding, setAdding]   = useState(false);
  const [delConfirm, setDelConfirm] = useState<string | null>(null);
  const [saved, setSaved]     = useState<string | null>(null);

  // New route form
  const [form, setForm] = useState({ name: '', origin: '', destination: '', tags: '' });

  const persist = (r: SavedRoute[]) => { setRoutes(r); saveRoutes(r); };

  const filtered = routes
    .filter(r => r.name.toLowerCase().includes(query.toLowerCase()) || r.origin.toLowerCase().includes(query.toLowerCase()) || r.destination.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === 'recent' ? b.saved - a.saved : sort === 'distance' ? a.distKm - b.distKm : a.durationMin - b.durationMin);

  const addRoute = () => {
    if (!form.name || !form.origin || !form.destination) return;
    const r: SavedRoute = {
      id: Date.now().toString(), name: form.name, origin: form.origin, destination: form.destination,
      distKm: parseFloat((5 + Math.random() * 100).toFixed(1)),
      durationMin: Math.round(10 + Math.random() * 90),
      vehicle: 'car',
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      saved: Date.now(), favourite: false,
    };
    persist([r, ...routes]);
    setForm({ name: '', origin: '', destination: '', tags: '' });
    setAdding(false);
    setSaved(r.id);
    setTimeout(() => setSaved(null), 2500);
  };

  const toggleFav = (id: string) => persist(routes.map(r => r.id === id ? { ...r, favourite: !r.favourite } : r));
  const deleteRoute = (id: string) => { persist(routes.filter(r => r.id !== id)); setDelConfirm(null); };

  const fmtDur = (min: number) => min >= 60 ? `${Math.floor(min/60)}h ${min%60}m` : `${min} min`;
  const fmtDate = (ts: number) => new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });

  return (
    <div className="w-full h-full p-4 md:p-6 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Saved Routes</h1>
            <p className="text-white/45 text-sm mt-0.5">{routes.length} route{routes.length !== 1 ? 's' : ''} saved</p>
          </div>
          <Button onClick={() => setAdding(a => !a)}
            className="h-10 px-5 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm shadow-lg shadow-primary/20">
            {adding ? <X className="w-4 h-4 mr-1.5" /> : <Plus className="w-4 h-4 mr-1.5" />}
            {adding ? 'Cancel' : 'Save New Route'}
          </Button>
        </div>

        {/* Add form */}
        <AnimatePresence>
          {adding && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-5">
              <div className="glass-panel rounded-2xl p-5 border border-primary/25 bg-primary/5">
                <h3 className="text-sm font-bold text-white mb-4">New Route Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Route name (e.g. Morning Commute)"
                    className="h-10 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/25" />
                  <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="Tags, comma separated"
                    className="h-10 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/25" />
                  <Input value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} placeholder="Starting point"
                    className="h-10 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/25" />
                  <Input value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} placeholder="Destination"
                    className="h-10 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/25" />
                </div>
                <Button onClick={addRoute} disabled={!form.name || !form.origin || !form.destination}
                  className="h-10 px-6 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-bold">
                  <Save className="w-3.5 h-3.5 mr-1.5" /> Save Route
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Saved toast */}
        <AnimatePresence>
          {saved && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Route saved successfully!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search + sort */}
        <div className="flex gap-2 mb-5 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search routes…"
              className="pl-9 h-10 bg-white/5 border-white/10 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/25" />
            {query && <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"><X className="w-3.5 h-3.5" /></button>}
          </div>
          <div className="flex gap-1.5">
            {([['recent','Recent'],['distance','Distance'],['duration','Duration']] as const).map(([k,l]) => (
              <button key={k} onClick={() => setSort(k)}
                className={cn('px-3 h-10 rounded-xl text-xs font-semibold transition-all border',
                  sort === k ? 'bg-primary/20 text-primary border-primary/30' : 'bg-white/5 text-white/40 border-white/8 hover:text-white/70')}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Route cards */}
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <RouteIcon className="w-10 h-10 text-white/10 mx-auto mb-3" />
            <p className="text-white/35 text-sm">No routes found. Save your first route above.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((route, i) => (
              <motion.div key={route.id}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.05 }}
                className="glass-panel rounded-2xl overflow-hidden group hover:border-white/15 transition-all border border-white/[0.06]">
                {/* Header strip */}
                <div className="h-1.5 w-full bg-gradient-to-r from-primary via-violet-500 to-emerald-500 opacity-60 group-hover:opacity-100 transition-opacity" />

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="font-bold text-white text-sm leading-snug">{route.name}</h3>
                    <button onClick={() => toggleFav(route.id)} className={cn('flex-shrink-0 mt-0.5 transition-colors', route.favourite ? 'text-yellow-400' : 'text-white/20 hover:text-yellow-400')}>
                      <Star className={cn('w-4 h-4', route.favourite && 'fill-yellow-400')} />
                    </button>
                  </div>

                  {/* Origin → Dest */}
                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full border-2 border-primary flex-shrink-0" />
                      <p className="text-xs text-white/55 truncate">{route.origin}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                      <p className="text-xs text-white/55 truncate">{route.destination}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-3 mb-3 text-xs text-white/45">
                    <span className="flex items-center gap-1"><Navigation className="w-3 h-3" />{route.distKm} km</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{fmtDur(route.durationMin)}</span>
                    <span className="ml-auto">{fmtDate(route.saved)}</span>
                  </div>

                  {/* Tags */}
                  {route.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {route.tags.map(tag => (
                        <span key={tag} className={cn('px-2 py-0.5 rounded-md text-[10px] font-semibold border', TAG_COLORS[tag] ?? 'bg-white/8 text-white/45 border-white/10')}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-white/8">
                    {delConfirm === route.id ? (
                      <>
                        <span className="text-xs text-red-400 flex-1">Delete?</span>
                        <Button size="sm" onClick={() => deleteRoute(route.id)} className="h-7 px-3 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs border border-red-500/25">Yes</Button>
                        <Button size="sm" variant="ghost" onClick={() => setDelConfirm(null)} className="h-7 px-2 text-white/40 hover:text-white rounded-lg text-xs">No</Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => setDelConfirm(route.id)} className="h-7 w-7 p-0 text-white/25 hover:text-red-400 hover:bg-red-500/10 rounded-lg">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="sm" className="flex-1 h-7 bg-primary/15 text-primary hover:bg-primary/25 rounded-lg text-xs font-bold border border-primary/20">
                          <Navigation className="w-3 h-3 mr-1.5" />Start
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
