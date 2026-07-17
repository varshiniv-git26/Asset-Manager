import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  Activity, Car, Zap, Clock, TrendingUp, TrendingDown,
  Route as RouteIcon, Leaf, DollarSign, Calendar, Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const WEEK_DATA = [
  { day: 'Mon', km: 42, fuel: 3.1, time: 62, score: 88 },
  { day: 'Tue', km: 28, fuel: 2.0, time: 40, score: 91 },
  { day: 'Wed', km: 71, fuel: 5.1, time: 95, score: 76 },
  { day: 'Thu', km: 19, fuel: 1.3, time: 28, score: 94 },
  { day: 'Fri', km: 88, fuel: 6.3, time: 115, score: 72 },
  { day: 'Sat', km: 142, fuel: 10.2, time: 180, score: 85 },
  { day: 'Sun', km: 12, fuel: 0.8, time: 18, score: 96 },
];

const MONTH_DATA = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 1}`,
  km: Math.round(15 + Math.random() * 90),
  fuel: parseFloat((1 + Math.random() * 7).toFixed(1)),
  time: Math.round(20 + Math.random() * 120),
  score: Math.round(68 + Math.random() * 30),
}));

const VEHICLE_DATA = [
  { name: 'Car', value: 62, color: '#3b82f6' },
  { name: 'EV',  value: 25, color: '#10b981' },
  { name: 'Bike', value: 8, color: '#f59e0b' },
  { name: 'Walk', value: 5, color: '#a855f7' },
];

const RECENT_TRIPS = [
  { from: 'Home', to: 'Office', km: 19.8, min: 28, date: 'Today', cost: '$3.60', score: 91 },
  { from: 'Office', to: 'Restaurant', km: 4.2, min: 12, date: 'Today', cost: '$0.76', score: 88 },
  { from: 'Home', to: 'SFO Airport', km: 38.7, min: 42, date: 'Yesterday', cost: '$7.04', score: 79 },
  { from: 'Airport', to: 'Hotel', km: 22.1, min: 31, date: 'Yesterday', cost: '$4.02', score: 83 },
  { from: 'Hotel', to: 'Golden Gate', km: 9.5, min: 18, date: '2 days ago', cost: '$1.73', score: 95 },
];

type Period = 'week' | 'month';
type Metric = 'km' | 'fuel' | 'time' | 'score';

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: 'rgba(7,14,28,0.95)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', color: '#fff', fontSize: 12 },
  itemStyle: { color: '#fff' },
};

function ScoreColor(s: number) {
  if (s >= 90) return 'text-emerald-400';
  if (s >= 75) return 'text-primary';
  if (s >= 60) return 'text-amber-400';
  return 'text-red-400';
}

export default function Analytics() {
  const [period, setPeriod] = useState<Period>('week');
  const [metric, setMetric] = useState<Metric>('km');

  const data = period === 'week' ? WEEK_DATA : MONTH_DATA;
  const totalKm   = data.reduce((s, d) => s + d.km, 0);
  const totalFuel = data.reduce((s, d) => s + d.fuel, 0);
  const totalTime = data.reduce((s, d) => s + d.time, 0);
  const avgScore  = Math.round(data.reduce((s, d) => s + d.score, 0) / data.length);
  const co2       = (totalFuel * 2.31).toFixed(1);

  const KPIS = [
    { label: 'Distance',    value: `${totalKm.toFixed(0)} km`,           icon: RouteIcon,  color: 'text-primary',    delta: '+12%', up: true  },
    { label: 'Drive Time',  value: `${Math.floor(totalTime/60)}h ${totalTime%60}m`, icon: Clock, color: 'text-amber-400', delta: '+8%', up: true },
    { label: 'Fuel Used',   value: `${totalFuel.toFixed(1)} L`,           icon: Zap,        color: 'text-orange-400', delta: '-5%', up: false },
    { label: 'CO₂ Emitted', value: `${co2} kg`,                           icon: Leaf,       color: 'text-emerald-400',delta: '-3%', up: false },
    { label: 'Avg Score',   value: `${avgScore}/100`,                     icon: Activity,   color: 'text-violet-400', delta: '+4pts',up: true },
    { label: 'Est. Cost',   value: `$${(totalFuel * 1.82).toFixed(0)}`,   icon: DollarSign, color: 'text-green-400',  delta: '-6%', up: false },
  ];

  const METRIC_OPTS: { key: Metric; label: string; color: string; unit: string }[] = [
    { key: 'km',    label: 'Distance',   color: 'hsl(217 91% 60%)', unit: 'km' },
    { key: 'fuel',  label: 'Fuel (L)',   color: '#f59e0b',           unit: 'L'  },
    { key: 'time',  label: 'Time (min)', color: '#10b981',           unit: 'min'},
    { key: 'score', label: 'Eco Score',  color: '#a855f7',           unit: ''   },
  ];
  const activeMetric = METRIC_OPTS.find(m => m.key === metric)!;

  return (
    <div className="w-full h-full p-4 md:p-6 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-[10%] left-[-10%] w-[600px] h-[600px] bg-accent/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-6 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Travel Intelligence</h1>
            <p className="text-white/45 text-sm mt-0.5">Insights and metrics from your journeys</p>
          </div>
          <div className="flex items-center gap-2">
            {(['week','month'] as Period[]).map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={cn('h-9 px-4 rounded-xl text-xs font-semibold transition-all border capitalize',
                  period === p ? 'bg-primary/20 text-primary border-primary/30' : 'bg-white/5 text-white/40 border-white/8 hover:text-white/70')}>
                {p === 'week' ? 'This Week' : 'This Month'}
              </button>
            ))}
            <Button size="sm" variant="outline" className="h-9 border-white/10 bg-white/5 text-white/50 hover:text-white rounded-xl text-xs">
              <Download className="w-3.5 h-3.5 mr-1.5" />Export
            </Button>
          </div>
        </div>

        {/* KPI grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {KPIS.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="glass-panel rounded-2xl p-4 relative overflow-hidden">
              <kpi.icon className={cn('absolute right-[-8px] bottom-[-8px] w-14 h-14 opacity-[0.07]', kpi.color)} />
              <p className="text-white/40 text-[10px] font-semibold uppercase tracking-widest mb-1">{kpi.label}</p>
              <p className="text-lg font-black text-white leading-tight">{kpi.value}</p>
              <p className={cn('text-[10px] font-bold mt-1 flex items-center gap-0.5', kpi.up ? 'text-emerald-400' : 'text-red-400')}>
                {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {kpi.delta}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Main area chart */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="lg:col-span-2 glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="text-base font-bold text-white">Trend — {activeMetric.label}</h3>
              <div className="flex gap-1">
                {METRIC_OPTS.map(m => (
                  <button key={m.key} onClick={() => setMetric(m.key)}
                    className={cn('px-2.5 h-7 rounded-lg text-[11px] font-semibold transition-all',
                      metric === m.key ? 'bg-white/15 text-white' : 'text-white/35 hover:text-white/70')}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={activeMetric.color} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={activeMetric.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey={period === 'week' ? 'day' : 'day'} stroke="rgba(255,255,255,0.15)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.15)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip {...TOOLTIP_STYLE} formatter={(v: number) => [`${v} ${activeMetric.unit}`, activeMetric.label]} />
                  <Area type="monotone" dataKey={metric} stroke={activeMetric.color} strokeWidth={2.5} fillOpacity={1} fill="url(#grad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Pie – vehicle usage */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="glass-panel rounded-2xl p-5">
            <h3 className="text-base font-bold text-white mb-4">Vehicle Split</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={VEHICLE_DATA} cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3} dataKey="value">
                    {VEHICLE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} strokeWidth={0} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(7,14,28,0.95)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: 10, color: '#fff', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 mt-2">
              {VEHICLE_DATA.map(v => (
                <div key={v.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: v.color }} />
                    <span className="text-white/60">{v.name}</span>
                  </div>
                  <span className="text-white font-bold">{v.value}%</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Weekly bar */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="glass-panel rounded-2xl p-5">
          <h3 className="text-base font-bold text-white mb-4">Daily Eco Score</h3>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEK_DATA} margin={{ top: 0, right: 4, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.15)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip {...TOOLTIP_STYLE} formatter={(v: number) => [`${v}/100`, 'Score']} />
                <Bar dataKey="score" radius={[4,4,0,0]}>
                  {WEEK_DATA.map((d, i) => <Cell key={i} fill={d.score >= 90 ? '#10b981' : d.score >= 75 ? '#3b82f6' : d.score >= 60 ? '#f59e0b' : '#ef4444'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent trips table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
          className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Trips</h3>
            <div className="flex items-center gap-1.5 text-xs text-white/30"><Calendar className="w-3.5 h-3.5" />Last 7 days</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {['From', 'To', 'Distance', 'Time', 'Cost', 'Score', 'Date'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold text-white/30 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RECENT_TRIPS.map((t, i) => (
                  <tr key={i} className="border-b border-white/[0.04] hover:bg-white/4 transition-colors">
                    <td className="px-5 py-3 text-white/70 font-medium whitespace-nowrap">{t.from}</td>
                    <td className="px-5 py-3 text-white/70 font-medium whitespace-nowrap">{t.to}</td>
                    <td className="px-5 py-3 text-white/55 whitespace-nowrap">{t.km} km</td>
                    <td className="px-5 py-3 text-white/55 whitespace-nowrap">{t.min} min</td>
                    <td className="px-5 py-3 text-emerald-400 font-bold whitespace-nowrap">{t.cost}</td>
                    <td className="px-5 py-3 whitespace-nowrap"><span className={cn('font-black text-sm', ScoreColor(t.score))}>{t.score}</span></td>
                    <td className="px-5 py-3 text-white/30 whitespace-nowrap">{t.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
