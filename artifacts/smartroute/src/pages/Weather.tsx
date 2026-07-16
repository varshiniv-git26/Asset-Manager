import React from 'react';
import { motion } from 'framer-motion';
import { CloudSun, Wind, Droplets, Sun, AlertTriangle } from 'lucide-react';
import { useGetWeatherCurrent, useGetWeatherForecast } from '@workspace/api-client-react';

export default function WeatherDashboard() {
  // Using SF coordinates for demo
  const { data: current, isLoading: currentLoading } = useGetWeatherCurrent(
    { lat: 37.7749, lon: -122.4194 },
    { query: { enabled: true, queryKey: ['weather', 'current', 37.7749] } }
  );

  const { data: forecast, isLoading: forecastLoading } = useGetWeatherForecast(
    { lat: 37.7749, lon: -122.4194 },
    { query: { enabled: true, queryKey: ['weather', 'forecast', 37.7749] } }
  );

  if (currentLoading) {
    return <div className="w-full h-full flex items-center justify-center text-white">Loading atmospheric data...</div>;
  }

  // Mock data if API fails or returns null
  const weather = current || {
    temp: 72, feels_like: 70, humidity: 45, wind_speed: 12, uv_index: 6,
    description: 'Clear sky', city: 'San Francisco',
    alerts: ['High Wind Warning for Golden Gate Bridge']
  };

  return (
    <div className="w-full h-full p-4 md:p-8 overflow-y-auto scrollbar-none bg-[#0A0F1C] relative">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-orange-500/10 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto space-y-6 relative z-10">
        <h1 className="text-3xl font-display font-bold text-white mb-8 tracking-tight">Atmospheric Conditions</h1>

        {weather.alerts && weather.alerts.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            className="w-full p-4 rounded-2xl bg-destructive/10 border border-destructive/30 flex items-start gap-4"
          >
            <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-1" />
            <div>
              <h3 className="text-destructive font-bold">Active Weather Alert</h3>
              <p className="text-destructive/80 text-sm mt-1">{weather.alerts[0]}</p>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Temp Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="col-span-1 md:col-span-2 glass-panel rounded-3xl p-8 relative overflow-hidden bg-gradient-to-br from-white/5 to-white/0"
          >
            <CloudSun className="absolute right-[-20%] top-[-20%] w-96 h-96 text-white/5 opacity-50" />
            <div className="relative z-10">
              <h2 className="text-xl font-medium text-white/60 mb-2">{weather.city}</h2>
              <div className="flex items-baseline gap-2">
                <span className="text-8xl font-display font-bold text-white tracking-tighter">{Math.round(weather.temp)}°</span>
              </div>
              <p className="text-2xl text-white/80 font-medium capitalize mt-2">{weather.description}</p>
              <p className="text-white/50 mt-1">Feels like {Math.round(weather.feels_like)}°</p>
            </div>
          </motion.div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 gap-6">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-panel rounded-3xl p-6 flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm font-semibold uppercase tracking-wider mb-1">Wind</p>
                <p className="text-2xl font-bold text-white">{weather.wind_speed} <span className="text-lg text-white/50">mph</span></p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Wind className="w-6 h-6 text-blue-400" />
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-panel rounded-3xl p-6 flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm font-semibold uppercase tracking-wider mb-1">Humidity</p>
                <p className="text-2xl font-bold text-white">{weather.humidity}<span className="text-lg text-white/50">%</span></p>
              </div>
              <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center">
                <Droplets className="w-6 h-6 text-teal-400" />
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-panel rounded-3xl p-6 flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm font-semibold uppercase tracking-wider mb-1">UV Index</p>
                <p className="text-2xl font-bold text-white">{weather.uv_index || 0}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                <Sun className="w-6 h-6 text-orange-400" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Forecast */}
        <div className="mt-8">
          <h3 className="text-xl font-display font-bold text-white mb-4">5-Day Forecast</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[1,2,3,4,5].map((day, i) => (
              <motion.div 
                key={day}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + (i * 0.1) }}
                className="glass-panel rounded-2xl p-5 flex flex-col items-center justify-center text-center hover:bg-white/10 transition-colors"
              >
                <p className="text-white/60 font-medium mb-3">Day {day}</p>
                <CloudSun className="w-8 h-8 text-white mb-3" />
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-white">75°</span>
                  <span className="text-sm font-medium text-white/40">62°</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
