
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { Activity, Log } from '../types';

interface MonthCalendarViewProps {
  onClose: () => void;
  selectedDate: string;
  onDateSelect: (date: string) => void;
  activities: Activity[];
  logs: Log[];
}

const MonthCalendarView: React.FC<MonthCalendarViewProps> = ({ onClose, selectedDate, onDateSelect, activities, logs }) => {
  const [viewDate, setViewDate] = useState(new Date(selectedDate));

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => {
    const d = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return d === 0 ? 6 : d - 1; // Lunes es 0
  };

  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));

  const monthName = viewDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const dayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  const getDayContent = (day: number) => {
    const dateStr = new Date(viewDate.getFullYear(), viewDate.getMonth(), day).toISOString().split('T')[0];
    const dayLogs = logs.filter(l => l.logged_at === dateStr && l.value > 0);
    return dayLogs.map(l => activities.find(a => a.id === l.activity_id)?.color).filter(Boolean) as string[];
  };

  const days = [];
  const totalSlots = 42;
  const firstDay = firstDayOfMonth(viewDate);
  const totalDays = daysInMonth(viewDate);

  for (let i = 0; i < totalSlots; i++) {
    if (i < firstDay || i >= firstDay + totalDays) {
      days.push(null);
    } else {
      days.push(i - firstDay + 1);
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[110] bg-white flex flex-col pt-safe overflow-hidden"
    >
      {/* Header Expandido */}
      <div className="flex justify-between items-center px-6 py-6 border-b border-slate-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
            <CalendarIcon size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 capitalize leading-tight">{monthName}</h2>
            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">Explora tu historial</p>
          </div>
        </div>
        <button onClick={onClose} className="p-3 bg-slate-50 text-slate-400 rounded-full active:bg-slate-100 transition-all">
          <X size={24} />
        </button>
      </div>

      {/* Navegación Reforzada */}
      <div className="flex items-center justify-between px-6 py-8">
        <motion.button whileTap={{ scale: 0.8 }} onClick={prevMonth} className="p-4 bg-slate-50 rounded-2xl text-slate-800 shadow-sm border border-slate-100">
          <ChevronLeft size={28} strokeWidth={2.5} />
        </motion.button>
        <button onClick={() => setViewDate(new Date())} className="px-6 py-3 bg-blue-50 text-blue-600 font-black text-xs uppercase tracking-widest rounded-2xl border border-blue-100 shadow-sm active:scale-95 transition-transform">
          Mes Actual
        </button>
        <motion.button whileTap={{ scale: 0.8 }} onClick={nextMonth} className="p-4 bg-slate-50 rounded-2xl text-slate-800 shadow-sm border border-slate-100">
          <ChevronRight size={28} strokeWidth={2.5} />
        </motion.button>
      </div>

      {/* Grid Maximizada */}
      <div className="px-3 flex-1 overflow-y-auto no-scrollbar">
        <div className="grid grid-cols-7 gap-1 mb-4">
          {dayLabels.map(l => (
            <div key={l} className="text-center text-[10px] font-black text-slate-300 uppercase tracking-widest py-2">{l}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} className="aspect-square opacity-0" />;
            
            const colors = getDayContent(day);
            const dateObj = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
            const dateStr = dateObj.toISOString().split('T')[0];
            const isSelected = dateStr === selectedDate;
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            return (
              <motion.button 
                key={day}
                whileTap={{ scale: 0.9 }}
                onClick={() => onDateSelect(dateStr)}
                className={`
                  aspect-square rounded-[22px] flex flex-col items-center justify-center relative transition-all border-2
                  ${isSelected ? 'bg-slate-900 border-slate-900 text-white shadow-xl scale-105 z-10' : 'bg-white border-slate-50 text-slate-700'}
                  ${isToday && !isSelected ? 'border-blue-500 font-black text-blue-600' : ''}
                `}
              >
                <span className="text-base font-bold">{day}</span>
                <div className="flex gap-0.5 mt-1.5 max-w-[85%] flex-wrap justify-center overflow-hidden h-1">
                  {colors.slice(0, 5).map((c, i) => (
                    <div key={i} className="w-1 h-1 rounded-full" style={{ backgroundColor: isSelected ? 'white' : c }} />
                  ))}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Footer Leyenda */}
      <div className="p-8 bg-slate-50/80 border-t border-slate-100 backdrop-blur-md">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles size={16} className="text-yellow-500" />
          <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">Resumen de Hábitos</h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {activities.length > 0 ? (
            activities.slice(0, 6).map(a => (
              <div key={a.id} className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.color }} />
                <span className="text-[10px] font-bold text-slate-700">{a.name}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 font-medium italic">Empieza creando un hábito para ver tu progreso aquí.</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MonthCalendarView;
