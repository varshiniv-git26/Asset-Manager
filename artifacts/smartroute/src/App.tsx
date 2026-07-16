import React from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from '@/components/Layout';
import { AuthProvider } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
    mutations: { retry: 0 },
  },
});

import Dashboard from '@/pages/Dashboard';
import AuthPage from '@/pages/Auth';
import ActiveNavigation from '@/pages/Navigate';
import POIExplorer from '@/pages/POI';
import WeatherDashboard from '@/pages/Weather';
import AiChat from '@/pages/AiChat';
import TripPlanner from '@/pages/TripPlanner';
import SavedRoutes from '@/pages/Routes';
import Analytics from '@/pages/Analytics';
import FuelCalculator from '@/pages/Fuel';
import SafetyMode from '@/pages/Safety';
import Emergency from '@/pages/Emergency';
import Profile from '@/pages/Profile';
import Settings from '@/pages/Settings';
import AdminDashboard from '@/pages/Admin';
import NotFound from '@/pages/not-found';

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected Routes wrapped in Layout */}
      <Route path="/">
        <Layout><Dashboard /></Layout>
      </Route>
      <Route path="/navigate">
        <Layout><ActiveNavigation /></Layout>
      </Route>
      <Route path="/poi">
        <Layout><POIExplorer /></Layout>
      </Route>
      <Route path="/weather">
        <Layout><WeatherDashboard /></Layout>
      </Route>
      <Route path="/ai">
        <Layout><AiChat /></Layout>
      </Route>
      <Route path="/ai/trip-planner">
        <Layout><TripPlanner /></Layout>
      </Route>
      <Route path="/routes">
        <Layout><SavedRoutes /></Layout>
      </Route>
      <Route path="/trips">
        {/* Reusing routes UI for trips for this demo as they share visual similarities */}
        <Layout><SavedRoutes /></Layout>
      </Route>
      <Route path="/analytics">
        <Layout><Analytics /></Layout>
      </Route>
      <Route path="/fuel">
        <Layout><FuelCalculator /></Layout>
      </Route>
      <Route path="/safety">
        <Layout><SafetyMode /></Layout>
      </Route>
      <Route path="/emergency">
        <Layout><Emergency /></Layout>
      </Route>
      <Route path="/profile">
        <Layout><Profile /></Layout>
      </Route>
      <Route path="/settings">
        <Layout><Settings /></Layout>
      </Route>
      <Route path="/admin">
        <Layout><AdminDashboard /></Layout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
