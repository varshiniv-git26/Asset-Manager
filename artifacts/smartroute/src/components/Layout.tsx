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
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface NavItem {
  href: string;
  icon: LucideIcon;
  label: string;
  accent?: string;
}

// Defined at module level — never inside a component — to keep hook order stable
const NavLink = ({
  item,
  currentPath,
  onClose,
}: {
  item: NavItem;
  currentPath: string;
  onClose: () => void;
}) => {
  const isActive = currentPath === item.href;
  return (
    <Link href={item.href} className="block w-full">
      <button
        onClick={onClose}
        className={cn(
          'w-full flex items-center gap-3 px-3 h-10 rounded-xl transition-all duration-200 text-left',
          isActive
            ? 'bg-primary/20 text-primary border border-primary/25 shadow-sm shadow-primary/10'
            : cn('text-white/50 hover:text-white/90 hover:bg-white/5', item.accent),
        )}
      >
        <item.icon className="w-[17px] h-[17px] flex-shrink-0" />
        <span className="text-[13px] font-medium tracking-wide truncate">{item.label}</span>
      </button>
    </Link>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [location] = useLocation();
  const { t } = useTranslation();
  const { user, isAdmin, signOut } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const closeMobile = React.useCallback(() => setIsMobileOpen(false), []);

  const navItems: NavItem[] = [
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
    { href: '/emergency', icon: AlertTriangle, label: t('nav.emergency'), accent: 'text-red-400' },
  ];

  const userItems: NavItem[] = [
    { href: '/profile', icon: User, label: t('nav.profile') },
    { href: '/settings', icon: Settings, label: t('nav.settings') },
  ];

  if (isAdmin) {
    userItems.unshift({ href: '/admin', icon: Shield, label: t('nav.admin') });
  }

  if (!user && location === '/auth') return <>{children}</>;

  return (
    <div className="min-h-[100dvh] bg-[#060C1A] text-foreground flex overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#060C1A]/95 backdrop-blur-xl border-b border-white/5 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center shadow-md shadow-primary/20">
            <Navigation className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-white">SmartRoute</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsMobileOpen(!isMobileOpen)} className="text-white/60 hover:text-white">
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed md:relative top-0 left-0 h-[100dvh] w-56 flex flex-col z-40',
          'bg-[#07101F] border-r border-white/[0.06]',
          'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        {/* Logo */}
        <div className="hidden md:flex items-center gap-3 px-4 h-16 border-b border-white/[0.06] flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center shadow-lg shadow-primary/25 flex-shrink-0">
            <Navigation className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-[15px] tracking-tight text-white leading-none">SmartRoute</h1>
            <p className="text-[9px] uppercase tracking-[0.15em] text-primary/80 font-semibold mt-0.5">AI Navigation</p>
          </div>
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto py-3 px-3 scrollbar-none mt-14 md:mt-0">
          <div className="space-y-0.5">
            {navItems.map((item) => (
              <NavLink key={item.href} item={item} currentPath={location} onClose={closeMobile} />
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06] space-y-0.5">
            <p className="px-3 text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-2">Account</p>
            {userItems.map((item) => (
              <NavLink key={item.href} item={item} currentPath={location} onClose={closeMobile} />
            ))}
            {user ? (
              <button
                onClick={() => signOut()}
                className="w-full flex items-center gap-3 px-3 h-10 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/8 transition-all duration-200"
              >
                <LogOut className="w-[17px] h-[17px] flex-shrink-0" />
                <span className="text-[13px] font-medium">{t('action.logout')}</span>
              </button>
            ) : (
              <Link href="/auth" className="block w-full">
                <button className="w-full flex items-center gap-3 px-3 h-10 rounded-xl text-primary hover:bg-primary/10 border border-primary/20 transition-all duration-200">
                  <User className="w-[17px] h-[17px] flex-shrink-0" />
                  <span className="text-[13px] font-medium">{t('action.login')}</span>
                </button>
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 relative w-full h-[100dvh] pt-14 md:pt-0 overflow-hidden bg-[#060C1A]">
        <div className="absolute top-[-20%] left-[-5%] w-[45%] h-[50%] rounded-full bg-primary/8 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-5%] w-[45%] h-[50%] rounded-full bg-cyan-500/6 blur-[140px] pointer-events-none" />
        {children}
      </main>
    </div>
  );
};
