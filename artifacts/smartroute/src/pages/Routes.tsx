import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark, MapPin, Navigation, Trash2, Clock, Map as MapIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function SavedRoutes() {
  const { user } = useAuth();
  
  // Mock data as API depends on actual db entries
  const routes = [
    { id: 1, name: 'Home to Office', origin: '123 Tech Blvd', dest: 'HQ Tower', dist: '12.4 mi', time: '28 min', tags: ['Commute'] },
    { id: 2, name: 'Weekend Cabin', origin: 'Home', dest: 'Lake Tahoe', dist: '184 mi', time: '3h 15m', tags: ['Leisure', 'Scenic'] },
    { id: 3, name: 'Airport Run', origin: 'Home', dest: 'SFO Terminal 2', dist: '24.1 mi', time: '35 min', tags: ['Travel'] },
  ];

  return (
    <div className="w-full h-full p-4 md:p-8 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Saved Routes</h1>
            <p className="text-white/60 mt-1">Your frequently traveled paths.</p>
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-12 px-6 shadow-lg shadow-primary/20">
            <MapIcon className="w-5 h-5 mr-2" /> New Route
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {routes.map((route, i) => (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-panel rounded-3xl overflow-hidden group hover:border-primary/50 transition-colors"
            >
              {/* Mini Map Placeholder Header */}
              <div className="h-32 bg-white/5 relative border-b border-white/5 overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-40 mix-blend-luminosity group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C] to-transparent" />
                <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center">
                  <Bookmark className="w-4 h-4 text-primary fill-primary" />
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-4">{route.name}</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full border-2 border-primary mt-2 shrink-0" />
                    <p className="text-sm text-white/70 line-clamp-1">{route.origin}</p>
                  </div>
                  <div className="pl-[3px] border-l border-dashed border-white/10 ml-1 h-4 -my-2" />
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent mt-2 shrink-0" />
                    <p className="text-sm text-white/70 line-clamp-1">{route.dest}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center text-white/50 text-sm">
                    <Navigation className="w-4 h-4 mr-1 text-white/40" />
                    {route.dist}
                  </div>
                  <div className="flex items-center text-white/50 text-sm">
                    <Clock className="w-4 h-4 mr-1 text-white/40" />
                    {route.time}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="flex gap-2">
                    {route.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 rounded-md bg-white/5 text-[10px] uppercase font-bold text-white/60 tracking-wider">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-white/40 hover:text-destructive hover:bg-destructive/10 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <Button size="sm" className="h-8 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg font-semibold px-4">
                      Start
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
