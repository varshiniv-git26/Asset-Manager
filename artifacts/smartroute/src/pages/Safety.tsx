import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, AlertTriangle, Moon, Phone, MapPin, Navigation2, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { LeafletMap } from '@/components/Map';

export default function SafetyMode() {
  const [nightMode, setNightMode] = useState(false);
  const [safeRouting, setSafeRouting] = useState(true);

  // Mock map centered on an area with "safe zones"
  const sfCenter: [number, number] = [37.7749, -122.4194];

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#0A0F1C]">
      {/* Left Settings Panel */}
      <div className="w-full md:w-[450px] h-full glass-panel border-r border-white/5 z-10 flex flex-col shadow-2xl bg-[#0A0F1C]/90">
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              <ShieldAlert className="w-6 h-6 text-purple-400" />
            </div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Guardian</h1>
          </div>
          <p className="text-white/60 leading-relaxed">Prioritizing well-lit, well-traveled routes and avoiding high-risk zones.</p>
        </div>

        <div className="p-8 space-y-8 flex-1 overflow-y-auto scrollbar-none">
          {/* Toggles */}
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                  <Moon className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Night Safety Mode</h3>
                  <p className="text-xs text-white/50 mt-1">Sticks to main illuminated roads</p>
                </div>
              </div>
              <Switch checked={nightMode} onCheckedChange={setNightMode} className="data-[state=checked]:bg-purple-500" />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Navigation2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Avoid Unsafe Zones</h3>
                  <p className="text-xs text-white/50 mt-1">Routes around historical hotspots</p>
                </div>
              </div>
              <Switch checked={safeRouting} onCheckedChange={setSafeRouting} className="data-[state=checked]:bg-purple-500" />
            </div>
          </div>

          {/* Quick Contacts */}
          <div>
            <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-4">Emergency Contacts</h3>
            <div className="space-y-3">
              {[
                { name: 'Police / Emergency', number: '911', type: 'primary' },
                { name: 'Roadside Assistance', number: '1-800-AAA-HELP', type: 'secondary' },
              ].map(contact => (
                <Button key={contact.name} variant="outline" className="w-full h-14 justify-start bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-white rounded-xl">
                  <Phone className="w-5 h-5 mr-4 text-white/40" />
                  <div className="text-left flex-1">
                    <div className="font-medium text-sm">{contact.name}</div>
                    <div className="text-xs text-white/50">{contact.number}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Map/Dashboard */}
      <div className="flex-1 relative">
        <LeafletMap center={sfCenter} zoom={13} className={nightMode ? "filter saturate-50 contrast-125" : ""} />
        
        {/* Safety overlay gradients */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_50%,_rgba(10,15,28,0.8)_100%)] z-[400]" />

        <div className="absolute bottom-8 right-8 z-[500]">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-80 glass-panel rounded-3xl p-6 border border-purple-500/30 bg-[#0A0F1C]/90 shadow-[0_10px_40px_rgba(168,85,247,0.2)]"
          >
            <div className="flex items-center gap-3 mb-4">
              <Activity className="w-5 h-5 text-purple-400" />
              <h3 className="font-bold text-white">Area Status</h3>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-display font-bold text-emerald-400">Safe</span>
              <span className="text-white/50 font-medium mb-1">Zone</span>
            </div>
            <p className="text-sm text-white/60 mt-4 leading-relaxed">
              Current area has high visibility and active emergency services nearby.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
