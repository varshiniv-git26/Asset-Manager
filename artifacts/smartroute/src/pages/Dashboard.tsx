import React, { useState } from 'react';
import { Search, Navigation, Compass, Layers, Car, Zap, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LeafletMap } from '@/components/Map';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const [searchFocused, setSearchFocused] = useState(false);
  const [mapMode, setMapMode] = useState<'standard' | 'satellite'>('standard');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock center for demo
  const sfCenter: [number, number] = [37.7749, -122.4194];

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Map Layer */}
      <div className="absolute inset-0 z-0">
        <LeafletMap 
          center={sfCenter} 
          zoom={14} 
          isSatellite={mapMode === 'satellite'} 
        />
      </div>

      {/* Top Glass Search Panel */}
      <div className="absolute top-4 left-4 right-4 md:left-8 md:w-[400px] z-10">
        <motion.div 
          className="glass-panel rounded-2xl overflow-hidden flex flex-col"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="p-4 flex items-center gap-3 border-b border-white/5">
            <Search className="w-5 h-5 text-white/50" />
            <Input 
              placeholder="Search destination..." 
              className="border-0 bg-transparent text-white placeholder:text-white/40 focus-visible:ring-0 px-0 h-auto text-lg font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
            />
            <Button size="icon" variant="ghost" className="rounded-full bg-white/5 hover:bg-white/10">
              <Navigation className="w-5 h-5 text-primary" />
            </Button>
          </div>

          <AnimatePresence>
            {searchFocused && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-2 space-y-1 bg-black/20">
                  <p className="px-3 py-2 text-xs font-semibold text-white/40 uppercase">Recent</p>
                  <Button variant="ghost" className="w-full justify-start h-12 text-white/80 hover:text-white hover:bg-white/10 rounded-xl">
                    <Clock className="w-4 h-4 mr-3 text-white/40" />
                    Golden Gate Bridge
                  </Button>
                  <Button variant="ghost" className="w-full justify-start h-12 text-white/80 hover:text-white hover:bg-white/10 rounded-xl">
                    <Clock className="w-4 h-4 mr-3 text-white/40" />
                    SFO International Airport
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Floating Controls Right */}
      <div className="absolute top-4 right-4 md:right-8 z-10 flex flex-col gap-3">
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Button 
            size="icon" 
            variant="ghost" 
            className="w-12 h-12 rounded-full glass-panel hover:bg-white/10"
            onClick={() => setMapMode(m => m === 'standard' ? 'satellite' : 'standard')}
          >
            <Layers className="w-5 h-5 text-white/80" />
          </Button>
        </motion.div>
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Button size="icon" variant="ghost" className="w-12 h-12 rounded-full glass-panel hover:bg-white/10">
            <Compass className="w-5 h-5 text-white/80" />
          </Button>
        </motion.div>
      </div>

      {/* Bottom Vehicle/Route Context Panel */}
      <div className="absolute bottom-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-[600px] z-10">
        <motion.div 
          className="glass-panel rounded-3xl p-4 flex items-center justify-between"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
        >
          <div className="flex gap-2">
            <Button variant="ghost" className="rounded-2xl bg-white/10 text-white hover:bg-white/20 px-6">
              <Car className="w-5 h-5 mr-2" />
              Standard
            </Button>
            <Button variant="ghost" className="rounded-2xl text-white/60 hover:text-white hover:bg-white/10 px-6">
              <Zap className="w-5 h-5 mr-2 text-yellow-400" />
              EV Mode
            </Button>
          </div>
          
          <div className="w-px h-8 bg-white/10 mx-2" />
          
          <div className="flex-1 text-right px-4">
            <p className="text-sm text-white/60 font-medium">Ready to navigate</p>
            <p className="text-lg font-bold text-white tracking-tight">Select destination</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
