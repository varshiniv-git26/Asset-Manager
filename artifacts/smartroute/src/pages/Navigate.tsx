import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LeafletMap } from '@/components/Map';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Navigation, ArrowRight, ArrowUp, ArrowLeft, BellRing,
  MapPin, Clock, ChevronUp, ChevronDown, RotateCcw,
  AlertTriangle, Volume2, VolumeX, Compass, Wifi, WifiOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/* ── Turn-by-turn steps (mock progression) ──────────────────────── */
const STEPS = [
  { dist: '500 ft', instruction: 'Keep right onto US-101 N', toward: 'Golden Gate Bridge', icon: ArrowRight, rotate: '-rotate-45', lanes: [false, false, true, true] },
  { dist: '1.2 mi',  instruction: 'Take exit 435B toward Marina Blvd', toward: 'Marina District', icon: ArrowRight, rotate: 'rotate-0',   lanes: [false, true, false, false] },
  { dist: '0.4 mi',  instruction: 'Turn left onto Marina Blvd', toward: 'Fisherman\'s Wharf', icon: ArrowLeft, rotate: 'rotate-0',  lanes: [true, false, false, false] },
  { dist: '800 ft',  instruction: 'Turn right onto Laguna St',  toward: 'Destination',     icon: ArrowRight, rotate: 'rotate-0',  lanes: [false, false, true, false] },
  { dist: '200 ft',  instruction: 'Arrive at destination',       toward: '',                icon: MapPin,    rotate: 'rotate-0',  lanes: [] },
];

const MOCK_ROUTE: [number,number][] = [
  [37.7749,-122.4194],[37.7800,-122.4150],[37.7850,-122.4100],
  [37.7900,-122.4050],[37.7950,-122.3980],[37.8010,-122.3920],
];

function haversine(a: [number,number], b: [number,number]) {
  const R = 6371000;
  const dLat = (b[0]-a[0]) * Math.PI/180;
  const dLon = (b[1]-a[1]) * Math.PI/180;
  const s = Math.sin(dLat/2)**2 + Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1-s));
}

