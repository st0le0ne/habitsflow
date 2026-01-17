
import React from 'react';
import { Activity, ActivityType, Log, HabitStats } from '../types';
import { Check, Plus, Minus, Edit2, CheckCircle2, ShieldAlert, Skull } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { motion } from 'framer-motion';

interface LogEntryProps {
  activity: Activity;
  currentLog?: Log;
  onSave: (value: number) => void;
  onEdit: () => void;
  penaltyActive?: boolean;
  periodStats: HabitStats;
}

const LogEntry: React.FC<LogEntryProps> = ({ activity, currentLog, onSave, onEdit, penaltyActive, periodStats }) => {
  const value = currentLog?.value || 0;
  
  // Aplicar penalización del 50% si ayer hubo derrota. 
  // Ahora aplica a NUMERIC y a BINARY si tienen meta > 1
  const shouldApplyPenalty = penaltyActive && (activity.activity_type === ActivityType.NUMERIC || (activity.activity_type === ActivityType.BINARY && activity.target_value > 1));
  const effectiveTarget = shouldApplyPenalty 
    ? Math.ceil(activity.target_value * 1.5)
    : activity.target_value;

  const isCompletedToday = value >= 1;
  const isPeriodCompleted = periodStats.currentValue >= effectiveTarget;

  const IconComponent = (LucideIcons as any)[activity.icon] || LucideIcons.Activity;

  const handleToggle = () => {
    onSave(value > 0 ? 0 : 1);
  };

  const handleCompleteAll = () => {
    onSave(effectiveTarget);
  };

  const adjustNumeric = (delta: number) => {
    onSave(Math.max(0, value + delta));
  };

  // Render para tipo DERROTA
  if (activity.activity_type === ActivityType.DERROTA) {
    return (
      <motion.div 
        whileTap={{ scale: 0.98 }}
        className={`p-4 rounded-[28px] border-2 transition-all duration-300 flex items-center justify-between ${
          value > 0 ? 'bg-red-50 border-red-200 shadow-inner' : 'bg-white border-slate-100 shadow-sm'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-slate-900 text-white shadow-lg">
            <Skull size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-[15px] leading-tight flex items-center gap-1.5">
              {activity.name}
              {value > 0 && <ShieldAlert size={14} className="text-red-500 animate-pulse" />}
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-red-400 mt-0.5">
              {value > 0 ? '¡Derrota hoy! -50 XP' : 'Resiste la tentación'}
            </p>
          </div>
        </div>
        <button
          onClick={handleToggle}
          className={`w-12 h-12 rounded-[20px] flex items-center justify-center transition-all ${
            value > 0 
              ? 'bg-red-500 text-white shadow-lg shadow-red-200 scale-110' 
              : 'bg-slate-50 text-slate-300 border-2 border-slate-100'
          }`}
        >
          {value > 0 ? <Skull size={24} /> : <Check size={24} />}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-4 rounded-[28px] border transition-all duration-300 ${
        isPeriodCompleted ? 'bg-white border-green-50 shadow-md ring-1 ring-green-100' : 'bg-white border-slate-50 shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div 
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white relative shadow-lg transition-all"
            style={{ 
              backgroundColor: activity.color, 
              boxShadow: `0 8px 16px -4px ${activity.color}44`,
              opacity: isCompletedToday || activity.activity_type === ActivityType.NUMERIC ? 1 : 0.5,
              transform: isCompletedToday ? 'scale(1)' : 'scale(0.95)'
            }}
          >
            <IconComponent size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-[15px] leading-tight">
              {activity.name}
              {isPeriodCompleted && <Check size={14} className="inline ml-1.5 text-green-500" strokeWidth={3} />}
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isPeriodCompleted ? 'text-green-500' : 'text-slate-400'}`}>
                {activity.activity_type === ActivityType.BINARY 
                  ? (activity.target_value > 1 
                      ? `${periodStats.currentValue}/${effectiveTarget} ${periodStats.periodLabel}` 
                      : (isCompletedToday ? 'Completado hoy' : 'Pendiente hoy'))
                  : `${value}/${effectiveTarget} ${activity.unit_name || 'Veces'}`
                }
              </span>
              {shouldApplyPenalty && !isPeriodCompleted && (
                <span className="text-[8px] font-extrabold bg-red-100 text-red-600 px-1.5 py-0.5 rounded-md uppercase tracking-tighter border border-red-200 animate-pulse">
                  Penalización +50%
                </span>
              )}
              <button onClick={onEdit} className="p-1 text-slate-300 active:text-blue-500 transition-colors">
                <Edit2 size={11} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activity.activity_type === ActivityType.BINARY ? (
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={handleToggle}
              className={`w-12 h-12 rounded-[20px] flex items-center justify-center transition-all ${
                isCompletedToday 
                  ? 'bg-green-500 text-white shadow-lg ring-4 ring-green-100' 
                  : 'bg-slate-50 text-slate-300 border-2 border-slate-100'
              }`}
            >
              <Check size={24} strokeWidth={3} />
            </motion.button>
          ) : (
            <div className="flex items-center gap-2">
              {!isPeriodCompleted && (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleCompleteAll}
                  className="w-10 h-10 flex items-center justify-center bg-blue-50 text-blue-500 rounded-xl border border-blue-100"
                >
                  <CheckCircle2 size={20} />
                </motion.button>
              )}
              
              <div className="flex items-center bg-slate-50 rounded-[20px] p-1 gap-1 border border-slate-100">
                <motion.button whileTap={{ scale: 0.8 }} onClick={() => adjustNumeric(-1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-[14px] text-slate-400 shadow-sm border border-slate-100">
                  <Minus size={14} />
                </motion.button>
                <span className="font-bold text-sm min-w-[1.8rem] text-center text-slate-700">{value}</span>
                <motion.button whileTap={{ scale: 0.8 }} onClick={() => adjustNumeric(1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-[14px] text-blue-600 shadow-sm border border-slate-100">
                  <Plus size={14} />
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default LogEntry;
