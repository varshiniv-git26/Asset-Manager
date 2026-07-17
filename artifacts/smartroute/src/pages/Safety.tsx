import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert, AlertTriangle, Moon, Phone, Navigation2, Activity,
  Plus, X, UserPlus, Share2, FileWarning, CheckCircle2, MapPin,
  Loader2, Lock, Eye, Wifi,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { LeafletMap } from '@/components/Map';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'smartroute_safety';

interface Contact { id: string; name: string; phone: string; }

interface SafetyState {
  nightMode: boolean; safeRouting: boolean; shareLocation: boolean;
  contacts: Contact[];
}

function loadState(): SafetyState {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? ''); }
  catch { return { nightMode: false, safeRouting: true, shareLocation: false, contacts: [{ id: '1', name: 'Emergency', phone: '911' }] }; }
}

function scoreZone(lat: number, lon: number) {
  // Deterministic pseudo-score from coordinates
  const v = Math.abs(Math.sin(lat * 123.456 + lon * 78.9)) * 100;
  if (v > 75) return { label: 'Safe', color: 'text-emerald-400', bg: 'border-emerald-500/30 bg-emerald-500/10', score: Math.round(v) };
  if (v > 45) return { label: 'Moderate', color: 'text-amber-400', bg: 'border-amber-500/30 bg-amber-500/10', score: Math.round(v) };
  return { label: 'Caution', color: 'text-red-400', bg: 'border-red-500/30 bg-red-500/10', score: Math.round(v) };
}

