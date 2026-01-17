
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListChecks, UserCircle, Plus, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MobileLayoutProps {
  children: React.ReactNode;
  onAddClick: () => void;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({ children, onAddClick }) => {
  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 relative overflow-hidden">
      {/* Header */}
      <header className="px-6 pt-12 pb-4 bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100/50">
        <h1 className="text-xl font-bold bg-gradient-to-br from-slate-900 to-slate-500 bg-clip-text text-transparent">
          HabitFlow
        </h1>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar">
        <AnimatePresence mode="wait">
          {children}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-100 px-6 pb-10 pt-3 flex justify-between items-center z-[90] max-w-md mx-auto">
        <div className="flex flex-1 justify-around items-center">
          <NavLink 
            to="/" 
            className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-600' : 'text-slate-300'}`}
          >
            {({ isActive }) => (
              <>
                <LayoutDashboard size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Hoy</span>
              </>
            )}
          </NavLink>

          <NavLink 
            to="/insights" 
            className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-600' : 'text-slate-300'}`}
          >
            {({ isActive }) => (
              <>
                <BarChart3 size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Métricas</span>
              </>
            )}
          </NavLink>
        </div>

        {/* Action Button */}
        <div className="relative -top-6 px-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9, rotate: 180 }}
            onClick={onAddClick}
            className="w-14 h-14 bg-slate-900 text-white rounded-[20px] shadow-2xl flex items-center justify-center border-4 border-white active:bg-blue-600 transition-colors"
          >
            <Plus size={28} strokeWidth={3} />
          </motion.button>
        </div>

        <div className="flex flex-1 justify-around items-center">
          <NavLink 
            to="/activities" 
            className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-600' : 'text-slate-300'}`}
          >
            {({ isActive }) => (
              <>
                <ListChecks size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Hábitos</span>
              </>
            )}
          </NavLink>

          <NavLink 
            to="/profile" 
            className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-600' : 'text-slate-300'}`}
          >
            {({ isActive }) => (
              <>
                <UserCircle size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Perfil</span>
              </>
            )}
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export default MobileLayout;
