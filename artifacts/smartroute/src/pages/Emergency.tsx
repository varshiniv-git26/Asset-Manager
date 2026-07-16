import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, PhoneCall, ShieldAlert, HeartPulse, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Emergency() {
  return (
    <div className="w-full h-full bg-[#0A0F1C] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Intense pulsing background for emergency mode */}
      <motion.div 
        animate={{ 
          opacity: [0.1, 0.3, 0.1],
          scale: [1, 1.05, 1]
        }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(239,68,68,0.5)_0%,_transparent_70%)] pointer-events-none"
      />

      <div className="w-full max-w-2xl relative z-10 flex flex-col items-center">
        
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-red-500/20 border border-red-500/50 mb-6 shadow-[0_0_50px_rgba(239,68,68,0.5)]">
            <AlertTriangle className="w-12 h-12 text-red-500" />
          </div>
          <h1 className="text-5xl font-display font-bold text-white tracking-tight">Emergency SOS</h1>
          <p className="text-red-200 mt-4 text-lg">If you are in immediate danger, contact local authorities.</p>
        </motion.div>

        {/* Massive SOS Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          className="w-64 h-64 rounded-full bg-gradient-to-b from-red-500 to-red-700 shadow-[0_20px_50px_rgba(239,68,68,0.6),inset_0_4px_15px_rgba(255,255,255,0.4)] flex flex-col items-center justify-center border-4 border-red-400 relative group overflow-hidden mb-16"
        >
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          <PhoneCall className="w-16 h-16 text-white mb-2 shadow-black drop-shadow-md" />
          <span className="text-5xl font-display font-black text-white tracking-widest drop-shadow-md">SOS</span>
          <span className="text-xs text-red-200 font-bold uppercase tracking-widest mt-2">Hold 3 seconds</span>
        </motion.button>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Button className="h-20 glass-panel rounded-2xl bg-white/5 hover:bg-white/10 border-white/10 text-white justify-start px-6 group">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
              <HeartPulse className="w-6 h-6 text-red-400" />
            </div>
            <div className="text-left">
              <div className="font-bold text-lg">Nearest Hospital</div>
              <div className="text-white/50 text-sm">Route to emergency room</div>
            </div>
          </Button>

          <Button className="h-20 glass-panel rounded-2xl bg-white/5 hover:bg-white/10 border-white/10 text-white justify-start px-6 group">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-6 h-6 text-blue-400" />
            </div>
            <div className="text-left">
              <div className="font-bold text-lg">Police Station</div>
              <div className="text-white/50 text-sm">Route to nearest precinct</div>
            </div>
          </Button>
        </div>

        <p className="mt-12 text-sm text-white/40 flex items-center gap-2">
          <Navigation className="w-4 h-4" />
          Location sharing is currently active
        </p>
      </div>
    </div>
  );
}
