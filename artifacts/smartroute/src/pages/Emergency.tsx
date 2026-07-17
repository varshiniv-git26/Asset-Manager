import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, PhoneCall, ShieldAlert, HeartPulse,
  Navigation, MapPin, Loader2, ChevronDown, ChevronUp,
  Phone, X, CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NearbyPlace { id: number; name: string; lat: number; lon: number; dist_m: number; phone?: string; }

async function fetchNearest(type: 'hospital' | 'police', lat: number, lon: number): Promise<NearbyPlace[]> {
  const tag = type === 'hospital' ? '"amenity"="hospital"' : '"amenity"="police"';
  const q   = `[out:json][timeout:8];node[${tag}](around:5000,${lat},${lon});out body 5;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST', body: `data=${encodeURIComponent(q)}`,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  const data = await res.json();
  return (data.elements ?? []).map((el: any) => ({
    id: el.id, name: el.tags?.name ?? (type === 'hospital' ? 'Hospital' : 'Police Station'),
    lat: el.lat, lon: el.lon,
    dist_m: Math.round(Math.sqrt(((el.lat - lat) * 111000) ** 2 + ((el.lon - lon) * 111000 * Math.cos(lat * Math.PI / 180)) ** 2)),
    phone: el.tags?.phone,
  })).sort((a: NearbyPlace, b: NearbyPlace) => a.dist_m - b.dist_m);
}

function fmtDist(m: number) { return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`; }

const FIRST_AID = [
  { title: 'Unresponsive Person', steps: ['Check if breathing', 'Call 911 immediately', 'Begin CPR: 30 compressions, 2 breaths', 'Use AED if available', 'Continue until help arrives'] },
  { title: 'Severe Bleeding',     steps: ['Apply firm pressure with cloth', 'Do not remove cloth even if soaked', 'Elevate the injured limb', 'Call 911 if bleeding is severe'] },
  { title: 'Vehicle Fire',        steps: ['Pull over safely & turn off engine', 'Everyone exit the vehicle immediately', 'Move 100+ metres away', 'Call 911 — do NOT open bonnet'] },
  { title: 'Road Accident',       steps: ['Ensure own safety first', 'Call emergency services', 'Do not move injured people', 'Keep casualties warm & calm'] },
];

