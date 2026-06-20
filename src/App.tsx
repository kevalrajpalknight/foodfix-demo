import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { FoodFixMain } from './components/FoodFixMain';
import { getSupabaseClient, getSavedSupabaseConfig, initSupabaseClient } from './supabaseClient';
import { User } from '@supabase/supabase-js';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [configVersion, setConfigVersion] = useState(0);

  useEffect(() => {
    // Refresh client in case config changed
    const supabase = initSupabaseClient();
    if (!supabase) {
      setUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    }).catch(err => {
      console.error("Error getting session:", err);
      setUser(null);
      setLoading(false);
    });

    // Listen to changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [configVersion]);

  const handleConfigChanged = () => {
    setConfigVersion(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 font-medium tracking-wide">Connecting to Auth Service...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onConfigChanged={handleConfigChanged} />;
  }

  return <FoodFixMain user={user} />;
}
