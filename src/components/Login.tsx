import React, { useState } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { Mail, Lock, User, ShieldAlert } from 'lucide-react';

interface LoginProps {
  onRegisterClick: () => void;
  onForgotClick: () => void;
}

export const Login: React.FC<LoginProps> = ({ onRegisterClick, onForgotClick }) => {
  const login = useFinanceStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    // Fake validation
    if (password.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }
    setError('');
    // Extract a name from the email
    const name = email.split('@')[0];
    login(email, name.charAt(0).toUpperCase() + name.slice(1));
  };

  const handleDemoLogin = () => {
    login('demo@expensewise.com', 'Alexander Pierce');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center relative p-6">
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md glass border border-slate-800/80 rounded-2xl p-8 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/20">
            <span className="font-extrabold text-2xl text-white">E</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Welcome Back</h2>
          <p className="text-slate-400 text-xs mt-2">Access your portfolio dashboard</p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-400 text-xs">
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-400">Password</label>
              <button
                type="button"
                onClick={onForgotClick}
                className="text-[11px] text-purple-400 hover:text-purple-300 transition"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-purple-500/20 hover:scale-[1.01] active:scale-[0.99] mt-2"
          >
            Log In
          </button>
        </form>

        <div className="relative flex py-4 items-center">
          <div className="flex-grow border-t border-slate-800" />
          <span className="flex-shrink mx-4 text-slate-500 text-[10px] uppercase font-bold tracking-wider">or continue with</span>
          <div className="flex-grow border-t border-slate-800" />
        </div>

        <button
          onClick={handleDemoLogin}
          className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-purple-400 font-semibold text-xs transition flex items-center justify-center gap-2"
        >
          <User size={14} /> Quick Demo Access (Alex Pierce)
        </button>

        <p className="text-center text-xs text-slate-400 mt-6">
          Don't have an account?{' '}
          <button onClick={onRegisterClick} className="text-purple-400 hover:text-purple-300 font-semibold transition">
            Register
          </button>
        </p>
      </div>
    </div>
  );
};
