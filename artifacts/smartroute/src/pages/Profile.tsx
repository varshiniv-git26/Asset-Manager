import React from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Car, Shield, LogOut, Camera, Bell, Settings2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Switch } from '@/components/ui/switch';

export default function Profile() {
  const { user, signOut } = useAuth();
  
  return (
    <div className="w-full h-full p-4 md:p-8 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-4xl mx-auto space-y-8 relative z-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Driver Profile</h1>
          <p className="text-white/60 mt-1">Manage your identity and preferences.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Identity Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="col-span-1 glass-panel rounded-3xl p-8 flex flex-col items-center text-center bg-white/5"
          >
            <div className="relative mb-6">
              <div className="w-32 h-32 rounded-full bg-primary/20 border-4 border-[#0A0F1C] shadow-2xl flex items-center justify-center overflow-hidden">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-primary" />
                )}
              </div>
              <button className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg hover:scale-105 transition-transform">
                <Camera className="w-5 h-5" />
              </button>
            </div>
            
            <h2 className="text-2xl font-bold text-white">{user?.displayName || 'Driver'}</h2>
            <p className="text-white/50 text-sm mt-1 mb-8">{user?.email}</p>
            
            <div className="w-full space-y-3">
              <div className="flex justify-between items-center p-4 rounded-xl bg-black/40 border border-white/5">
                <span className="text-white/50 text-sm">Status</span>
                <span className="text-emerald-400 text-sm font-bold flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" /> Active
                </span>
              </div>
              <div className="flex justify-between items-center p-4 rounded-xl bg-black/40 border border-white/5">
                <span className="text-white/50 text-sm">Pro Member</span>
                <span className="text-white text-sm font-bold">Yes</span>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full mt-8 h-12 border-white/10 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl"
              onClick={() => signOut()}
            >
              <LogOut className="w-5 h-5 mr-2" /> Sign Out
            </Button>
          </motion.div>

          {/* Details Form */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="col-span-1 md:col-span-2 glass-panel rounded-3xl p-8 bg-black/20"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-6 mb-8">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Settings2 className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-white">Personal Information</h3>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2 block">First Name</label>
                  <Input defaultValue="Demo" className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2 block">Last Name</label>
                  <Input defaultValue="User" className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-primary" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                  <Input defaultValue={user?.email || ''} readOnly className="pl-12 h-12 bg-white/5 border-white/10 text-white/70 rounded-xl cursor-not-allowed" />
                </div>
              </div>

              <div className="pt-8 border-t border-white/10">
                <h4 className="text-lg font-bold text-white mb-6">Vehicle Preferences</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl border border-primary/50 bg-primary/10 flex items-center gap-4 cursor-pointer">
                    <Car className="w-8 h-8 text-primary" />
                    <div>
                      <div className="font-bold text-white">Electric Sedan</div>
                      <div className="text-xs text-primary">Default Vehicle</div>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-4 cursor-pointer">
                    <Car className="w-8 h-8 text-white/40" />
                    <div>
                      <div className="font-bold text-white/80">Gas SUV</div>
                      <div className="text-xs text-white/40">Secondary</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-8 flex justify-end">
                <Button className="h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20">
                  Save Changes
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
