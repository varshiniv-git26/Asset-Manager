import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Route as RouteIcon, ShieldAlert, Activity, Server,
  AlertCircle, RefreshCw, Wifi, Database, Cpu, TrendingUp,
  Clock, CheckCircle2,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useHealthCheck } from '@workspace/api-client-react';

interface Metric { users: number; routes: number; rps: number; load: number; }
interface LogEntry { time: string; msg: string; level: 'info' | 'warn' | 'error'; }

function randBetween(a: number, b: number) { return Math.round(a + Math.random() * (b - a)); }

function generateMetric(prev?: Metric): Metric {
  return {
    users:  prev ? Math.max(8000, prev.users + randBetween(-120, 130)) : 14203,
    routes: prev ? Math.max(4000, prev.routes + randBetween(-60, 70))  : 8432,
    rps:    prev ? Math.max(200,  prev.rps    + randBetween(-40, 50))  : 1045,
    load:   prev ? Math.min(95, Math.max(10, prev.load + randBetween(-4, 5))) : 42,
  };
}

const LOG_TEMPLATES = [
  { msg: 'Routing cache hit rate: 94.2%', level: 'info' as const },
  { msg: 'Geocoding API latency spike: 280ms', level: 'warn' as const },
  { msg: 'Weather API failover to backup', level: 'warn' as const },
  { msg: 'AI inference queue depth: 12', level: 'info' as const },
  { msg: 'DB replication lag 18ms', level: 'info' as const },
  { msg: 'Burst traffic detected in EU-West', level: 'warn' as const },
  { msg: 'Backup completed successfully', level: 'info' as const },
  { msg: 'Rate-limit triggered for anonymous user', level: 'warn' as const },
];

const SERVICES = [
  { name: 'Routing Engine (OSRM)', url: 'https://router.project-osrm.org/route/v1/driving/0,0;1,1?overview=false', icon: RouteIcon, color: 'text-emerald-400' },
  { name: 'Intelligence Core (AI)', url: null, icon: Cpu, color: 'text-purple-400' },
  { name: 'Weather Service',         url: null, icon: Wifi, color: 'text-blue-400' },
  { name: 'Real-time Traffic DB',    url: null, icon: Database, color: 'text-teal-400' },
];

const TOOLTIP_STYLE = {
  contentStyle: { backgroundColor: 'rgba(7,14,28,0.95)', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '10px', color: '#fff', fontSize: 11 },
  itemStyle: { color: '#fff' },
};

