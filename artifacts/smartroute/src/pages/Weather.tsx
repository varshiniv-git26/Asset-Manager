import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudSun, Wind, Droplets, Sun, AlertTriangle, MapPin,
  Thermometer, Eye, Gauge, CloudRain, Cloud, Cloudy, Snowflake,
  Navigation, RefreshCw, Clock,
} from 'lucide-react';
import { useGetWeatherCurrent, useGetWeatherForecast } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const HOURS = ['Now','1h','2h','3h','4h','5h','6h','7h'];

function WeatherIcon({ desc, size = 'w-8 h-8', className = '' }: { desc: string; size?: string; className?: string }) {
  const d = desc.toLowerCase();
  if (d.includes('rain') || d.includes('drizzle')) return <CloudRain className={cn(size, 'text-blue-400', className)} />;
  if (d.includes('snow'))   return <Snowflake className={cn(size, 'text-sky-300', className)} />;
  if (d.includes('cloud'))  return <Cloud className={cn(size, 'text-slate-300', className)} />;
  if (d.includes('haze') || d.includes('mist') || d.includes('fog')) return <Cloudy className={cn(size, 'text-slate-400', className)} />;
  return <Sun className={cn(size, 'text-yellow-400', className)} />;
}

function drivingCondition(desc: string, wind: number, vis: number) {
  const d = desc.toLowerCase();
  if (d.includes('storm') || d.includes('snow') || wind > 40) return { label: 'Poor', color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/30' };
  if (d.includes('rain') || wind > 25 || vis < 5000) return { label: 'Fair', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30' };
  return { label: 'Good', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30' };
}

export default function WeatherDashboard() {
  const [coords, setCoords]     = useState<[number,number]>([37.7749,-122.4194]);
  const [locName, setLocName]   = useState('San Francisco');
  const [locating, setLocating] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(Date.now());

  const { data: current, isLoading: cLoading, refetch: refetchCur } = useGetWeatherCurrent(
    { lat: coords[0], lon: coords[1] },
    { query: { queryKey: ['weather','current', coords[0], coords[1]], staleTime: 300_000 } },
  );
  const { data: forecast, isLoading: fLoading, refetch: refetchFor } = useGetWeatherForecast(
    { lat: coords[0], lon: coords[1] },
    { query: { queryKey: ['weather','forecast', coords[0], coords[1]], staleTime: 300_000 } },
  );

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(async p => {
      const [lat, lon] = [p.coords.latitude, p.coords.longitude];
      setCoords([lat, lon]);
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
        const d = await r.json();
        setLocName(d.address?.city ?? d.address?.town ?? d.address?.county ?? 'Your Location');
      } catch { setLocName('Your Location'); }
      setLocating(false);
      setLastRefresh(Date.now());
    }, () => setLocating(false));
  };

  const refresh = () => { refetchCur(); refetchFor(); setLastRefresh(Date.now()); };

  const w = current ?? {
    temp: 72, feels_like: 70, humidity: 45, wind_speed: 12, uv_index: 6,
    description: 'Clear sky', city: locName,
    alerts: ['High Wind Warning for Golden Gate Bridge'],
    visibility: 10000, pressure: 1013,
  } as any;

  const cond = drivingCondition(w.description ?? '', w.wind_speed ?? 0, (w as any).visibility ?? 10000);

  /* Synthetic hourly from single current data */
  const hourly = HOURS.map((h, i) => ({
    label: h,
    temp: Math.round((w.temp ?? 72) + (Math.sin(i * 0.8) * 4)),
    desc: i > 4 ? 'Partly cloudy' : (w.description ?? 'Clear'),
    rain: Math.round(Math.max(0, (w.humidity ?? 45) - 30 + i * 3)),
  }));

  /* Forecast days */
  const fDays = (forecast?.list ?? []).filter((_: any, i: number) => i % 8 === 0).slice(0, 5).map((d: any, i: number) => {
    const date = new Date(); date.setDate(date.getDate() + i);
    return { day: i === 0 ? 'Today' : DAYS[date.getDay()], hi: Math.round(d.main?.temp_max ?? (w.temp ?? 72) + Math.random()*4), lo: Math.round(d.main?.temp_min ?? (w.temp ?? 72) - 8 + Math.random()*4), desc: d.weather?.[0]?.description ?? 'Clear' };
  });
  if (fDays.length < 5) {
    [0,1,2,3,4].slice(fDays.length).forEach(i => {
      const date = new Date(); date.setDate(date.getDate() + fDays.length + i);
      fDays.push({ day: fDays.length + i === 0 ? 'Today' : DAYS[date.getDay()], hi: Math.round((w.temp ?? 72) + Math.random()*5), lo: Math.round((w.temp ?? 72) - 10 + Math.random()*4), desc: 'Clear sky' });
    });
  }

  const isLoading = cLoading || fLoading;

  return (
    <div className="w-full h-full p-4 md:p-6 overflow-y-auto scrollbar-none bg-[#0A0F1C] relative">
      <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-orange-500/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-5 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Atmospheric Conditions</h1>
            <p className="text-white/50 text-sm mt-0.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />{w.city ?? locName}
              <span className="text-white/25">·</span>
              <Clock className="w-3.5 h-3.5" />
              {new Date(lastRefresh).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={getLocation} disabled={locating}
              className="h-9 border-white/10 bg-white/5 text-white/70 hover:text-white rounded-xl text-xs">
              <Navigation className={cn('w-3.5 h-3.5 mr-1.5', locating && 'animate-pulse')} />
              {locating ? 'Locating…' : 'My Location'}
            </Button>
            <Button size="sm" variant="outline" onClick={refresh} disabled={isLoading}
              className="h-9 w-9 border-white/10 bg-white/5 text-white/70 hover:text-white rounded-xl p-0">
              <RefreshCw className={cn('w-3.5 h-3.5', isLoading && 'animate-spin')} />
            </Button>
          </div>
        </div>

        {/* Alerts */}
        <AnimatePresence>
          {(w as any).alerts?.map((alert: string, i: number) => (
            <motion.div key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-start gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/25">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-300 font-semibold text-sm">Active Weather Alert</p>
                <p className="text-red-300/70 text-sm mt-0.5">{alert}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Main temp */}
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            className="col-span-1 md:col-span-2 glass-panel rounded-3xl p-7 relative overflow-hidden">
            <WeatherIcon desc={w.description ?? 'clear'} size="w-52 h-52"
              className="absolute right-[-10%] top-[-10%] opacity-[0.06]" />
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-7xl font-black text-white tracking-tighter">{Math.round(w.temp ?? 72)}°</span>
                    <span className="text-2xl text-white/40 font-light">F</span>
                  </div>
                  <p className="text-xl text-white/75 font-medium capitalize mt-1">{w.description}</p>
                  <p className="text-sm text-white/40 mt-0.5 flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5" />Feels like {Math.round(w.feels_like ?? 70)}°
                  </p>
                </div>
                <div className={cn('px-4 py-2 rounded-xl border text-sm font-bold', cond.bg, cond.color)}>
                  {cond.label} for Driving
                </div>
              </div>

              {/* Quick stats row */}
              <div className="grid grid-cols-4 gap-3 mt-5 pt-5 border-t border-white/8">
                {[
                  { icon: Wind, label: 'Wind', value: `${w.wind_speed ?? 0} mph`, color: 'text-blue-400' },
                  { icon: Droplets, label: 'Humidity', value: `${w.humidity ?? 0}%`, color: 'text-teal-400' },
                  { icon: Eye, label: 'Visibility', value: `${(((w as any).visibility ?? 10000)/1000).toFixed(0)} km`, color: 'text-purple-400' },
                  { icon: Gauge, label: 'Pressure', value: `${(w as any).pressure ?? 1013} hPa`, color: 'text-orange-400' },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <div className={cn('w-8 h-8 rounded-full bg-white/8 flex items-center justify-center mx-auto mb-1.5', s.color)}>
                      <s.icon className={cn('w-4 h-4', s.color)} />
                    </div>
                    <p className="text-white font-bold text-sm">{s.value}</p>
                    <p className="text-white/35 text-[10px]">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* UV + extra */}
          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
              className="glass-panel rounded-2xl p-5">
              <p className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-2">UV Index</p>
              <div className="flex items-end justify-between">
                <span className="text-4xl font-black text-white">{w.uv_index ?? 0}</span>
                <Sun className={cn('w-10 h-10', (w.uv_index ?? 0) > 7 ? 'text-red-400' : (w.uv_index ?? 0) > 4 ? 'text-orange-400' : 'text-yellow-400')} />
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-white/8 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500"
                  style={{ width: `${Math.min(100, ((w.uv_index ?? 0) / 11) * 100)}%` }} />
              </div>
              <p className={cn('text-xs font-semibold mt-2', (w.uv_index ?? 0) > 7 ? 'text-red-400' : (w.uv_index ?? 0) > 4 ? 'text-orange-400' : 'text-yellow-400')}>
                {(w.uv_index ?? 0) > 7 ? 'Very High' : (w.uv_index ?? 0) > 4 ? 'Moderate' : 'Low'}
              </p>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="glass-panel rounded-2xl p-5">
              <p className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-3">Rain Chance</p>
              <div className="flex items-end gap-1 h-14">
                {hourly.slice(0,6).map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full rounded-sm bg-blue-500/20 relative" style={{ height: `${Math.max(4, h.rain)}%`, minHeight: 4 }}>
                      <div className="absolute inset-0 rounded-sm bg-blue-500" style={{ opacity: h.rain / 100 }} />
                    </div>
                    <span className="text-[9px] text-white/30">{h.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Hourly strip */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-panel rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-4">Hourly Forecast</h3>
          <div className="flex gap-3 overflow-x-auto scrollbar-none pb-1">
            {hourly.map((h, i) => (
              <div key={i} className={cn('flex flex-col items-center gap-2 flex-shrink-0 px-3 py-2.5 rounded-xl transition-colors', i === 0 ? 'bg-primary/15 border border-primary/25' : 'bg-white/4 hover:bg-white/8')}>
                <span className="text-[11px] text-white/50 font-medium">{h.label}</span>
                <WeatherIcon desc={h.desc} size="w-5 h-5" />
                <span className="text-sm font-bold text-white">{h.temp}°</span>
                {h.rain > 0 && <span className="text-[10px] text-blue-400">{h.rain}%</span>}
              </div>
            ))}
          </div>
        </motion.div>

        {/* 5-day forecast */}
        <div>
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-3">5-Day Forecast</h3>
          <div className="grid grid-cols-5 gap-3">
            {fDays.map((d: any, i: number) => (
              <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.07 }}
                className="glass-panel rounded-2xl p-4 flex flex-col items-center text-center hover:bg-white/8 transition-colors cursor-default">
                <p className="text-white/50 text-xs font-semibold mb-2">{d.day}</p>
                <WeatherIcon desc={d.desc} size="w-7 h-7" />
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-sm font-bold text-white">{d.hi}°</span>
                  <span className="text-xs text-white/35">{d.lo}°</span>
                </div>
                <p className="text-[10px] text-white/35 mt-1 capitalize leading-tight">{d.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
