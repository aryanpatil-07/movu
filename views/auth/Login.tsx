import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../../components/Button';
import { GlassCard } from '../../components/GlassCard';
import { authService } from '../../services/auth';
import { AppRoute, User } from '../../types';
import { ArrowLeft, Mail, Lock, Loader2, AlertCircle } from 'lucide-react';

const MotionDiv = motion.div as any;

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  onNavigate: (route: AppRoute) => void;
  initialMode?: 'login' | 'signup';
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, onNavigate, initialMode = 'login' }) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = mode === 'login' 
        ? await authService.signIn(email, password)
        : await authService.signUp(email, password);
      onLoginSuccess(user);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 relative overflow-hidden bg-midnight-950">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px] animate-blob mix-blend-screen" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] animate-blob animation-delay-2000 mix-blend-screen" />

      <MotionDiv 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        <button 
          onClick={() => onNavigate({ section: 'landing' })}
          className="mb-8 flex items-center text-steel-400 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
        </button>

        <GlassCard className="p-8 border-t-4 border-t-cyan-500 shadow-glow-cyan">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
              {mode === 'login' ? 'Welcome Back' : 'Join Movu'}
            </h2>
            <p className="text-steel-400 text-sm">
              {mode === 'login' ? 'Sign in to access your smart commute.' : 'Start your journey to stress-free travel.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-steel-500 uppercase tracking-widest ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-steel-500 group-focus-within:text-cyan-400 transition-colors" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-midnight-900/80 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-steel-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all shadow-inner"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-steel-500 uppercase tracking-widest ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-steel-500 group-focus-within:text-cyan-400 transition-colors" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-midnight-900/80 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-steel-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all shadow-inner"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>
            </div>

            {error && (
              <MotionDiv 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-crimson-500/10 border border-crimson-500/50 text-crimson-200 text-xs p-3 rounded-lg flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" />
                {error}
              </MotionDiv>
            )}

            <Button 
              fullWidth 
              size="lg" 
              type="submit" 
              disabled={loading}
              className="mt-8 shadow-glow-cyan"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (mode === 'login' ? 'Access Account' : 'Create Account')}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(null); }}
              className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
            >
              {mode === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </button>
          </div>

          {/* Helper for Demo */}
          <div className="mt-10 pt-6 border-t border-white/5 text-center space-y-3">
            <p className="text-[10px] text-steel-600 uppercase tracking-widest font-mono">Demo Credentials</p>
            <div className="flex justify-center gap-4 text-xs font-mono">
              <span className="cursor-pointer text-steel-400 hover:text-cyan-400 transition-colors" onClick={() => { setEmail('user@movu.app'); setPassword('demopass123'); }}>user@movu.app</span>
              <span className="text-steel-700">|</span>
              <span className="cursor-pointer text-steel-400 hover:text-violet-400 transition-colors" onClick={() => { setEmail('admin@movu.app'); setPassword('demopass123'); }}>admin@movu.app</span>
            </div>
          </div>
        </GlassCard>
      </MotionDiv>
    </div>
  );
};