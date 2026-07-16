import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Fuel, Car, DollarSign, ArrowRight, Zap, Target } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function FuelCalculator() {
  const [distance, setDistance] = useState('150');
  const [efficiency, setEfficiency] = useState('25');
  const [price, setPrice] = useState('4.20');

  const cost = ((parseFloat(distance) / parseFloat(efficiency)) * parseFloat(price)).toFixed(2) || '0.00';
  const fuelNeeded = (parseFloat(distance) / parseFloat(efficiency)).toFixed(1) || '0.0';

  return (
    <div className="w-full h-full p-4 md:p-8 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-0 left-0 w-full h-[400px] bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />
      
      <div className="max-w-4xl mx-auto relative z-10 pt-10">
        <div className="text-center mb-12">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center mb-6">
            <Fuel className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-4xl font-display font-bold text-white tracking-tight mb-4">Economy Engine</h1>
          <p className="text-white/60 text-lg max-w-lg mx-auto">Calculate costs, estimate fuel needs, and optimize your journey's efficiency before you turn the key.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Inputs */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel rounded-3xl p-8 space-y-6 bg-white/5 border border-white/10">
            <h3 className="text-xl font-bold text-white border-b border-white/10 pb-4 mb-6">Trip Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2 block">Total Distance (mi)</label>
                <div className="relative">
                  <Target className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <Input 
                    type="number" 
                    value={distance} 
                    onChange={e => setDistance(e.target.value)}
                    className="pl-12 h-14 bg-black/40 border-white/10 text-white text-lg rounded-xl focus-visible:ring-blue-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2 block">Vehicle Efficiency (MPG)</label>
                <div className="relative">
                  <Car className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <Input 
                    type="number" 
                    value={efficiency} 
                    onChange={e => setEfficiency(e.target.value)}
                    className="pl-12 h-14 bg-black/40 border-white/10 text-white text-lg rounded-xl focus-visible:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2 block">Fuel Price ($/gal)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <Input 
                    type="number" 
                    value={price} 
                    onChange={e => setPrice(e.target.value)}
                    className="pl-12 h-14 bg-black/40 border-white/10 text-white text-lg rounded-xl focus-visible:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Results */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="glass-panel rounded-3xl p-8 bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/30 relative overflow-hidden">
              <Zap className="absolute -right-4 -bottom-4 w-40 h-40 text-blue-500/10" />
              <p className="text-blue-200 font-semibold uppercase tracking-widest text-sm mb-2">Estimated Cost</p>
              <div className="flex items-baseline gap-2 mb-8">
                <span className="text-6xl font-display font-bold text-white tracking-tighter">${cost}</span>
              </div>
              
              <div className="pt-6 border-t border-blue-500/20">
                <p className="text-blue-200 font-semibold uppercase tracking-widest text-sm mb-2">Fuel Required</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-display font-bold text-white">{fuelNeeded}</span>
                  <span className="text-white/60 font-medium">gallons</span>
                </div>
              </div>
            </div>

            <Button className="w-full h-16 rounded-2xl bg-white text-black hover:bg-white/90 text-lg font-bold shadow-xl shadow-white/10 group">
              Find Cheapest Gas on Route
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
