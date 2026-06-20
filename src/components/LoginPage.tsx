import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, Settings, AlertCircle, CheckCircle, Database, ChevronDown, ChevronUp, Loader2, KeyRound } from 'lucide-react';
import { getSavedSupabaseConfig, saveSupabaseConfig, getSupabaseClient } from '../supabaseClient';

interface LoginPageProps {
  onConfigChanged: () => void;
}

export const LoginPage = ({ onConfigChanged }: LoginPageProps) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [infoStatus, setInfoStatus] = useState<string | null>(null);

  // Supabase Configuration Panel
  const [showConfig, setShowConfig] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [inputKey, setInputKey] = useState('');
  const [config, setConfig] = useState(getSavedSupabaseConfig());

  useEffect(() => {
    setInputUrl(config.url);
    setInputKey(config.key);
    // If we have no config, default to show the setup panel
    if (!config.url || !config.key) {
      setShowConfig(true);
    }
  }, [config]);

  const handleConfigSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);
    setInfoStatus(null);

    if (!inputUrl.trim() || !inputKey.trim()) {
      setErrorStatus('Please provide both a valid Supabase project URL and public Anon key.');
      return;
    }

    try {
      // Basic URL verification
      new URL(inputUrl.trim());
    } catch {
      setErrorStatus('Project URL must be a valid URL starting with http:// or https://');
      return;
    }

    saveSupabaseConfig(inputUrl.trim(), inputKey.trim());
    const newConfig = getSavedSupabaseConfig();
    setConfig(newConfig);
    onConfigChanged();
    setInfoStatus('Supabase configuration saved successfully!');
    setTimeout(() => {
      setInfoStatus(null);
    }, 3000);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);
    setInfoStatus(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorStatus('Supabase client is not configured yet. Please configure it in the Setup panel first.');
      setShowConfig(true);
      return;
    }

    if (!email || !password) {
      setErrorStatus('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setErrorStatus('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const redirectUrl = "https://ai.studio/apps/eee4d1bb-8139-4eaa-824c-be46eec6497e";
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
          }
        });

        if (error) throw error;

        if (data.user && data.session === null) {
          setInfoStatus('Registration completed! Please check your inbox for a confirmation link to register successfully.');
        } else {
          setInfoStatus('Account created and signed in successfully!');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }
    } catch (err: any) {
      console.error(err);
      setErrorStatus(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 font-sans p-4 relative overflow-hidden">
      {/* Dynamic Background Patterns */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-100 rounded-full blur-3xl opacity-60"></div>
        <div className="absolute bottom-[-10rem] right-[-10rem] w-[30rem] h-[30rem] bg-amber-100 rounded-full blur-3xl opacity-60"></div>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 p-8 shadow-xl shadow-slate-100 relative z-10">
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 text-orange-500 rounded-2xl mb-4 font-bold text-3xl"
          >
            🍔
          </motion.div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Food<span className="text-orange-500">Fix</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Your premium culinary companion</p>
        </div>

        {/* Configuration Setup Box */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden text-xs">
          <button 
            type="button" 
            onClick={() => setShowConfig(!showConfig)}
            className="w-full flex items-center justify-between p-3.5 text-slate-600 font-semibold hover:bg-slate-100/70 transition"
          >
            <div className="flex items-center gap-2">
              <Settings className={`w-4 h-4 text-slate-500 ${!config.url ? "animate-pulse" : ""}`} />
              <span>Supabase Connection Settings</span>
              {config.url && config.key ? (
                <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-100">
                  Ready
                </span>
              ) : (
                <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  Needed
                </span>
              )}
            </div>
            {showConfig ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <AnimatePresence initial={false}>
            {showConfig && (
              <motion.form 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleConfigSave}
                className="p-4 border-t border-slate-200 flex flex-col gap-3 bg-white"
              >
                <p className="text-slate-500 leading-relaxed">
                  Provide your Supabase URL &amp; public keys to configure connection. These will survive page refreshes inside this browser. Better yet, save them in <code className="bg-slate-100 text-slate-700 rounded px-1">.env.example</code>!
                </p>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Supabase Project URL</label>
                  <div className="relative">
                    <Database className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      value={inputUrl}
                      onChange={(e) => setInputUrl(e.target.value)}
                      placeholder="https://example.supabase.co" 
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-orange-500 text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Anon API Key</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="password" 
                      value={inputKey}
                      onChange={(e) => setInputKey(e.target.value)}
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-orange-500 text-slate-800"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-xl transition text-center"
                >
                  Save Connection Settings
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Status Messages */}
        <AnimatePresence mode="wait">
          {errorStatus && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-rose-50 text-rose-600 p-3.5 rounded-2xl border border-rose-100 text-xs mb-4 flex items-start gap-2.5 font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorStatus}</span>
            </motion.div>
          )}

          {infoStatus && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-emerald-50 text-emerald-600 p-3.5 rounded-2xl border border-emerald-100 text-xs mb-4 flex items-start gap-2.5 font-medium"
            >
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoStatus}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sign In / Sign Up Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-slate-700 text-xs font-semibold mb-1.5 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 text-slate-800 transition tracking-wide text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 text-xs font-semibold mb-1.5 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-4.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 text-slate-800 transition tracking-wide text-sm font-medium"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-md shadow-orange-100 flex items-center justify-center gap-2 mt-6 cursor-pointer disabled:bg-orange-400 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{isSignUp ? 'Create Culinary Account' : 'Sign In to FoodFix'}</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center border-t border-slate-100 pt-5">
          <p className="text-slate-500 text-sm">
            {isSignUp ? 'Already a FoodFix member?' : 'New directory explorer?'}
            <button 
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorStatus(null);
                setInfoStatus(null);
              }}
              className="text-orange-500 font-bold ml-1.5 hover:underline focus:outline-none"
            >
              {isSignUp ? 'Sign In' : 'Sign Up Free'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
