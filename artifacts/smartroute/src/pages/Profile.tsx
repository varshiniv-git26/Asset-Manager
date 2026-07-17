import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Car, LogOut, Bell, Settings2, Edit3,
  Save, X, Camera, Route as RouteIcon, Clock,
  Trophy, Star, CheckCircle2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const PROFILE_KEY = 'smartroute_profile';

interface ProfileData {
  firstName: string; lastName: string; phone: string;
  defaultVehicle: string; notifications: boolean;
  tripsCount: number; totalKm: number; savedRoutes: number;
}

function loadProfile(user: any): ProfileData {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY) ?? ''); }
  catch {
    const name = user?.displayName?.split(' ') ?? ['Driver', ''];
    return { firstName: name[0] ?? 'Driver', lastName: name[1] ?? '', phone: '', defaultVehicle: 'ev', notifications: true, tripsCount: 42, totalKm: 1245, savedRoutes: 8 };
  }
}

const VEHICLES = [
  { id: 'ev',  label: 'Electric Sedan',  sub: 'Default vehicle' },
  { id: 'suv', label: 'Gas SUV',         sub: 'Secondary' },
  { id: 'moto',label: 'Motorcycle',      sub: 'Weekend' },
];

const ACHIEVEMENTS = [
  { icon: '🏆', label: 'First 100 km',    unlocked: true  },
  { icon: '⚡', label: 'EV Champion',      unlocked: true  },
  { icon: '🌿', label: 'Eco Driver',       unlocked: true  },
  { icon: '🗺️', label: '50 Trips',         unlocked: true  },
  { icon: '🚀', label: '1000 km Club',     unlocked: false },
  { icon: '🌙', label: 'Night Rider',      unlocked: false },
];

