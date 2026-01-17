
import React from 'react';
import { Activity, HabitStats, ActivityType, Frequency } from '../types';
import { Flame, Target, ChevronRight } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { motion } from 'framer-motion';

interface HabitCardProps {
  activity: Activity;
  stats: HabitStats;
  onEdit: () => void;
}

const HabitCard: React.FC<HabitCardProps> = ({ activity, stats, onEdit }) => {
  const progress = (stats.currentValue / activity.target_value) * 100;
  const IconComponent = (LucideIcons as any)[activity.icon] || Target;

  const getFreqText = () => {
    if (activity.frequency === Frequency.DAILY) return "Diario";
    if (activity.frequency === Frequency.WEEKLY) return "Semanal";
    return "Mensual";
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onEdit}
      className="w-full text-left p-5 bg-white rounded-[28px] shadow-sm border border-slate-100 mb-4 flex flex-col gap-4 active:border-blue-200 transition-colors"
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <div 
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg" 
            style={{ backgroundColor: activity.color, boxShadow: `0 8px 16px -4px ${activity.color}44` }}
          >
            <IconComponent size={22} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 tracking-tight text-[15px]">{activity.name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100 tracking-wider">
                {getFreqText()}
              </span>
              {activity.frequency === Frequency.DAILY && stats.streak > 0 && (
                <span className="flex items-center gap-0.5 text-orange-500 text-[9px] font-bold uppercase tracking-tight bg-orange-50 px-2 py-0.5 rounded-lg">
                  <Flame size={10} fill="currentColor" />
                  {stats.streak}d Racha
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="p-2 text-slate-200">
          <ChevronRight size={18} strokeWidth={3} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-slate-300 px-1">
          <span>Meta {stats.periodLabel}</span>
          <span className="text-slate-600">
            {stats.currentValue} / {activity.target_value} {activity.unit_name || ''}
          </span>
        </div>
        <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full rounded-full"
            style={{ backgroundColor: activity.color }}
          />
        </div>
      </div>
    </motion.button>
  );
};

export default HabitCard;