export default function SafetyMode() {
  const [state, setState_]  = useState<SafetyState>(loadState);
  const [center, setCenter] = useState<[number,number]>([37.7749,-122.4194]);
  const [locating, setLocating] = useState(false);
  const [addingContact, setAddingContact] = useState(false);
  const [newContact, setNewContact]       = useState({ name: '', phone: '' });
  const [shareToast, setShareToast]       = useState(false);
  const [incidentToast, setIncidentToast] = useState(false);

  const setState = (s: SafetyState) => { setState_(s); try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {} };
  const update   = (patch: Partial<SafetyState>) => setState({ ...state, ...patch });

  useEffect(() => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(p => {
      setCenter([p.coords.latitude, p.coords.longitude]);
      setLocating(false);
    }, () => setLocating(false));
  }, []);

  const zone = scoreZone(center[0], center[1]);

  const addContact = () => {
    if (!newContact.name || !newContact.phone) return;
    update({ contacts: [...state.contacts, { id: Date.now().toString(), ...newContact }] });
    setNewContact({ name: '', phone: '' });
    setAddingContact(false);
  };
  const removeContact = (id: string) => update({ contacts: state.contacts.filter(c => c.id !== id) });

  const shareLocation = () => {
    if (navigator.share) {
      navigator.share({ title: 'My Location', text: `I'm at ${center[0].toFixed(5)}, ${center[1].toFixed(5)}`, url: `https://www.openstreetmap.org/?mlat=${center[0]}&mlon=${center[1]}` }).catch(() => {});
    } else {
      navigator.clipboard.writeText(`https://www.openstreetmap.org/?mlat=${center[0]}&mlon=${center[1]}`);
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2500);
  };

  const reportIncident = () => {
    setIncidentToast(true);
    setTimeout(() => setIncidentToast(false), 3000);
  };

  /* Safety markers around center */
  const safetyMarkers = [
    { lat: center[0] + 0.008, lng: center[1] - 0.005, color: '#3b82f6', id: 'police' },
    { lat: center[0] - 0.006, lng: center[1] + 0.009, color: '#ef4444', id: 'hospital' },
    { lat: center[0] + 0.002, lng: center[1] + 0.012, color: '#f59e0b', id: 'fire' },
    { lat: center[0], lng: center[1], color: '#a855f7', id: 'you' },
  ];

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#0A0F1C]">
      {/* Left panel */}
      <div className="w-full md:w-[420px] h-full flex flex-col border-r border-white/5 z-10 shadow-2xl overflow-y-auto scrollbar-none flex-shrink-0"
        style={{ background: 'rgba(7,14,28,0.97)' }}>
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.2)]">
              <ShieldAlert className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Guardian Mode</h1>
              <p className="text-xs text-white/40 mt-0.5">Intelligent safety routing & monitoring</p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-5 space-y-5 overflow-y-auto scrollbar-none">
          {/* Area status */}
          <div className={cn('p-4 rounded-2xl border', zone.bg)}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white/50 uppercase tracking-widest">Current Area</span>
              {locating && <Loader2 className="w-3.5 h-3.5 text-white/30 animate-spin" />}
            </div>
            <div className="flex items-end gap-2">
              <span className={cn('text-3xl font-black', zone.color)}>{zone.label}</span>
              <span className="text-white/40 text-sm mb-0.5">— {zone.score}/100</span>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className={cn('h-full rounded-full transition-all duration-700', zone.score > 75 ? 'bg-emerald-500' : zone.score > 45 ? 'bg-amber-500' : 'bg-red-500')}
                style={{ width: `${zone.score}%` }} />
            </div>
            <p className="text-xs text-white/40 mt-2 flex items-center gap-1">
              <MapPin className="w-3 h-3" />{center[0].toFixed(4)}, {center[1].toFixed(4)}
            </p>
          </div>

          {/* Safety toggles */}
          <div className="space-y-3">
            {[
              { key: 'nightMode' as const, icon: Moon, label: 'Night Safety Mode', desc: 'Stick to well-lit, busy roads', color: 'text-indigo-400', bg: 'bg-indigo-500/15' },
              { key: 'safeRouting' as const, icon: Navigation2, label: 'Avoid Unsafe Zones', desc: 'Route around historical hotspots', color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
              { key: 'shareLocation' as const, icon: Wifi, label: 'Live Location Sharing', desc: 'Let contacts see you in real-time', color: 'text-blue-400', bg: 'bg-blue-500/15' },
            ].map(t => (
              <div key={t.key} className="flex items-center justify-between p-4 rounded-xl bg-white/4 border border-white/5 hover:border-white/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={cn('w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0', t.bg)}>
                    <t.icon className={cn('w-4.5 h-4.5', t.color)} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white leading-snug">{t.label}</p>
                    <p className="text-xs text-white/35 mt-0.5">{t.desc}</p>
                  </div>
                </div>
                <Switch checked={state[t.key]} onCheckedChange={v => update({ [t.key]: v })} className="data-[state=checked]:bg-purple-500 flex-shrink-0 ml-3" />
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={shareLocation} variant="outline"
              className="h-11 border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl text-xs font-semibold">
              <Share2 className="w-3.5 h-3.5 mr-1.5" />Share Location
            </Button>
            <Button onClick={reportIncident} variant="outline"
              className="h-11 border-amber-500/25 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-xl text-xs font-semibold">
              <FileWarning className="w-3.5 h-3.5 mr-1.5" />Report Incident
            </Button>
          </div>

          {/* Toasts */}
          <AnimatePresence>
            {shareToast && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />Location link copied to clipboard
              </motion.div>
            )}
            {incidentToast && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />Incident reported — thank you for keeping roads safe
              </motion.div>
            )}
          </AnimatePresence>

          {/* Emergency contacts */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-semibold text-white/35 uppercase tracking-widest">Emergency Contacts</h3>
              <button onClick={() => setAddingContact(a => !a)}
                className="flex items-center gap-1 text-xs text-white/40 hover:text-primary transition-colors">
                {addingContact ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                {addingContact ? 'Cancel' : 'Add'}
              </button>
            </div>

            <AnimatePresence>
              {addingContact && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mb-3">
                  <div className="flex gap-2 p-3 rounded-xl bg-white/5 border border-white/10">
                    <Input value={newContact.name} onChange={e => setNewContact(n => ({ ...n, name: e.target.value }))} placeholder="Name"
                      className="flex-1 h-9 bg-white/5 border-white/10 text-white text-xs rounded-lg focus-visible:ring-primary placeholder:text-white/20" />
                    <Input value={newContact.phone} onChange={e => setNewContact(n => ({ ...n, phone: e.target.value }))} placeholder="Phone"
                      className="flex-1 h-9 bg-white/5 border-white/10 text-white text-xs rounded-lg focus-visible:ring-primary placeholder:text-white/20" />
                    <Button size="sm" onClick={addContact} disabled={!newContact.name || !newContact.phone}
                      className="h-9 w-9 p-0 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg border border-primary/25">
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              {state.contacts.map(c => (
                <div key={c.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/4 border border-white/5 hover:border-white/10 transition-colors group">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{c.name}</p>
                    <p className="text-xs text-white/40">{c.phone}</p>
                  </div>
                  <a href={`tel:${c.phone}`} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="sm" className="h-7 w-7 p-0 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30">
                      <Phone className="w-3 h-3" />
                    </Button>
                  </a>
                  {c.id !== '1' && (
                    <button onClick={() => removeContact(c.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-white/20 hover:text-red-400 ml-1">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <LeafletMap center={center} zoom={14} markers={safetyMarkers}
          className={state.nightMode ? 'filter saturate-50 contrast-110' : ''} />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_55%,_rgba(7,14,28,0.7)_100%)] z-[400]" />

        {/* Map legend */}
        <div className="absolute top-3 left-3 z-[500] glass-panel rounded-xl p-3 text-xs space-y-1.5" style={{ background: 'rgba(7,14,28,0.88)' }}>
          {[['#3b82f6','Police Station'],['#ef4444','Hospital'],['#f59e0b','Fire Station'],['#a855f7','You']].map(([col,lbl]) => (
            <div key={lbl} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full border-2 border-white/30" style={{ backgroundColor: col }} />
              <span className="text-white/50">{lbl}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
