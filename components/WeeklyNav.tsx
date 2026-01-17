
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { Activity, Log } from '../types';

interface WeeklyNavProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
  activities: Activity[];
  logs: Log[];
  onMonthClick: () => void;
}

const WeeklyNav: React.FC<WeeklyNavProps> = ({ selectedDate, onDateSelect, activities, logs, onMonthClick }) => {
  const getWeekDays = (baseDate: Date) => {
    const days = [];
    const start = new Date(baseDate);
    start.setDate(start.getDate() - 3);
    for (let i = 0; i < 7; i++) {
      days.push(new Date(start));
      start.setDate(start.getDate() + 1);
    }
    return days;
  };

  const days = getWeekDays(new Date(selectedDate));
  const shiftDate = (amount: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + amount);
    onDateSelect(d.toISOString().split('T')[0]);
  };

  const isToday = (date: Date) => date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
  const isSelected = (date: Date) => date.toISOString().split('T')[0] === selectedDate;
  const getDayName = (date: Date) => date.toLocaleDateString('es-ES', { weekday: 'narrow' }).toUpperCase();

  const getCompletedColorsForDate = (dateStr: string) => {
    const dayLogs = logs.filter(l => l.logged_at === dateStr && l.value > 0);
    return dayLogs.map(log => activities.find(a => a.id === log.activity_id)?.color || '#cbd5e1');
  };

  const monthName = new Date(selectedDate).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white px-4 py-4 border-b border-slate-100 sticky top-0 z-20">
      <div className="flex items-center justify-between mb-4">
        <motion.button whileTap={{ scale: 0.7 }} onClick={() => shiftDate(-7)} className="p-3 text-slate-300"><ChevronLeft size={24} strokeWidth={2.5} /></motion.button>
        <div className="flex flex-col items-center">
          <motion.button whileTap={{ scale: 0.95 }} onClick={onMonthClick} className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200/50 shadow-sm active:bg-slate-100 transition-colors">
            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">{monthName}</span>
            <Maximize2 size={10} strokeWidth={3} className="text-blue-600" />
          </motion.button>
          <button onClick={() => onDateSelect(new Date().toISOString().split('T')[0])} className="text-[9px] text-blue-600 font-bold uppercase mt-1 tracking-tight">Hoy</button>
        </div>
        <motion.button whileTap={{ scale: 0.7 }} onClick={() => shiftDate(7)} className="p-3 text-slate-300"><ChevronRight size={24} strokeWidth={2.5} /></motion.button>
      </div>

      <div className="flex justify-between items-start px-1">
        {days.map((date) => {
          const active = isSelected(date);
          const today = isToday(date);
          const dateStr = date.toISOString().split('T')[0];
          const completedColors = getCompletedColorsForDate(dateStr);

          return (
            <motion.button key={dateStr} whileTap={{ scale: 0.85 }} onClick={() => onDateSelect(dateStr)} className="flex flex-col items-center gap-1.5 w-11">
              <span className={`text-[10px] font-bold ${active ? 'text-blue-600' : 'text-slate-300'}`}>{getDayName(date)}</span>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 bg-slate-50 border border-slate-100'} ${today && !active ? 'ring-2 ring-blue-100 ring-offset-1' : ''}`}>
                {date.getDate()}
              </div>
              <div className="flex gap-0.5 h-1 justify-center flex-wrap max-w-full">
                {completedColors.slice(0, 4).map((color, idx) => (
                  <div key={`${dateStr}-${idx}`} className="w-1 h-1 rounded-full" style={{ backgroundColor: color }} />
                ))}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyNav;