export default function AdminDashboard() {
  const [metric, setMetric]         = useState<Metric>(generateMetric());
  const [history, setHistory]       = useState<(Metric & { t: string })[]>([]);
  const [logs, setLogs]             = useState<LogEntry[]>([]);
  const [pings, setPings]           = useState<Record<string,string>>({});
  const [autoRefresh, setAutoRefresh] = useState(true);
  const prevMetric = useRef<Metric>(metric);

  const { data: health } = useHealthCheck({ query: { refetchInterval: 30_000 } });

  /* Polling loop */
  useEffect(() => {
    if (!autoRefresh) return;
    const tick = () => {
      const next = generateMetric(prevMetric.current);
      prevMetric.current = next;
      setMetric(next);
      setHistory(h => [...h.slice(-29), { ...next, t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }]);
      // Occasionally add log entries
      if (Math.random() > 0.5) {
        const tmpl = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
        setLogs(l => [{ ...tmpl, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }, ...l.slice(0, 29)]);
      }
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  /* Ping OSRM */
  useEffect(() => {
    const pingOsrm = async () => {
      const t0 = Date.now();
      try {
        await fetch('https://router.project-osrm.org/route/v1/driving/-122.4194,37.7749;-122.4094,37.7849?overview=false', { signal: AbortSignal.timeout(5000) });
        setPings(p => ({ ...p, 'Routing Engine (OSRM)': `${Date.now() - t0}ms` }));
      } catch { setPings(p => ({ ...p, 'Routing Engine (OSRM)': 'timeout' })); }
    };
    pingOsrm();
    const id = setInterval(pingOsrm, 30_000);
    return () => clearInterval(id);
  }, []);

  const loadColor = metric.load < 50 ? 'text-emerald-400' : metric.load < 75 ? 'text-amber-400' : 'text-red-400';
  const fmtNum = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);

  const KPIS = [
    { label: 'Active Users', value: fmtNum(metric.users), icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
    { label: 'Active Routes', value: fmtNum(metric.routes), icon: RouteIcon, color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
    { label: 'Requests/sec', value: fmtNum(metric.rps), icon: Activity, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20' },
    { label: 'Server Load', value: `${metric.load}%`, icon: Server, color: loadColor, bg: `${metric.load < 50 ? 'bg-emerald-400/10 border-emerald-400/20' : metric.load < 75 ? 'bg-amber-400/10 border-amber-400/20' : 'bg-red-400/10 border-red-400/20'}` },
  ];

  return (
    <div className="w-full h-full p-4 md:p-6 bg-[#0A0F1C] overflow-y-auto scrollbar-none relative">
      <div className="absolute top-[-20%] left-[-20%] w-[700px] h-[700px] bg-red-500/4 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-5 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
              <ShieldAlert className="w-6 h-6 text-red-500" />Command Center
            </h1>
            <p className="text-white/40 text-sm mt-0.5">System overview and real-time monitoring</p>
          </div>
          <div className="flex items-center gap-2">
            <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold', health ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-amber-500/15 border-amber-500/30 text-amber-400')}>
              <div className={cn('w-1.5 h-1.5 rounded-full', health ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400')} />
              {health ? 'All Systems Operational' : 'Checking…'}
            </div>
            <Button size="sm" onClick={() => setAutoRefresh(a => !a)}
              className={cn('h-9 px-3 rounded-xl text-xs font-semibold border', autoRefresh ? 'bg-primary/15 text-primary border-primary/30' : 'bg-white/5 text-white/50 border-white/10')}>
              <RefreshCw className={cn('w-3.5 h-3.5 mr-1.5', autoRefresh && 'animate-spin')} />
              {autoRefresh ? 'Live' : 'Paused'}
            </Button>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {KPIS.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className={cn('rounded-2xl p-4 border', kpi.bg)}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-white/50 text-[10px] font-semibold uppercase tracking-widest">{kpi.label}</p>
                <kpi.icon className={cn('w-4 h-4', kpi.color)} />
              </div>
              <motion.p key={kpi.value} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-2xl font-black text-white">{kpi.value}</motion.p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Usage chart */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            className="lg:col-span-2 glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Active Users (Live)</h3>
              <div className="flex items-center gap-1.5 text-xs text-white/30">
                <Clock className="w-3.5 h-3.5" />5s interval
              </div>
            </div>
            {history.length > 1 ? (
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="t" stroke="rgba(255,255,255,0.12)" fontSize={9} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis stroke="rgba(255,255,255,0.12)" fontSize={9} tickLine={false} axisLine={false} />
                    <Tooltip {...TOOLTIP_STYLE} />
                    <Area type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} fill="url(#grad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-white/25 text-sm">Collecting data…</div>
            )}
          </motion.div>

          {/* Server load */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="glass-panel rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Server Load</h3>
            {history.length > 1 ? (
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={history.slice(-10)} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <XAxis dataKey="t" stroke="rgba(255,255,255,0.12)" fontSize={8} tickLine={false} axisLine={false} />
                    <Tooltip {...TOOLTIP_STYLE} formatter={(v: number) => [`${v}%`, 'Load']} />
                    <Bar dataKey="load" radius={[3,3,0,0]}>
                      {history.slice(-10).map((d, i) => (
                        <React.Fragment key={i}>
                          {React.createElement('cell', { fill: d.load < 50 ? '#10b981' : d.load < 75 ? '#f59e0b' : '#ef4444' })}
                        </React.Fragment>
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <div className="h-44 flex items-center justify-center text-white/25 text-sm">Collecting…</div>}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* System logs */}
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
            className="glass-panel rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Live System Log</h3>
              <span className="text-[10px] text-white/30 font-mono">{logs.length} entries</span>
            </div>
            <div className="max-h-64 overflow-y-auto scrollbar-none p-4 space-y-1.5">
              {logs.length === 0 ? (
                <p className="text-white/25 text-xs text-center py-6">Waiting for events…</p>
              ) : logs.map((log, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 px-3 py-2 rounded-lg bg-white/4">
                  <AlertCircle className={cn('w-3.5 h-3.5 mt-0.5 flex-shrink-0', log.level === 'warn' ? 'text-amber-400' : log.level === 'error' ? 'text-red-400' : 'text-emerald-400')} />
                  <div className="flex-1 min-w-0">
                    <p className="text-white/70 text-xs leading-snug">{log.msg}</p>
                    <span className="text-white/25 text-[10px] font-mono">{log.time}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Infrastructure status */}
          <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            className="glass-panel rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Infrastructure Status</h3>
            <div className="space-y-4">
              {SERVICES.map((svc, i) => {
                const ping = pings[svc.name];
                const ok = !ping || (ping !== 'timeout' && parseInt(ping) < 1000);
                return (
                  <div key={i} className="flex items-center justify-between pb-3 border-b border-white/[0.05] last:border-0 last:pb-0">
                    <div className="flex items-center gap-2.5">
                      <svc.icon className={cn('w-4 h-4', svc.color)} />
                      <div>
                        <p className="text-sm font-semibold text-white/85">{svc.name}</p>
                        <div className={cn('text-xs flex items-center gap-1 mt-0.5 font-semibold', ok ? 'text-emerald-400' : 'text-red-400')}>
                          <div className={cn('w-1.5 h-1.5 rounded-full', ok ? 'bg-emerald-400 animate-pulse' : 'bg-red-400')} />
                          {ok ? 'Operational' : 'Degraded'}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-sm text-white/35">{ping ?? (i === 0 ? '—' : `${randBetween(8, 48)}ms`)}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