export default function Profile() {
  const { user, signOut } = useAuth();
  const [profile, setProfile_] = useState<ProfileData>(() => loadProfile(user));
  const [editing, setEditing]  = useState(false);
  const [draft, setDraft]      = useState<ProfileData>(profile);
  const [saved, setSaved]      = useState(false);

  const setProfile = (p: ProfileData) => { setProfile_(p); try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch {}; };

  const initials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase() || 'D';

  const startEdit = () => { setDraft(profile); setEditing(true); };
  const cancelEdit = () => setEditing(false);
  const saveEdit = () => { setProfile(draft); setEditing(false); setSaved(true); setTimeout(() => setSaved(false), 2500); };

  const STATS = [
    { icon: RouteIcon, label: 'Total Trips',  value: profile.tripsCount, color: 'text-primary' },
    { icon: Clock,     label: 'Distance',     value: `${profile.totalKm} km`, color: 'text-emerald-400' },
    { icon: Star,      label: 'Saved Routes', value: profile.savedRoutes, color: 'text-amber-400' },
  ];

  return (
    <div className="w-full h-full p-4 md:p-6 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-4xl mx-auto space-y-5 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Driver Profile</h1>
            <p className="text-white/40 text-sm mt-0.5">Manage your identity and preferences</p>
          </div>
          <AnimatePresence>
            {saved && (
              <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />Saved!
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Identity card */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl p-6 flex flex-col items-center text-center">
            {/* Avatar */}
            <div className="relative mb-4">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/40 to-violet-600/40 border-2 border-white/10 flex items-center justify-center overflow-hidden shadow-xl">
                {user?.photoURL
                  ? <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                  : <span className="text-3xl font-black text-white">{initials}</span>
                }
              </div>
              <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center shadow-lg hover:scale-105 transition-transform">
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <h2 className="text-lg font-bold text-white mb-0.5">{profile.firstName} {profile.lastName}</h2>
            <p className="text-white/40 text-xs mb-5">{user?.email ?? 'demo@smartroute.ai'}</p>

            {/* Stats */}
            <div className="w-full space-y-2 mb-5">
              {STATS.map(s => (
                <div key={s.label} className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/4 border border-white/5">
                  <div className="flex items-center gap-2">
                    <s.icon className={cn('w-3.5 h-3.5', s.color)} />
                    <span className="text-white/50 text-xs">{s.label}</span>
                  </div>
                  <span className="text-white text-sm font-bold">{s.value}</span>
                </div>
              ))}
            </div>

            <div className="w-full space-y-2">
              <div className="flex justify-between items-center px-3 py-2 rounded-xl bg-white/4 border border-white/5">
                <span className="text-white/40 text-xs">Status</span>
                <span className="text-emerald-400 text-xs font-bold flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Active</span>
              </div>
              <div className="flex justify-between items-center px-3 py-2 rounded-xl bg-white/4 border border-white/5">
                <span className="text-white/40 text-xs">Pro Member</span>
                <span className="text-primary text-xs font-bold">✓ Active</span>
              </div>
            </div>

            <Button variant="outline" onClick={() => signOut()}
              className="w-full mt-5 h-10 border-white/10 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl text-sm">
              <LogOut className="w-4 h-4 mr-2" />Sign Out
            </Button>
          </motion.div>

          {/* Edit form */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="md:col-span-2 glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-white/8 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Settings2 className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-base font-bold text-white">Personal Information</h3>
              </div>
              {!editing
                ? <Button size="sm" onClick={startEdit} className="h-8 px-3 bg-white/8 hover:bg-white/15 text-white/70 hover:text-white rounded-xl text-xs border border-white/10"><Edit3 className="w-3.5 h-3.5 mr-1.5" />Edit</Button>
                : <div className="flex gap-1.5">
                    <Button size="sm" onClick={cancelEdit} variant="ghost" className="h-8 px-3 text-white/50 hover:text-white rounded-xl text-xs"><X className="w-3.5 h-3.5 mr-1.5" />Cancel</Button>
                    <Button size="sm" onClick={saveEdit} className="h-8 px-3 bg-primary/20 text-primary hover:bg-primary/30 rounded-xl text-xs border border-primary/25"><Save className="w-3.5 h-3.5 mr-1.5" />Save</Button>
                  </div>
              }
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-1.5 block">First Name</label>
                  <Input value={editing ? draft.firstName : profile.firstName} onChange={e => setDraft(d => ({ ...d, firstName: e.target.value }))} readOnly={!editing}
                    className={cn('h-10 bg-white/5 border-white/8 text-white text-sm rounded-xl focus-visible:ring-primary', !editing && 'cursor-default opacity-70')} />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-1.5 block">Last Name</label>
                  <Input value={editing ? draft.lastName : profile.lastName} onChange={e => setDraft(d => ({ ...d, lastName: e.target.value }))} readOnly={!editing}
                    className={cn('h-10 bg-white/5 border-white/8 text-white text-sm rounded-xl focus-visible:ring-primary', !editing && 'cursor-default opacity-70')} />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-1.5 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
                  <Input value={user?.email ?? 'demo@smartroute.ai'} readOnly className="pl-9 h-10 bg-white/4 border-white/6 text-white/50 text-sm rounded-xl cursor-not-allowed" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-1.5 block">Phone</label>
                <Input value={editing ? draft.phone : profile.phone} onChange={e => setDraft(d => ({ ...d, phone: e.target.value }))} readOnly={!editing}
                  placeholder="Add phone number" type="tel"
                  className={cn('h-10 bg-white/5 border-white/8 text-white text-sm rounded-xl focus-visible:ring-primary placeholder:text-white/20', !editing && 'cursor-default opacity-70')} />
              </div>

              {/* Vehicle prefs */}
              <div className="pt-4 border-t border-white/8">
                <h4 className="text-sm font-bold text-white mb-3">Vehicle Preferences</h4>
                <div className="grid grid-cols-3 gap-2">
                  {VEHICLES.map(v => {
                    const active = editing ? draft.defaultVehicle === v.id : profile.defaultVehicle === v.id;
                    return (
                      <button key={v.id} onClick={() => editing && setDraft(d => ({ ...d, defaultVehicle: v.id }))}
                        disabled={!editing}
                        className={cn('p-3 rounded-xl border text-left transition-all', active ? 'border-primary/40 bg-primary/15' : 'border-white/8 bg-white/4 hover:bg-white/8', !editing && 'cursor-default')}>
                        <Car className={cn('w-5 h-5 mb-1.5', active ? 'text-primary' : 'text-white/35')} />
                        <p className={cn('text-xs font-bold', active ? 'text-white' : 'text-white/60')}>{v.label}</p>
                        <p className={cn('text-[10px]', active ? 'text-primary/70' : 'text-white/30')}>{v.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Achievements</h3>
            <span className="ml-auto text-xs text-white/30">{ACHIEVEMENTS.filter(a => a.unlocked).length}/{ACHIEVEMENTS.length} unlocked</span>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {ACHIEVEMENTS.map((a, i) => (
              <div key={i} className={cn('flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all', a.unlocked ? 'bg-amber-500/10 border-amber-500/25' : 'bg-white/4 border-white/6 opacity-40')}>
                <span className="text-2xl">{a.icon}</span>
                <span className={cn('text-[10px] font-semibold leading-tight', a.unlocked ? 'text-white/80' : 'text-white/30')}>{a.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
