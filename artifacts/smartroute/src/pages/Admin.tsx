import React from 'react';
import { motion } from 'framer-motion';
import { Users, Route as RouteIcon, ShieldAlert, Activity, Server, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div className="w-full h-full p-4 md:p-8 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] bg-red-500/5 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-red-500" />
              Command Center
            </h1>
            <p className="text-white/60 mt-1">System overview and administrative controls.</p>
          </div>
          <div className="px-4 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-bold text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(52,211,153,0.2)]">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            System Optimal
          </div>
        </div>

        {/* Core Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Active Users', value: '14,203', icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20' },
            { label: 'Active Routes', value: '8,432', icon: RouteIcon, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
            { label: 'API Requests/s', value: '1,045', icon: Activity, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
            { label: 'Server Load', value: '42%', icon: Server, color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20' },
          ].map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`rounded-3xl p-6 border ${stat.border} ${stat.bg} backdrop-blur-md relative overflow-hidden`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-white/60 text-sm font-semibold uppercase tracking-wider mb-2">{stat.label}</p>
                  <span className="text-3xl font-display font-bold text-white">{stat.value}</span>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color} opacity-80`} />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* System Alerts */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="glass-panel rounded-3xl p-8 bg-black/40 border border-white/5">
            <h3 className="text-xl font-bold text-white mb-6">Recent System Alerts</h3>
            <div className="space-y-4">
              {[
                { time: '10 mins ago', msg: 'High routing latency detected in EU-West', level: 'warning' },
                { time: '1 hour ago', msg: 'Database backup completed successfully', level: 'info' },
                { time: '3 hours ago', msg: 'Weather API failover activated', level: 'warning' },
              ].map((alert, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-white/5">
                  <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${alert.level === 'warning' ? 'text-yellow-400' : 'text-emerald-400'}`} />
                  <div>
                    <p className="text-white text-sm">{alert.msg}</p>
                    <span className="text-white/40 text-xs mt-1 block">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Infrastructure status mock */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="glass-panel rounded-3xl p-8 bg-black/40 border border-white/5">
             <h3 className="text-xl font-bold text-white mb-6">Infrastructure Status</h3>
             <div className="space-y-6">
                {[
                  { service: 'Routing Engine (OSRM)', status: 'Operational', ping: '12ms' },
                  { service: 'Intelligence Core (AI)', status: 'Operational', ping: '45ms' },
                  { service: 'Real-time Traffic DB', status: 'Operational', ping: '8ms' },
                  { service: 'Weather Service', status: 'Operational', ping: '24ms' },
                ].map((service, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-white/5 last:border-0 pb-4 last:pb-0">
                    <div>
                      <div className="font-semibold text-white/90 text-sm">{service.service}</div>
                      <div className="text-emerald-400 text-xs flex items-center gap-1 mt-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {service.status}
                      </div>
                    </div>
                    <div className="text-white/40 font-mono text-sm">{service.ping}</div>
                  </div>
                ))}
             </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
