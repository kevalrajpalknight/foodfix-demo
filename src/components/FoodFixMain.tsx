import { categories, foodItems } from '../data';
import { SearchBar } from './SearchBar';
import { FoodGrid } from './FoodGrid';
import { SupportChat } from './SupportChat';
import { getSupabaseClient } from '../supabaseClient';
import { User } from '@supabase/supabase-js';
import { LogOut, MapPin, User as UserIcon } from 'lucide-react';

interface FoodFixMainProps {
  user: User;
}

export const FoodFixMain = ({ user }: FoodFixMainProps) => {
  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      <nav className="bg-white border-b border-slate-100 py-4 px-8 flex justify-between items-center sticky top-0 z-10 shadow-sm shadow-slate-100/40">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-extrabold text-orange-500 tracking-tight">Food<span className="text-slate-800">Fix</span></h1>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 uppercase tracking-widest ml-2">Beta</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-1.5 bg-slate-50 text-slate-500 hover:text-slate-700 border border-slate-100 px-3 py-1.5 rounded-full text-xs transition cursor-pointer">
            <MapPin className="w-3.5 h-3.5 text-orange-500" />
            <span className="font-semibold">Deliver to Silicon Valley, CA</span>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 py-1 pl-3 pr-2 rounded-2xl">
            <div className="flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-700 font-semibold max-w-36 truncate">{user.email}</span>
            </div>
            
            <button 
              onClick={handleLogout} 
              className="bg-slate-950 hover:bg-slate-850 text-white transition-all px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span>Sign Out</span>
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        </div>
      </nav>

      <header className="py-12 bg-orange-50 text-center px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-100 rounded-full blur-3xl opacity-30 pointer-events-none"></div>
        <div className="max-w-xl mx-auto relative z-10">
          <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight leading-tight sm:text-5xl">Hungry? We've got you covered.</h2>
          <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">Get the best local food prepared fresh and delivered quickly to your doorstep.</p>
          <SearchBar />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8">
        <section className="mb-12">
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none">
            {categories.map(c => (
              <button key={c.id} className="flex flex-col items-center gap-2 min-w-24 bg-white p-4.5 rounded-2xl border border-slate-200 hover:border-orange-300 hover:shadow-md hover:shadow-orange-50/50 transition duration-300 cursor-pointer shrink-0">
                <span className="text-3xl">{c.icon}</span>
                <span className="font-bold text-xs text-slate-600 tracking-wide uppercase">{c.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex justify-between items-end mb-6">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Popular near you</h3>
              <p className="text-slate-500 text-xs mt-0.5">Handpicked premium dining experiences</p>
            </div>
            <span className="text-xs text-orange-500 font-bold hover:underline cursor-pointer">View All Restaurants</span>
          </div>
          <FoodGrid items={foodItems} />
        </section>
      </main>
      
      <SupportChat />
    </div>
  );
};
