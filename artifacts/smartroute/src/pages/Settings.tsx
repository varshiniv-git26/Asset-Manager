import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Bell, Map as MapIcon, Car, Info, Volume2, Download,
  Trash2, ChevronRight, CheckCircle2, Shield, Moon,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const SETTINGS_KEY = 'smartroute_settings';

interface AppSettings {
  language: string; distanceUnit: 'mi' | 'km'; speedUnit: 'mph' | 'kmh';
  avoidTolls: boolean; avoidHighways: boolean; satelliteDefault: boolean;
  trafficAlerts: boolean; weatherWarnings: boolean; sosNotifications: boolean;
  soundEnabled: boolean; darkMode: boolean; dataSaver: boolean;
}

const DEFAULT: AppSettings = {
  language: 'en', distanceUnit: 'mi', speedUnit: 'mph',
  avoidTolls: false, avoidHighways: false, satelliteDefault: false,
  trafficAlerts: true, weatherWarnings: true, sosNotifications: true,
  soundEnabled: true, darkMode: true, dataSaver: false,
};

function load(): AppSettings {
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '') }; } catch { return DEFAULT; }
}

export default function Settings() {
  const { t, i18n } = useTranslation();
  const [settings, setSettings_] = useState<AppSettings>(load);
  const [saved, setSaved]        = useState(false);
  const [cleared, setCleared]    = useState(false);

  const set = <K extends keyof AppSettings>(key: K, val: AppSettings[K]) => {
    const next = { ...settings, [key]: val };
    setSettings_(next);
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch {}
    if (key === 'language') i18n.changeLanguage(val as string);
  };

  const saveAll = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };
  const clearCache = () => {
    ['smartroute_chat_history','smartroute_profile'].forEach(k => { try { localStorage.removeItem(k); } catch {} });
    setCleared(true); setTimeout(() => setCleared(false), 2500);
  };

  const SectionHeader = ({ icon: Icon, label, color }: { icon: React.ElementType; label: string; color: string }) => (
    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
      <Icon className={cn('w-4 h-4', color)} />{label}
    </h3>
  );

  const ToggleRow = ({ label, sub, checked, onChange }: { label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between py-3 border-b border-white/[0.05] last:border-0">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        {sub && <p className="text-xs text-white/40 mt-0.5">{sub}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} className="data-[state=checked]:bg-primary flex-shrink-0 ml-4" />
    </div>
  );

  return (
    <div className="w-full h-full p-4 md:p-6 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="max-w-3xl mx-auto space-y-5 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">{t('nav.settings') ?? 'Settings'}</h1>
            <p className="text-white/40 text-sm mt-0.5">Configure your SmartRoute experience</p>
          </div>
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {saved && (
                <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />Saved
                </motion.div>
              )}
            </AnimatePresence>
            <Button onClick={saveAll} className="h-9 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold">Save All</Button>
          </div>
        </div>

        {/* General */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-2xl p-5">
          <SectionHeader icon={Globe} label="General" color="text-primary" />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-white">Language</p><p className="text-xs text-white/40 mt-0.5">Interface language</p></div>
              <Select value={settings.language} onValueChange={v => set('language', v)}>
                <SelectTrigger className="w-44 bg-black/30 border-white/10 text-white h-10 rounded-xl text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0d1a2e] border-white/10 text-white">
                  <SelectItem value="en">🇺🇸 English (US)</SelectItem>
                  <SelectItem value="ta">🇮🇳 தமிழ் (Tamil)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="h-px bg-white/[0.05]" />
            <ToggleRow label="Dark Mode" sub="SmartRoute is always dark" checked={settings.darkMode} onChange={() => {}} />
            <ToggleRow label="Data Saver" sub="Reduce map tile quality to save mobile data" checked={settings.dataSaver} onChange={v => set('dataSaver', v)} />
          </div>
        </motion.div>

        {/* Navigation */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="glass-panel rounded-2xl p-5">
          <SectionHeader icon={MapIcon} label="Navigation" color="text-accent" />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-white">Distance Units</p><p className="text-xs text-white/40 mt-0.5">Displayed in maps and route cards</p></div>
              <Select value={settings.distanceUnit} onValueChange={v => set('distanceUnit', v as any)}>
                <SelectTrigger className="w-40 bg-black/30 border-white/10 text-white h-10 rounded-xl text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0d1a2e] border-white/10 text-white">
                  <SelectItem value="mi">Miles (mi)</SelectItem>
                  <SelectItem value="km">Kilometres (km)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="h-px bg-white/[0.05]" />
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-white">Speed Units</p><p className="text-xs text-white/40 mt-0.5">For navigation speed display</p></div>
              <Select value={settings.speedUnit} onValueChange={v => set('speedUnit', v as any)}>
                <SelectTrigger className="w-40 bg-black/30 border-white/10 text-white h-10 rounded-xl text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0d1a2e] border-white/10 text-white">
                  <SelectItem value="mph">Miles/hr (mph)</SelectItem>
                  <SelectItem value="kmh">Km/hr (km/h)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="h-px bg-white/[0.05]" />
            <ToggleRow label="Avoid Tolls" sub="Prioritise toll-free routes by default" checked={settings.avoidTolls} onChange={v => set('avoidTolls', v)} />
            <ToggleRow label="Avoid Highways" sub="Take scenic or local roads" checked={settings.avoidHighways} onChange={v => set('avoidHighways', v)} />
            <ToggleRow label="Satellite View by Default" sub="Open map in satellite mode" checked={settings.satelliteDefault} onChange={v => set('satelliteDefault', v)} />
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.13 }} className="glass-panel rounded-2xl p-5">
          <SectionHeader icon={Bell} label="Notifications" color="text-emerald-400" />
          <ToggleRow label="Traffic Alerts" sub="Notify about heavy traffic on your route" checked={settings.trafficAlerts} onChange={v => set('trafficAlerts', v)} />
          <ToggleRow label="Weather Warnings" sub="Alerts for hazardous driving conditions" checked={settings.weatherWarnings} onChange={v => set('weatherWarnings', v)} />
          <ToggleRow label="SOS & Emergency" sub="Critical safety notifications, always recommended" checked={settings.sosNotifications} onChange={v => set('sosNotifications', v)} />
          <ToggleRow label="Navigation Sound" sub="Audio turn-by-turn guidance" checked={settings.soundEnabled} onChange={v => set('soundEnabled', v)} />
        </motion.div>

        {/* Privacy & Data */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="glass-panel rounded-2xl p-5">
          <SectionHeader icon={Shield} label="Privacy & Data" color="text-purple-400" />
          <div className="space-y-2">
            {[
              { label: 'Export My Data', icon: Download, desc: 'Download all saved routes and trip history', action: () => {} },
              { label: 'Clear App Cache', icon: Trash2, desc: 'Remove cached chat history and profile data', action: clearCache, danger: true },
            ].map((item, i) => (
              <button key={i} onClick={item.action}
                className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left', item.danger ? 'bg-red-500/8 border-red-500/20 hover:bg-red-500/15' : 'bg-white/4 border-white/6 hover:bg-white/8 hover:border-white/12')}>
                <item.icon className={cn('w-4 h-4 flex-shrink-0', item.danger ? 'text-red-400' : 'text-white/50')} />
                <div className="flex-1">
                  <p className={cn('text-sm font-semibold', item.danger ? 'text-red-400' : 'text-white')}>{item.label}</p>
                  <p className="text-xs text-white/35 mt-0.5">{item.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20 flex-shrink-0" />
              </button>
            ))}
          </div>
          <AnimatePresence>
            {cleared && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />Cache cleared successfully
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <div className="flex items-center justify-between text-white/25 text-xs pb-4">
          <span className="flex items-center gap-1.5"><Info className="w-3.5 h-3.5" />SmartRoute AI v1.0.0 — Built on Replit</span>
          <button className="hover:text-white/60 transition-colors">Privacy Policy</button>
        </div>
      </div>
    </div>
  );
}