export default function ActiveNavigation() {
  const [pos, setPos]           = useState<[number,number]>([37.7749,-122.4194]);
  const [speed, setSpeed]       = useState(0);
  const [limit]                 = useState(65);
  const [stepIdx, setStepIdx]   = useState(0);
  const [elapsed, setElapsed]   = useState(0);        // seconds since start
  const [muted, setMuted]       = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [gpsOk, setGpsOk]       = useState(false);
  const [ended, setEnded]       = useState(false);
  const [speedAlert, setSpeedAlert] = useState(false);

  const prevPos  = useRef<[number,number] | null>(null);
  const prevTime = useRef<number | null>(null);
  const watchId  = useRef<number | null>(null);

  /* ── GPS watch ── */
  useEffect(() => {
    if (!navigator.geolocation) return;
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        const now = Date.now();
        const cur: [number,number] = [p.coords.latitude, p.coords.longitude];
        setPos(cur);
        setGpsOk(true);
        if (prevPos.current && prevTime.current) {
          const dist = haversine(prevPos.current, cur);
          const dt   = (now - prevTime.current) / 1000;
          if (dt > 0) setSpeed(Math.round((dist / dt) * 2.237)); // m/s → mph
        }
        prevPos.current  = cur;
        prevTime.current = now;
      },
      () => setGpsOk(false),
      { enableHighAccuracy: true, maximumAge: 2000 },
    );
    return () => { if (watchId.current) navigator.geolocation.clearWatch(watchId.current); };
  }, []);

  /* ── Simulate position along mock route when no GPS ── */
  useEffect(() => {
    if (gpsOk) return;
    let i = 0;
    const id = setInterval(() => {
      if (i < MOCK_ROUTE.length - 1) {
        i++;
        setPos(MOCK_ROUTE[i]);
        setSpeed(Math.round(45 + Math.random() * 25));
      }
    }, 3000);
    return () => clearInterval(id);
  }, [gpsOk]);

  /* ── Elapsed timer ── */
  useEffect(() => {
    if (ended) return;
    const id = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(id);
  }, [ended]);

  /* ── Speed alert ── */
  useEffect(() => {
    if (speed > limit + 5) { setSpeedAlert(true); setTimeout(() => setSpeedAlert(false), 2000); }
  }, [speed, limit]);

  /* ── Auto-advance step every 12s ── */
  useEffect(() => {
    if (ended) return;
    const id = setInterval(() => {
      setStepIdx(s => { if (s < STEPS.length - 1) return s + 1; setEnded(true); return s; });
    }, 12000);
    return () => clearInterval(id);
  }, [ended]);

  const step    = STEPS[stepIdx];
  const StepIcon = step.icon;
  const totalMin  = 47;
  const remMin    = Math.max(0, totalMin - Math.floor(elapsed / 60));
  const remDist   = (42 - (stepIdx / STEPS.length) * 42).toFixed(1);
  const progress  = Math.min(100, (stepIdx / (STEPS.length - 1)) * 100);

  const fmtTime = (s: number) => `${Math.floor(s/3600).toString().padStart(2,'0')}:${Math.floor((s%3600)/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  return (
    <div className="relative w-full h-full flex flex-col bg-black overflow-hidden">
      {/* Map */}
      <div className="absolute inset-0 z-0">
        <LeafletMap center={pos} zoom={17} route={MOCK_ROUTE}
          markers={[{ lat: pos[0], lng: pos[1], color: '#3b82f6', id: 'you' },
                    { lat: MOCK_ROUTE[MOCK_ROUTE.length-1][0], lng: MOCK_ROUTE[MOCK_ROUTE.length-1][1], color: '#10b981', id: 'dest' }]} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40 pointer-events-none z-[400]" />
      </div>

      {/* Speed alert overlay */}
      <AnimatePresence>
        {speedAlert && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-[600] pointer-events-none border-4 border-red-500/80 rounded-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-600/90 rounded-2xl px-6 py-3 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-white" />
              <span className="text-white font-bold text-lg">Speed Limit {limit} mph</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GPS / Mute status bar */}
      <div className="absolute top-4 right-4 z-[500] flex gap-2">
        <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold', gpsOk ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30')}>
          {gpsOk ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          {gpsOk ? 'GPS Live' : 'Simulated'}
        </div>
        <button onClick={() => setMuted(m => !m)}
          className="w-9 h-9 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors">
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Elapsed timer */}
      <div className="absolute top-4 left-4 z-[500]">
        <div className="px-3 py-1.5 rounded-full bg-black/60 border border-white/10 text-white/70 font-mono text-sm flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {fmtTime(elapsed)}
        </div>
      </div>

      {/* Main turn instruction */}
      <div className="absolute top-14 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-[620px] z-[500]">
        <AnimatePresence mode="wait">
          <motion.div key={stepIdx}
            initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="glass-panel rounded-3xl p-5 border-t-2 border-t-primary/60 shadow-2xl"
            style={{ background: 'rgba(7,14,28,0.93)', backdropFilter: 'blur(20px)' }}
          >
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 flex-shrink-0">
                <StepIcon className={cn('w-10 h-10 text-primary', step.rotate)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-3xl font-black text-white tracking-tight">{step.dist}</span>
                </div>
                <p className="text-[17px] text-white font-semibold leading-tight">{step.instruction}</p>
                {step.toward && <p className="text-sm text-primary/80 mt-1 flex items-center gap-1"><Compass className="w-3 h-3" /> {step.toward}</p>}
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => setStepIdx(s => Math.max(0, s-1))} disabled={stepIdx===0} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 disabled:opacity-20 transition-colors"><ChevronUp className="w-4 h-4" /></button>
                <button onClick={() => setStepIdx(s => Math.min(STEPS.length-1, s+1))} disabled={stepIdx===STEPS.length-1} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 disabled:opacity-20 transition-colors"><ChevronDown className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Lane guidance */}
            {step.lanes.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/8 flex justify-center gap-2">
                {step.lanes.map((active, i) => (
                  <div key={i} className={cn('w-9 h-11 border-2 rounded-lg flex items-end justify-center pb-1 transition-all', active ? 'border-primary bg-primary/20' : 'border-white/15 bg-white/4')}>
                    <ArrowUp className={cn('w-5 h-5', active ? 'text-primary' : 'text-white/20')} />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Next step preview */}
      {stepIdx < STEPS.length - 2 && (
        <div className="absolute top-[calc(14rem+3.5rem)] left-4 md:left-1/2 md:-translate-x-1/2 md:w-[620px] z-[490]">
          <div className="glass-panel rounded-xl px-4 py-2.5 flex items-center gap-3 border border-white/8" style={{ background: 'rgba(7,14,28,0.80)' }}>
            <span className="text-[10px] text-white/30 font-semibold uppercase tracking-widest">Then</span>
            <span className="text-sm text-white/70">{STEPS[stepIdx+1].dist} — {STEPS[stepIdx+1].instruction}</span>
          </div>
        </div>
      )}

      {/* Speed + limit (left) */}
      <div className="absolute bottom-40 left-4 z-[500] flex flex-col gap-3">
        <motion.div
          animate={{ borderColor: speed > limit + 5 ? 'rgb(239,68,68)' : 'rgba(255,255,255,0.12)' }}
          className="w-20 h-20 rounded-full glass-panel flex flex-col items-center justify-center border-2 shadow-xl"
        >
          <span className={cn('text-2xl font-black leading-none', speed > limit + 5 ? 'text-red-400' : 'text-white')}>{gpsOk ? speed : 65}</span>
          <span className="text-[10px] uppercase text-white/50 font-bold mt-0.5">mph</span>
        </motion.div>
        <div className="w-20 h-20 rounded-xl bg-white flex flex-col items-center justify-center border-4 border-red-600 shadow-xl">
          <span className="text-[9px] uppercase text-black font-black tracking-tighter text-center leading-none">Speed<br/>Limit</span>
          <span className="text-2xl font-black text-black leading-none mt-0.5">{limit}</span>
        </div>
      </div>

      {/* Arrival modal */}
      <AnimatePresence>
        {ended && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-[700] flex items-center justify-center p-4"
            style={{ background: 'rgba(7,14,28,0.80)', backdropFilter: 'blur(8px)' }}>
            <div className="glass-panel rounded-3xl p-10 max-w-sm w-full text-center border border-emerald-500/30">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center mx-auto mb-5">
                <MapPin className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-3xl font-black text-white mb-2">Arrived!</h2>
              <p className="text-white/60 mb-6">You reached your destination in {fmtTime(elapsed)}.</p>
              <Button onClick={() => { setEnded(false); setStepIdx(0); setElapsed(0); }} className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold">
                <RotateCcw className="w-4 h-4 mr-2" /> Start New Trip
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 z-[500]">
        <motion.div className="glass-panel rounded-t-3xl p-5" style={{ background: 'rgba(7,14,28,0.93)', backdropFilter: 'blur(20px)' }}
          initial={{ y: 100 }} animate={{ y: 0 }}>
          <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4" />

          {/* Progress bar */}
          <div className="mb-4 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-primary to-emerald-500 rounded-full"
              animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} />
          </div>

          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl font-black text-emerald-400">{remMin} min</span>
              </div>
              <div className="flex gap-4 text-white/50 font-medium text-sm">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />
                  {(() => { const d = new Date(); d.setMinutes(d.getMinutes()+remMin); return d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); })()}
                </span>
                <span>{remDist} mi remaining</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10">
                <BellRing className="w-5 h-5" />
              </Button>
              <Button onClick={() => setEnded(true)} className="h-12 px-6 rounded-full bg-destructive hover:bg-destructive/90 text-white font-bold shadow-lg shadow-destructive/20">
                End
              </Button>
            </div>
          </div>

          {/* Step list mini */}
          <div className="mt-4 pt-3 border-t border-white/8 flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
            {STEPS.map((s, i) => (
              <button key={i} onClick={() => setStepIdx(i)}
                className={cn('flex-shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all', i === stepIdx ? 'bg-primary/25 text-primary border border-primary/30' : i < stepIdx ? 'bg-white/5 text-white/30' : 'bg-white/5 text-white/50 hover:bg-white/10')}>
                {i + 1}. {s.dist}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
