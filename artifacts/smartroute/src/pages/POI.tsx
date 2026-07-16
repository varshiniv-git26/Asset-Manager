import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LeafletMap } from '@/components/Map';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Coffee, Hospital, Fuel, Hotel, Landmark, CreditCard, ParkingCircle, GraduationCap } from 'lucide-react';

const categories = [
  { id: 'restaurant', name: 'Dining', icon: Coffee, color: 'text-orange-400', bg: 'bg-orange-400/10' },
  { id: 'hospital', name: 'Hospitals', icon: Hospital, color: 'text-red-400', bg: 'bg-red-400/10' },
  { id: 'fuel', name: 'Fuel & EV', icon: Fuel, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { id: 'hotel', name: 'Hotels', icon: Hotel, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { id: 'atm', name: 'ATMs', icon: CreditCard, color: 'text-green-400', bg: 'bg-green-400/10' },
  { id: 'parking', name: 'Parking', icon: ParkingCircle, color: 'text-slate-400', bg: 'bg-slate-400/10' },
  { id: 'tourist', name: 'Attractions', icon: Landmark, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  { id: 'school', name: 'Schools', icon: GraduationCap, color: 'text-teal-400', bg: 'bg-teal-400/10' },
];

export default function POIExplorer() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const sfCenter: [number, number] = [37.7749, -122.4194];

  return (
    <div className="relative w-full h-full flex flex-col md:flex-row bg-[#0A0F1C]">
      {/* Sidebar Panel */}
      <div className="w-full md:w-[400px] h-1/2 md:h-full glass-panel border-r border-white/5 flex flex-col z-10 order-2 md:order-1 relative shadow-2xl">
        <div className="p-6 border-b border-white/5">
          <h1 className="text-2xl font-display font-bold text-white mb-6">Explore Places</h1>
          <div className="relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
            <Input 
              placeholder="Search for a place..." 
              className="pl-12 bg-white/5 border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl focus-visible:ring-primary"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 scrollbar-none">
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Categories</h2>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat, i) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Button
                    variant="ghost"
                    onClick={() => setActiveCategory(isActive ? null : cat.id)}
                    className={`w-full h-24 flex flex-col items-center justify-center gap-2 rounded-2xl border transition-all ${
                      isActive 
                        ? `bg-white/10 border-white/20 shadow-lg shadow-white/5` 
                        : `bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10`
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cat.bg}`}>
                      <Icon className={`w-5 h-5 ${cat.color}`} />
                    </div>
                    <span className="text-sm font-medium text-white/80">{cat.name}</span>
                  </Button>
                </motion.div>
              );
            })}
          </div>

          {activeCategory && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-8 pt-6 border-t border-white/5"
            >
              <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Nearby Results</h2>
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                    <h3 className="font-semibold text-white">Premium Spot {item}</h3>
                    <p className="text-sm text-white/50 mt-1">0.{item * 2} miles away • Open now</p>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" className="bg-primary/20 text-primary hover:bg-primary/30 h-8 rounded-lg">Navigate</Button>
                      <Button size="sm" variant="ghost" className="h-8 rounded-lg text-white/60 hover:text-white">Details</Button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 h-1/2 md:h-full relative order-1 md:order-2">
        <LeafletMap center={sfCenter} zoom={14} />
      </div>
    </div>
  );
}
