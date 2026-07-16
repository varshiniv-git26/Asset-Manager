import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, Smartphone, ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signInWithGoogle } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      setLocation('/');
    } catch (error: any) {
      toast({
        title: "Authentication Failed",
        description: error.message || "Invalid credentials",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      setLocation('/');
    } catch (error: any) {
      toast({
        title: "Google Sign In Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[#0A0F1C] relative overflow-hidden p-4">
      {/* Dynamic Background */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-primary/20 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-accent/20 blur-[150px] pointer-events-none" />
      
      <div className="w-full max-w-[1000px] h-[600px] glass-panel rounded-3xl flex overflow-hidden relative z-10 shadow-2xl shadow-primary/10">
        
        {/* Left Side - Visual/Branding */}
        <div className="hidden md:flex flex-1 flex-col justify-between p-12 bg-white/5 relative overflow-hidden border-r border-white/5">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-10 mix-blend-overlay" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h1 className="font-display font-bold text-3xl tracking-tight text-white">SmartRoute</h1>
            </div>
            
            <h2 className="text-4xl font-display font-medium text-white leading-tight mb-6">
              Precision navigation.<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                Engineered for the modern driver.
              </span>
            </h2>
            <p className="text-white/60 text-lg max-w-sm">
              Experience the next generation of routing with AI-powered insights, real-time analytics, and premium guidance.
            </p>
          </div>
          
          <div className="relative z-10">
            <div className="flex -space-x-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0A0F1C] bg-white/10 backdrop-blur-md flex items-center justify-center text-xs font-bold text-white/50">
                  User
                </div>
              ))}
            </div>
            <p className="text-sm text-white/40 mt-4">Join 100,000+ drivers globally.</p>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="flex-1 p-8 md:p-16 flex flex-col justify-center relative bg-black/20">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-[360px] mx-auto"
          >
            <h3 className="text-2xl font-display font-semibold text-white mb-2">
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </h3>
            <p className="text-white/50 mb-8">
              {mode === 'login' ? 'Enter your credentials to access your routes.' : 'Sign up to start planning your premium journeys.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <Input 
                    type="email" 
                    placeholder="Email address" 
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="pl-12 h-14 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-primary rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="relative">
                  <Lock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <Input 
                    type="password" 
                    placeholder="Password" 
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="pl-12 h-14 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-primary rounded-xl"
                  />
                </div>
              </div>

              {mode === 'login' && (
                <div className="flex justify-end">
                  <Button variant="link" className="px-0 text-primary hover:text-primary/80 h-auto font-normal">
                    Forgot password?
                  </Button>
                </div>
              )}

              <Button type="submit" className="w-full h-14 text-base font-semibold rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all group" disabled={loading}>
                {loading ? 'Authenticating...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-[#0A0F1C] text-white/40">Or continue with</span>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <Button variant="outline" type="button" onClick={handleGoogleSignIn} className="h-12 border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Google
                </Button>
                <Button variant="outline" type="button" className="h-12 border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl">
                  <Smartphone className="w-5 h-5 mr-2" />
                  Phone
                </Button>
              </div>
            </div>

            <p className="mt-10 text-center text-sm text-white/40">
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-primary hover:text-primary/80 font-medium transition-colors">
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
