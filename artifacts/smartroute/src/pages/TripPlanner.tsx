import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Settings2, Sparkles, Navigation, List } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAiTripPlan } from '@workspace/api-client-react';

export default function TripPlanner() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const { mutate: generatePlan, isPending, data: plan } = useAiTripPlan();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination) return;
    
    generatePlan({
      data: {
        origin,
        destination,
        preferences: { vehicleType: 'car' }
      }
    });
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#0A0F1C] overflow-hidden">
      {/* Left panel - Form */}
      <div className="w-full md:w-[450px] h-full flex flex-col glass-panel border-r border-white/5 z-10 shadow-2xl overflow-y-auto scrollbar-none">
        <div className="p-8 border-b border-white/5 bg-white/5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-6 shadow-lg shadow-primary/20">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white mb-2">AI Trip Planner</h1>
          <p className="text-white/60">Let intelligence craft your perfect journey.</p>
        </div>

        <form onSubmit={handleGenerate} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-primary" />
              <Input 
                placeholder="Starting point" 
                value={origin}
                onChange={e => setOrigin(e.target.value)}
                className="pl-12 h-14 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-primary"
              />
            </div>
            <div className="pl-5 border-l-2 border-dashed border-white/10 ml-[21px] py-1 h-6" />
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent" />
              <Input 
                placeholder="Destination" 
                value={destination}
                onChange={e => setDestination(e.target.value)}
                className="pl-12 h-14 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-primary"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 space-y-4">
            <div className="flex items-center justify-between text-sm text-white/60">
              <span className="flex items-center"><Settings2 className="w-4 h-4 mr-2" /> Preferences</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button type="button" variant="outline" className="h-12 border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl">Fastest</Button>
              <Button type="button" variant="outline" className="h-12 border-primary bg-primary/10 text-primary rounded-xl">Scenic</Button>
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={isPending || !origin || !destination}
            className="w-full h-14 text-base font-semibold rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all mt-4"
          >
            {isPending ? (
              <span className="flex items-center"><Sparkles className="w-5 h-5 mr-2 animate-pulse" /> Generating...</span>
            ) : (
              <span className="flex items-center"><Sparkles className="w-5 h-5 mr-2" /> Generate Itinerary</span>
            )}
          </Button>
        </form>
      </div>

      {/* Right panel - Result */}
      <div className="flex-1 h-full bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80')] bg-cover bg-center relative">
        <div className="absolute inset-0 bg-[#0A0F1C]/80 backdrop-blur-sm" />
        
        <div className="relative z-10 w-full h-full overflow-y-auto p-8 scrollbar-none">
          {plan ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
              <div className="glass-panel rounded-3xl p-8 mb-6 bg-[#0A0F1C]/90">
                <h2 className="text-3xl font-display font-bold text-white mb-4">{plan.title}</h2>
                <p className="text-white/80 text-lg leading-relaxed mb-6">{plan.summary}</p>
                <div className="flex gap-4">
                  <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-white/50 text-xs uppercase tracking-wider block mb-1">Est. Duration</span>
                    <span className="text-white font-semibold text-lg">{plan.estimated_duration}</span>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-white/50 text-xs uppercase tracking-wider block mb-1">Distance</span>
                    <span className="text-white font-semibold text-lg">{plan.estimated_distance}</span>
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-display font-bold text-white flex items-center gap-2 px-2">
                <List className="w-5 h-5 text-primary" /> Recommended Stops
              </h3>
              
              <div className="space-y-4">
                {plan.stops.map((stop, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    className="glass-panel rounded-2xl p-6 flex gap-6 hover:bg-white/10 transition-colors bg-[#0A0F1C]/80"
                  >
                    <div className="w-12 h-12 shrink-0 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold">
                      {i + 1}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white">{stop.name}</h4>
                      <p className="text-primary text-sm font-medium mt-1 mb-3">{stop.type}</p>
                      <p className="text-white/70">{stop.notes}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center opacity-50">
              <Sparkles className="w-16 h-16 text-white mb-6" />
              <h2 className="text-2xl font-display text-white">Your journey awaits</h2>
              <p className="text-white/60 max-w-md mt-2">Enter your destination and let our AI craft an optimized, personalized itinerary for your drive.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
