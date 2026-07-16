import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Car, Zap, Clock, TrendingUp } from 'lucide-react';

const mockData = [
  { name: 'Mon', distance: 45, fuel: 3.2, time: 65 },
  { name: 'Tue', distance: 30, fuel: 2.1, time: 45 },
  { name: 'Wed', distance: 68, fuel: 4.8, time: 90 },
  { name: 'Thu', distance: 22, fuel: 1.5, time: 30 },
  { name: 'Fri', distance: 85, fuel: 6.0, time: 110 },
  { name: 'Sat', distance: 120, fuel: 8.5, time: 160 },
  { name: 'Sun', distance: 15, fuel: 1.0, time: 25 },
];

export default function Analytics() {
  return (
    <div className="w-full h-full p-4 md:p-8 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-[20%] left-[-10%] w-[600px] h-[600px] bg-accent/10 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Travel Intelligence</h1>
          <p className="text-white/60 mt-1">Insights and metrics from your journeys.</p>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Distance', value: '1,245', unit: 'mi', icon: Activity, color: 'text-primary' },
            { label: 'Time Driven', value: '34', unit: 'hrs', icon: Clock, color: 'text-accent' },
            { label: 'Fuel Saved (AI)', value: '$124', unit: '.50', icon: Zap, color: 'text-emerald-400' },
            { label: 'Trips Taken', value: '42', unit: '', icon: Car, color: 'text-purple-400' },
          ].map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass-panel rounded-3xl p-6 relative overflow-hidden"
            >
              <stat.icon className={`absolute right-[-10%] bottom-[-10%] w-32 h-32 opacity-5 ${stat.color}`} />
              <p className="text-white/50 text-sm font-semibold uppercase tracking-wider mb-2">{stat.label}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-display font-bold text-white">{stat.value}</span>
                <span className="text-white/50 font-medium">{stat.unit}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
            className="lg:col-span-2 glass-panel rounded-3xl p-6"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-white">Distance Trend</h3>
              <div className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase">This Week</div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDist" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.2)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(10,15,28,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="distance" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorDist)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Secondary Chart */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
            className="glass-panel rounded-3xl p-6 flex flex-col"
          >
            <h3 className="text-xl font-bold text-white mb-2">Efficiency Score</h3>
            <p className="text-white/50 text-sm mb-8">Fuel usage vs Distance</p>
            
            <div className="flex-1 flex items-end">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={mockData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: 'rgba(10,15,28,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                  />
                  <Bar dataKey="fuel" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
