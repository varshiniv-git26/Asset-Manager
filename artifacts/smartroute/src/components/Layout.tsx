import React from 'react';
import { Link, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import {
  Map as MapIcon,
  Navigation,
  MapPin,
  CloudSun,
  Bot,
  Calendar,
  Bookmark,
  History,
  BarChart2,
  Fuel,
  ShieldAlert,
  User,
  Settings,
  Shield,
  AlertTriangle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [location] = useLocation();
  const { t } = useTranslation();
  const { user, isAdmin, signOut } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  const navItems = [
    { href: '/', icon: MapIcon, label: t('nav.map') },
    { href: '/navigate', icon: Navigation, label: t('nav.navigate') },
    { href: '/poi', icon: MapPin, label: t('nav.poi') },
    { href: '/weather', icon: CloudSun, label: t('nav.weather') },
    { href: '/ai', icon: Bot, label: t('nav.ai') },
    { href: '/ai/trip-planner', icon: Calendar, label: t('nav.planner') },
    { href: '/routes', icon: Bookmark, label: t('nav.routes') },
    { href: '/trips', icon: History, label: t('nav.trips') },
    { href: '/analytics', icon: BarChart2, label: t('nav.analytics') },
    { href: '/fuel', icon: Fuel, label: t('nav.fuel') },
    { href: '/safety', icon: ShieldAlert, label: t('nav.safety'), accent: 'text-purple-400' },
    { href: '/emergency', icon: AlertTriangle, label: t('nav.emergency'), accent: 'text-destructive' },
  ];

  const userItems = [
    { href: '/profile', icon: User, label: t('nav.profile') },
    { href: '/settings', icon: Settings, label: t('nav.settings') },
  ];

  if (isAdmin) {
    userItems.unshift({ href: '/admin', icon: Shield, label: t('nav.admin') });
  }

  const NavLink = ({ item }: { item: typeof navItems[number] & { accent?: string } }) => {
    const isActive = location === item.href;
    return (
      <Link href={item.href} className="block w-full">
        <button
          title={item.label}
          onClick={() => setIsMobileOpen(false)}
          className={cn(
            'group relative w-full flex items-center justify-center h-11 rounded-xl transition-all duration-200',
            isActive
              ? 'bg-primary/20 text-primary shadow-lg shadow-primary/10 border border-primary/30'
              : cn('text-white/40 hover:text-white/80 hover:bg-white/5', item.accent),
          )}
        >
          <item.icon className="w-[18px] h-[18px]" />
          {/* Tooltip */}
          <span className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg bg-[#0D1526] border border-white/10 px-3 py-1.5 text-xs font-medium text-white/90 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-xl">
            {item.label}
          </span>
        </button>
      </Link>
    );
  };

  if (!user && location === '/auth') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[100dvh] bg-[#060C1A] text-foreground flex overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#060C1A]/90 backdrop-blur-xl border-b border-white/5 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/40">
            <Navigation className="w-4 h-4 text-primary" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-white">SmartRoute</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsMobileOpen(!isMobileOpen)} className="text-white/60 hover:text-white">
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Sidebar — icon-only rail */}
      <aside
        className={cn(
          'fixed md:relative top-0 left-0 h-[100dvh] w-[60px] flex flex-col z-40 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          'bg-[#080E1E] border-r border-white/[0.06]',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        {/* Logo mark */}
        <div className="hidden md:flex items-center justify-center h-16 border-b border-white/[0.06]">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center shadow-lg shadow-primary/25">
            <Navigation className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Nav items */}
        <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1 scrollbar-none mt-14 md:mt-0">
          {navItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>

        {/* Bottom user actions */}
        <div className="py-4 px-2 border-t border-white/[0.06] space-y-1">
          {userItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
          {user ? (
            <button
              title={t('action.logout')}
              onClick={() => signOut()}
              className="group relative w-full flex items-center justify-center h-11 rounded-xl text-white/30 hover:text-destructive hover:bg-destructive/10 transition-all duration-200"
            >
              <LogOut className="w-[18px] h-[18px]" />
              <span className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg bg-[#0D1526] border border-white/10 px-3 py-1.5 text-xs font-medium text-white/90 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-xl">
                {t('action.logout')}
              </span>
            </button>
          ) : (
            <Link href="/auth" className="block w-full">
              <button
                title={t('action.login')}
                className="group relative w-full flex items-center justify-center h-11 rounded-xl text-primary hover:bg-primary/15 border border-primary/20 transition-all duration-200"
              >
                <User className="w-[18px] h-[18px]" />
                <span className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg bg-[#0D1526] border border-white/10 px-3 py-1.5 text-xs font-medium text-white/90 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-xl">
                  {t('action.login')}
                </span>
              </button>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative w-full h-[100dvh] pt-14 md:pt-0 overflow-hidden bg-[#060C1A]">
        {/* Ambient depth glows */}
        <div className="absolute top-[-20%] left-[-5%] w-[45%] h-[50%] rounded-full bg-primary/8 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-5%] w-[45%] h-[50%] rounded-full bg-cyan-500/6 blur-[140px] pointer-events-none" />
        {children}
      </main>
    </div>
  );
};
