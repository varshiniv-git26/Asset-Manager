import React, { useState } from 'react';
import { LeafletMap } from '@/components/Map';
import { motion } from 'framer-motion';
import { Navigation, ArrowRight, BellRing, MapPin, Gauge, Clock, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ActiveNavigation() {
  // Mock route and state for the premium UI
  const [speed] = useState(65);
  const [limit] = useState(70);
  const [eta] = useState('2:45 PM');
  const [remainingTime] = useState('45 min');
  const [remainingDist] = useState('42 mi');

  const sfCenter: [number, number] = [37.7749, -122.4194];
  const mockRoute: [number, number][] = [
    [37.7749, -122.4194],
    [37.7849, -122.4094],
    [37.7949, -122.3994]
  ];

  return (
    <div className="relative w-full h-full flex flex-col bg-black">
      {/* Base Map tilted for 3D navigation feel if possible, but Leaflet is 2D, so we rely on UI overlay */}
      <div className="absolute inset-0 z-0 opacity-80">
        <LeafletMap 
          center={sfCenter} 
          zoom={16} 
          route={mockRoute}
          markers={[{ lat: sfCenter[0], lng: sfCenter[1], color: '#3b82f6' }]} // Current pos
        />
        {/* Navigation overlay gradient to dim map and highlight route */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none z-[400]" />
      </div>

      {/* Top Main Turn Instruction Panel */}
      <div className="absolute top-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-[600px] z-10">
        <motion.div 
          className="glass-panel rounded-3xl p-6 border-t border-t-primary/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-[#0A0F1C]/90"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
        >
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30">
              <ArrowRight className="w-10 h-10 text-primary -rotate-45" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-white tracking-tight">500</span>
                <span className="text-xl text-white/60 font-medium">ft</span>
              </div>
              <p className="text-2xl text-white font-medium mt-1">Keep right onto US-101 N</p>
              <div className="flex gap-2 mt-3">
                <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-white/70 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Towards Golden Gate
                </span>
              </div>
            </div>
          </div>

          {/* Lane Guidance */}
          <div className="mt-6 pt-4 border-t border-white/10 flex justify-center gap-2">
            {[1,2,3,4].map((lane, i) => (
              <div key={lane} className={`w-8 h-12 border-2 rounded ${i >= 2 ? 'border-primary bg-primary/20' : 'border-white/20 bg-white/5'} flex items-center justify-center`}>
                <ArrowRight className={`w-5 h-5 -rotate-90 ${i >= 2 ? 'text-primary' : 'text-white/20'}`} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Speed & Limit (Tesla style bottom left) */}
      <div className="absolute bottom-32 left-4 md:bottom-8 md:left-8 z-10 flex flex-col gap-4">
        <motion.div 
          className="w-20 h-20 rounded-full glass-panel flex flex-col items-center justify-center border-white/20 shadow-xl"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="text-2xl font-bold text-white leading-none">{speed}</span>
          <span className="text-[10px] uppercase text-white/50 font-bold mt-1">MPH</span>
        </motion.div>
        
        <div className="w-20 h-20 rounded-xl bg-white flex flex-col items-center justify-center border-4 border-red-600 shadow-xl">
          <span className="text-xs uppercase text-black font-bold tracking-tighter">Speed<br/>Limit</span>
          <span className="text-3xl font-bold text-black leading-none mt-1">{limit}</span>
        </div>
      </div>

      {/* Bottom Route Summary Panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        <motion.div 
          className="glass-panel rounded-t-3xl md:rounded-3xl md:mb-8 md:mx-auto md:w-[700px] border-b-0 md:border-b p-6"
          initial={{ y: 100 }}
          animate={{ y: 0 }}
        >
          <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-6 md:hidden" />
          
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-emerald-400">{remainingTime}</span>
              </div>
              <div className="flex gap-4 mt-2 text-white/60 font-medium">
                <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {eta}</span>
                <span>{remainingDist}</span>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button variant="ghost" size="icon" className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10">
                <BellRing className="w-6 h-6" />
              </Button>
              <Button className="h-14 px-8 rounded-full bg-destructive hover:bg-destructive/90 text-white font-bold tracking-wide shadow-lg shadow-destructive/20 text-lg">
                End
              </Button>
            </div>
          </div>

          <div className="mt-6 h-2 bg-white/10 rounded-full overflow-hidden flex">
            <div className="h-full bg-emerald-500 w-[60%]" />
            <div className="h-full bg-yellow-500 w-[10%]" />
            <div className="h-full bg-primary w-[30%]" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