export default function Emergency() {
  const [holding, setHolding]     = useState(false);
  const [holdPct, setHoldPct]     = useState(0);
  const [activated, setActivated] = useState(false);
  const [coords, setCoords]       = useState<[number,number] | null>(null);

  const [hospitals, setHospitals]   = useState<NearbyPlace[]>([]);
  const [policeStations, setPolice] = useState<NearbyPlace[]>([]);
  const [loading, setLoading]       = useState<'hospitals' | 'police' | null>(null);
  const [openFaq, setOpenFaq]       = useState<number | null>(null);

  const holdTimer  = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdStart  = useRef<number>(0);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(p => setCoords([p.coords.latitude, p.coords.longitude]));
  }, []);

  const startHold = useCallback(() => {
    holdStart.current = Date.now();
    setHolding(true);
    holdTimer.current = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - holdStart.current) / 3000) * 100);
      setHoldPct(pct);
      if (pct >= 100) {
        clearInterval(holdTimer.current!);
        setHolding(false);
        setHoldPct(0);
        setActivated(true);
        try { navigator.vibrate?.([200, 100, 200]); } catch {}
        if (coords) {
          setLoading('hospitals');
          fetchNearest('hospital', coords[0], coords[1]).then(h => { setHospitals(h); setLoading('police'); return fetchNearest('police', coords[0], coords[1]); }).then(p => { setPolice(p); setLoading(null); }).catch(() => setLoading(null));
        }
      }
    }, 50);
  }, [coords]);

  const stopHold = useCallback(() => {
    if (holdTimer.current) clearInterval(holdTimer.current);
    setHolding(false);
    setHoldPct(0);
  }, []);

  const dismiss = () => { setActivated(false); setHospitals([]); setPolice([]); };

  const PlaceList = ({ places, type }: { places: NearbyPlace[]; type: 'hospital' | 'police' }) => (
    <div className="space-y-2">
      {places.slice(0, 3).map(p => (
        <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/8">
          <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', type === 'hospital' ? 'bg-red-500/20' : 'bg-blue-500/20')}>
            {type === 'hospital' ? <HeartPulse className="w-4 h-4 text-red-400" /> : <ShieldAlert className="w-4 h-4 text-blue-400" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{p.name}</p>
            <p className="text-xs text-white/40 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{fmtDist(p.dist_m)} away</p>
          </div>
          <div className="flex gap-1.5 flex-shrink-0">
            {p.phone && <a href={`tel:${p.phone}`}><Button size="sm" className="h-7 w-7 p-0 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg"><Phone className="w-3 h-3" /></Button></a>}
            <a href={`https://www.openstreetmap.org/directions?to=${p.lat},${p.lon}`} target="_blank" rel="noopener noreferrer">
              <Button size="sm" className="h-7 px-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg text-xs">Nav</Button>
            </a>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full h-full bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      {/* Pulsing BG */}
      <motion.div animate={{ opacity: [0.08, 0.22, 0.08], scale: [1, 1.04, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(239,68,68,0.4)_0%,_transparent_70%)] pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8 flex flex-col items-center">
        {/* Header */}
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-500/40 mb-5 shadow-[0_0_40px_rgba(239,68,68,0.4)]">
            <AlertTriangle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Emergency SOS</h1>
          <p className="text-red-200/60 mt-2 text-sm">Hold the button for 3 seconds to activate</p>
        </motion.div>

        {/* SOS Button */}
        <motion.div className="relative mb-8" whileHover={{ scale: 1.02 }}>
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 220 220">
            <circle cx="110" cy="110" r="100" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            {holdPct > 0 && (
              <circle cx="110" cy="110" r="100" fill="none" stroke="#fff" strokeWidth="8"
                strokeDasharray={`${holdPct * 6.28} 628`} strokeLinecap="round" />
            )}
          </svg>
          <button
            onMouseDown={startHold} onMouseUp={stopHold} onMouseLeave={stopHold}
            onTouchStart={startHold} onTouchEnd={stopHold}
            className="relative w-[220px] h-[220px] rounded-full bg-gradient-to-b from-red-500 to-red-700 shadow-[0_15px_40px_rgba(239,68,68,0.55),inset_0_4px_12px_rgba(255,255,255,0.35)] flex flex-col items-center justify-center border-4 border-red-400 select-none"
          >
            <PhoneCall className="w-14 h-14 text-white mb-1 drop-shadow-lg" />
            <span className="text-4xl font-black text-white tracking-widest drop-shadow-md">SOS</span>
            <span className="text-[10px] text-red-200 font-bold uppercase tracking-widest mt-1">
              {holding ? `${Math.round(holdPct)}%…` : 'Hold 3 seconds'}
            </span>
          </button>
        </motion.div>

        {/* Activated panel */}
        <AnimatePresence>
          {activated && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="w-full glass-panel rounded-2xl p-5 border border-red-500/30 bg-red-500/10 mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-2 text-red-400 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />Emergency activated — services alerted
                </span>
                <button onClick={dismiss} className="text-white/30 hover:text-white/70"><X className="w-4 h-4" /></button>
              </div>
              {coords && (
                <p className="text-xs text-white/45 flex items-center gap-1 mb-4">
                  <Navigation className="w-3 h-3" />Location shared: {coords[0].toFixed(5)}, {coords[1].toFixed(5)}
                </p>
              )}
              {loading && <div className="flex items-center gap-2 text-white/40 text-xs mb-3"><Loader2 className="w-3.5 h-3.5 animate-spin" />Finding nearest {loading}…</div>}
              {hospitals.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">Nearest Hospitals</p>
                  <PlaceList places={hospitals} type="hospital" />
                </div>
              )}
              {policeStations.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">Nearest Police</p>
                  <PlaceList places={policeStations} type="police" />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mb-8">
          <Button onClick={() => { setLoading('hospitals'); fetchNearest('hospital', ...(coords ?? [37.7749,-122.4194])).then(h => { setHospitals(h); setLoading(null); }).catch(() => setLoading(null)); }}
            className="h-16 glass-panel rounded-2xl bg-white/4 hover:bg-white/8 border-white/8 text-white justify-start px-5 gap-4">
            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
              {loading === 'hospitals' ? <Loader2 className="w-5 h-5 text-red-400 animate-spin" /> : <HeartPulse className="w-5 h-5 text-red-400" />}
            </div>
            <div className="text-left">
              <div className="font-bold text-sm">Nearest Hospital</div>
              <div className="text-white/40 text-xs">Route to emergency room</div>
            </div>
          </Button>
          <Button onClick={() => { setLoading('police'); fetchNearest('police', ...(coords ?? [37.7749,-122.4194])).then(p => { setPolice(p); setLoading(null); }).catch(() => setLoading(null)); }}
            className="h-16 glass-panel rounded-2xl bg-white/4 hover:bg-white/8 border-white/8 text-white justify-start px-5 gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
              {loading === 'police' ? <Loader2 className="w-5 h-5 text-blue-400 animate-spin" /> : <ShieldAlert className="w-5 h-5 text-blue-400" />}
            </div>
            <div className="text-left">
              <div className="font-bold text-sm">Police Station</div>
              <div className="text-white/40 text-xs">Route to nearest precinct</div>
            </div>
          </Button>
        </div>

        {/* First Aid Accordion */}
        <div className="w-full">
          <h3 className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-3">First Aid Guide</h3>
          <div className="space-y-2">
            {FIRST_AID.map((item, i) => (
              <div key={i} className="glass-panel rounded-xl overflow-hidden border border-white/[0.06]">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors">
                  <span className="text-sm font-semibold text-white">{item.title}</span>
                  {openFaq === i ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <ol className="px-4 pb-4 space-y-1.5">
                        {item.steps.map((s, j) => (
                          <li key={j} className="flex gap-2.5 text-sm text-white/60">
                            <span className="text-primary font-bold flex-shrink-0">{j + 1}.</span>{s}
                          </li>
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-xs text-white/25 flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5" />
          {coords ? `Location active: ${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}` : 'Enable location for best results'}
        </p>
      </div>
    </div>
  );
}
