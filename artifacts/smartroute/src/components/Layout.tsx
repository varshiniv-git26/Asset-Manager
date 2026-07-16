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
  X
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

  const NavLink = ({ item }: { item: any }) => {
    const isActive = location === item.href;
    return (
      <Link href={item.href} className="block w-full">
        <Button 
          variant={isActive ? "secondary" : "ghost"} 
          className={cn(
            "w-full justify-start gap-3 h-12 transition-all duration-300", 
            isActive ? "bg-white/10 text-white shadow-lg border border-white/10" : "text-white/60 hover:text-white hover:bg-white/5",
            item.accent
          )}
          onClick={() => setIsMobileOpen(false)}
        >
          <item.icon className="w-5 h-5" />
          <span className="font-medium tracking-wide">{item.label}</span>
        </Button>
      </Link>
    );
  };

  if (!user && location === '/auth') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 glass-panel z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/50">
            <Navigation className="w-5 h-5 text-primary" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-glow">SmartRoute</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsMobileOpen(!isMobileOpen)}>
          {isMobileOpen ? <X className="text-white" /> : <Menu className="text-white" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:relative top-0 left-0 h-[100dvh] w-72 glass-panel border-r border-white/5 z-40 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-6 hidden md:flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 border border-white/20">
            <Navigation className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight text-white text-glow leading-none">SmartRoute</h1>
            <p className="text-[10px] uppercase tracking-widest text-primary font-semibold mt-1">AI Navigation</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 md:py-2 scrollbar-none">
          <div className="space-y-1 mt-12 md:mt-0">
            {navItems.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 space-y-1">
            <p className="px-4 text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">Account</p>
            {userItems.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
            {user ? (
              <Button 
                variant="ghost" 
                className="w-full justify-start gap-3 h-12 text-white/60 hover:text-white hover:bg-white/5 transition-all"
                onClick={() => signOut()}
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium tracking-wide">{t('action.logout')}</span>
              </Button>
            ) : (
              <Link href="/auth" className="block w-full">
                <Button className="w-full justify-start gap-3 h-12 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30">
                  <User className="w-5 h-5" />
                  <span className="font-medium tracking-wide">{t('action.login')}</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative w-full h-[100dvh] pt-16 md:pt-0 overflow-hidden bg-[#0A0F1C]">
        {/* Deep ambient background glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/10 blur-[120px] pointer-events-none" />
        
        {children}
      </main>
    </div>
  );
};
