import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Moon, Bell, Shield, Map as MapIcon, Car, Info } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from 'react-i18next';

export default function Settings() {
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('language', lng);
  };

  return (
    <div className="w-full h-full p-4 md:p-8 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="max-w-4xl mx-auto space-y-8 relative z-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">{t('nav.settings')}</h1>
          <p className="text-white/60 mt-1">Configure your SmartRoute experience.</p>
        </div>

        <div className="space-y-6">
          {/* General Settings */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-3xl p-6 bg-white/5">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" /> General
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Language</div>
                  <div className="text-sm text-white/50">Interface language</div>
                </div>
                <Select value={i18n.language} onValueChange={changeLanguage}>
                  <SelectTrigger className="w-[180px] bg-black/40 border-white/10 text-white h-12 rounded-xl">
                    <SelectValue placeholder="Select Language" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0F1C] border-white/10 text-white">
                    <SelectItem value="en">English (US)</SelectItem>
                    <SelectItem value="ta">தமிழ் (Tamil)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="h-px bg-white/5 w-full" />
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Dark Mode</div>
                  <div className="text-sm text-white/50">SmartRoute is dark by default</div>
                </div>
                <Switch checked={true} disabled className="data-[state=checked]:bg-primary opacity-50" />
              </div>
            </div>
          </motion.div>

          {/* Navigation Preferences */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel rounded-3xl p-6 bg-white/5">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-accent" /> Navigation
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Distance Units</div>
                  <div className="text-sm text-white/50">Miles or Kilometers</div>
                </div>
                <Select defaultValue="mi">
                  <SelectTrigger className="w-[180px] bg-black/40 border-white/10 text-white h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0A0F1C] border-white/10 text-white">
                    <SelectItem value="mi">Miles (mi)</SelectItem>
                    <SelectItem value="km">Kilometers (km)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="h-px bg-white/5 w-full" />
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Avoid Tolls</div>
                  <div className="text-sm text-white/50">Prioritize toll-free routes</div>
                </div>
                <Switch className="data-[state=checked]:bg-accent" />
              </div>
              <div className="h-px bg-white/5 w-full" />
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Avoid Highways</div>
                  <div className="text-sm text-white/50">Take scenic/local routes</div>
                </div>
                <Switch className="data-[state=checked]:bg-accent" />
              </div>
            </div>
          </motion.div>

          {/* Notifications */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel rounded-3xl p-6 bg-white/5">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-400" /> Notifications
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Traffic Alerts</div>
                  <div className="text-sm text-white/50">Push notifications for heavy traffic</div>
                </div>
                <Switch checked={true} className="data-[state=checked]:bg-emerald-500" />
              </div>
              <div className="h-px bg-white/5 w-full" />
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Weather Warnings</div>
                  <div className="text-sm text-white/50">Alerts for extreme conditions</div>
                </div>
                <Switch checked={true} className="data-[state=checked]:bg-emerald-500" />
              </div>
            </div>
          </motion.div>

          <div className="pt-4 flex justify-between items-center text-white/40 text-sm">
            <span>SmartRoute OS v1.0.0</span>
            <Button variant="link" className="text-white/40 hover:text-white">Privacy Policy</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
