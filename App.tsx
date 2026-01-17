
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Activity, Log, ActivityType, Frequency, HabitStats } from './types';

import { calculateStats } from './utils/stats';
import MobileLayout from './components/MobileLayout';
import LogEntry from './components/LogEntry';
import HabitCard from './components/HabitCard';
import WeeklyNav from './components/WeeklyNav';
import MonthCalendarView from './components/MonthCalendarView';
import { motion, AnimatePresence } from 'framer-motion';
// Added Zap to the imports
import { supabase, supabaseService } from './services/supabase';
import Auth from './components/Auth';
import { Loader2, X, Check, Plus, Trash2, TrendingUp, Award, Calendar, Clock, Target, AlertCircle, Sparkles, Trophy, Star, ShieldAlert, Info, ChevronDown, Skull, Flame, Zap } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const COLORS = ['#0061FF', '#00C853', '#FFAB00', '#D50000', '#6200EA', '#00B8D4', '#FF6D00', '#AA00FF', '#C51162', '#2962FF'];
const ICONS = ['Target', 'Dumbbell', 'Book', 'Droplets', 'Zap', 'Heart', 'Brain', 'Moon', 'Apple', 'Flame', 'Timer', 'Star', 'Trophy', 'Activity', 'Smile'];

const ActivityModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  activity?: Activity;
  onSave: (data: Partial<Activity>) => void;
  onArchive?: (id: string) => void;
  nextColor: string;
}> = ({ isOpen, onClose, activity, onSave, onArchive, nextColor }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<ActivityType>(ActivityType.BINARY);
  const [frequency, setFrequency] = useState<Frequency>(Frequency.DAILY);
  const [unit, setUnit] = useState('Veces');
  const [target, setTarget] = useState(1);
  const [color, setColor] = useState(nextColor);
  const [icon, setIcon] = useState('Target');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (activity) {
      setName(activity.name);
      setType(activity.activity_type);
      setFrequency(activity.frequency || Frequency.DAILY);
      setUnit(activity.unit_name || 'Veces');
      setTarget(activity.target_value);
      setColor(activity.color);
      setIcon(activity.icon || 'Target');
    } else {
      setName('');
      setType(ActivityType.BINARY);
      setFrequency(Frequency.DAILY);
      setUnit('Veces');
      setTarget(1);
      setColor(nextColor);
      setIcon('Target');
    }
    setIsError(false);
  }, [activity, isOpen, nextColor]);

  const handleSave = () => {
    if (!name.trim()) {
      setIsError(true);
      return;
    }
    onSave({ name: name.trim(), activity_type: type, frequency, unit_name: unit, target_value: target, color, icon });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="w-full max-w-md bg-white rounded-t-[32px] p-6 pb-12 shadow-2xl relative z-10 overflow-y-auto max-h-[95vh] no-scrollbar">
        <div className="flex justify-center mb-4"><div className="w-10 h-1 bg-slate-100 rounded-full" /></div>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-800">{activity ? 'Editar hábito' : 'Nuevo hábito'}</h3>
          <button onClick={onClose} className="p-2 bg-slate-50 text-slate-400 rounded-full"><X size={20} /></button>
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Hábito *</label>
            <div className="relative">
              <input value={name} onChange={e => { setName(e.target.value); setIsError(false); }} placeholder="Ej: Gimnasio, Leer, Sin alcohol..." className={`w-full p-4 bg-slate-50 rounded-2xl border-2 transition-all font-semibold outline-none ${isError ? 'border-red-200 bg-red-50 text-red-900' : 'border-transparent focus:border-blue-500 focus:bg-white text-slate-800'}`} />
              {isError && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-red-500 text-[10px] font-bold uppercase flex items-center gap-1"><AlertCircle size={14} /> Requerido</div>}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tipo de objetivo</label>
            <div className="grid grid-cols-3 gap-3">
              <button onClick={() => setType(ActivityType.BINARY)} className={`p-4 rounded-2xl flex flex-col items-center gap-2 border-2 transition-all ${type === ActivityType.BINARY ? 'border-blue-500 bg-blue-50 text-blue-600 scale-[1.02]' : 'border-slate-50 bg-slate-50 text-slate-400'}`}>
                <Check size={20} strokeWidth={3} />
                <span className="text-[9px] font-bold uppercase">Logro</span>
              </button>
              <button onClick={() => setType(ActivityType.NUMERIC)} className={`p-4 rounded-2xl flex flex-col items-center gap-2 border-2 transition-all ${type === ActivityType.NUMERIC ? 'border-blue-500 bg-blue-50 text-blue-600 scale-[1.02]' : 'border-slate-50 bg-slate-50 text-slate-400'}`}>
                <TrendingUp size={20} strokeWidth={3} />
                <span className="text-[9px] font-bold uppercase">Cantidad</span>
              </button>
              <button onClick={() => setType(ActivityType.DERROTA)} className={`p-4 rounded-2xl flex flex-col items-center gap-2 border-2 transition-all ${type === ActivityType.DERROTA ? 'border-red-500 bg-red-500 text-white scale-[1.02] shadow-lg shadow-red-200' : 'border-slate-50 bg-slate-50 text-slate-400'}`}>
                <Skull size={20} />
                <span className="text-[9px] font-bold uppercase">Derrota</span>
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Identidad Visual</label>
            <div className="bg-slate-50 p-4 rounded-2xl space-y-6">
              <div className="grid grid-cols-5 gap-3">
                {ICONS.map(iName => {
                  const IconComp = (LucideIcons as any)[iName];
                  return (
                    <button key={iName} onClick={() => setIcon(iName)} className={`aspect-square rounded-xl flex items-center justify-center transition-all ${icon === iName ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200/50'}`}>
                      <IconComp size={18} />
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-5 gap-3">
                {COLORS.map(c => (
                  <button key={c} onClick={() => setColor(c)} className={`aspect-square rounded-xl transition-all flex items-center justify-center border-2 ${color === c ? 'border-blue-500 scale-110 shadow-md ring-2 ring-blue-100' : 'border-transparent'}`} style={{ backgroundColor: c }}>
                    {color === c && <Check size={14} className="text-white" strokeWidth={4} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Frecuencia</label>
            <div className="grid grid-cols-3 gap-2">
              {[{ id: Frequency.DAILY, label: 'Día', icon: <Clock size={16} /> }, { id: Frequency.WEEKLY, label: 'Semana', icon: <Calendar size={16} /> }, { id: Frequency.MONTHLY, label: 'Mes', icon: <Award size={16} /> }].map((f) => (
                <button key={f.id} onClick={() => setFrequency(f.id)} className={`p-3 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${frequency === f.id ? 'border-blue-500 bg-blue-50 text-blue-600 font-black' : 'border-slate-50 bg-slate-50 text-slate-400'}`}>
                  {f.icon} <span className="text-[10px] uppercase">{f.label}</span>
                </button>
              ))}
            </div>
          </div>
          {type !== ActivityType.DERROTA && (
            <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unidad</label>
                <input value={unit} onChange={e => setUnit(e.target.value)} placeholder="Ej: Km" className="w-full p-3 bg-slate-50 rounded-xl font-semibold outline-none focus:bg-white border-2 border-transparent focus:border-blue-100 text-sm" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Meta</label>
                <input type="number" value={target} onChange={e => setTarget(Number(e.target.value))} className="w-full p-3 bg-slate-50 rounded-xl font-black text-slate-700 outline-none focus:bg-white border-2 border-transparent focus:border-blue-100 text-center" />
              </div>
            </div>
          )}
          <div className="pt-4 flex gap-3">
            <button onClick={handleSave} className={`flex-1 font-black py-4 rounded-2xl shadow-xl active:scale-95 transition-all ${type === ActivityType.DERROTA ? 'bg-red-500 text-white' : 'bg-slate-900 text-white'}`}>
              {activity ? 'Actualizar Hábito' : 'Crear Hábito'}
            </button>
            {activity && <button onClick={() => onArchive && onArchive(activity.id)} className="p-4 bg-red-50 text-red-500 rounded-2xl active:scale-95 transition-transform border border-red-100"><Trash2 size={20} /></button>}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const ProfileView: React.FC<{ activities: Activity[], logs: Log[] }> = ({ activities, logs }) => {
  const [showInfo, setShowInfo] = useState(false);

  const stats = useMemo(() => {
    let totalXP = 0;
    logs.forEach(l => {
      const act = activities.find(a => a.id === l.activity_id);
      if (!act) return;
      if (act.activity_type === ActivityType.DERROTA && l.value > 0) totalXP -= 50;
      else if (l.value >= act.target_value) totalXP += 20;
      else if (l.value > 0) totalXP += 5;
    });
    totalXP = Math.max(0, totalXP);
    const level = Math.floor(totalXP / 100) + 1;
    const xpInLevel = totalXP % 100;
    return { level, xpInLevel, totalXP };
  }, [activities, logs]);

  const evo = useMemo(() => {
    if (stats.level < 5) return { stage: "Semilla de Disciplina", icon: <Target className="w-20 h-20 text-green-400" />, desc: "Tu potencial está enterrado. ¡Riega tus hábitos para germinar!", color: "text-green-500" };
    if (stats.level < 15) return { stage: "Brote Constante", icon: <Sparkles className="w-24 h-24 text-blue-400" />, desc: "Tus raíces son fuertes. El mundo empieza a notar tu cambio.", color: "text-blue-500" };
    if (stats.level < 30) return { stage: "Guerrero Habitual", icon: <Zap className="w-28 h-28 text-yellow-400" />, desc: "La disciplina es tu armadura. Las tentaciones ya no te afectan.", color: "text-yellow-600" };
    return { stage: "Estatua de la Leyenda", icon: <Trophy className="w-32 h-32 text-purple-400" />, desc: "Has trascendido lo humano. Eres el maestro de tu propio destino.", color: "text-purple-600" };
  }, [stats.level]);

  return (
    <div className="p-6 pb-28 space-y-6">
      <div className="w-full bg-white rounded-[40px] p-8 shadow-sm border border-slate-100 flex flex-col items-center relative overflow-hidden">
        <div className="absolute -top-4 -right-4 p-8 opacity-5 text-slate-900"><Skull size={120} /></div>
        <motion.div animate={{ y: [0, -8, 0], scale: [1, 1.05, 1] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="mb-6 drop-shadow-2xl">{evo.icon}</motion.div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">{evo.stage}</h2>
        <span className={`text-xs font-black uppercase tracking-[0.2em] mb-4 ${evo.color}`}>Nivel {stats.level}</span>
        <div className="w-full space-y-2 mt-4">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-300">
            <span>XP Actual</span>
            <span>{stats.xpInLevel} / 100 XP</span>
          </div>
          <div className="h-4 w-full bg-slate-50 rounded-full border border-slate-100 overflow-hidden shadow-inner">
            <motion.div initial={{ width: 0 }} animate={{ width: `${stats.xpInLevel}%` }} className={`h-full bg-gradient-to-r from-blue-600 to-cyan-400 shadow-lg`} />
          </div>
        </div>
      </div>
      <div className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm">
        <button onClick={() => setShowInfo(!showInfo)} className="w-full flex justify-between items-center text-slate-800 font-black">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest"><Info size={16} className="text-blue-500" /> Manual del Guerrero</div>
          <motion.div animate={{ rotate: showInfo ? 180 : 0 }}><ChevronDown size={20} /></motion.div>
        </button>
        <AnimatePresence>
          {showInfo && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="pt-6 space-y-5 text-xs text-slate-500 leading-relaxed font-medium">
                <div className="flex gap-4"><div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600 flex-shrink-0"><Plus size={16} strokeWidth={3} /></div><p><span className="font-black text-slate-800">Ganar Disciplina:</span> Completar una meta te da +20 XP. Los progresos parciales dan +5 XP.</p></div>
                <div className="flex gap-4"><div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600 flex-shrink-0"><Skull size={16} /></div><p><span className="font-black text-slate-800">Costo del Fracaso:</span> Las Derrotas restan -50 XP. Al día siguiente, la dificultad de tus metas aumenta un 50%.</p></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | undefined>();
  const location = useLocation();

  useEffect(() => {
    supabaseService.getUser().then(u => {
      setUser(u);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) loadData();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [fetchedActivities, fetchedLogs] = await Promise.all([
        supabaseService.getActivities(),
        supabaseService.getLogs()
      ]);
      setActivities(fetchedActivities);
      setLogs(fetchedLogs);
    } catch (e) {
      console.error("Error loading data", e);
    }
  }, []);

  useEffect(() => {
    // Load data even if no user (for UI check), though it might verify empty
    loadData();
  }, [user, loadData]);

  const handleLog = async (activityId: string, value: number) => {
    await supabaseService.upsertLog(activityId, selectedDate, value);
    loadData();
  };

  const handleSaveActivity = async (data: Partial<Activity>) => {
    if (selectedActivity) {
      await supabaseService.updateActivity(selectedActivity.id, data);
    } else {
      // Bypass auth check for testing (guest mode)
      const userId = user?.id || 'guest-user';
      await supabaseService.createActivity({
        user_id: userId,
        name: data.name || '',
        activity_type: data.activity_type || ActivityType.BINARY,
        frequency: data.frequency || Frequency.DAILY,
        unit_name: data.unit_name || 'Veces',
        target_value: data.target_value || 1,
        is_archived: false,
        color: data.color || COLORS[activities.length % COLORS.length],
        icon: data.icon || 'Target'
      });
    }
    setIsModalOpen(false);
    setSelectedActivity(undefined);
    loadData();
  };

  const handleArchive = async (id: string) => {
    await supabaseService.archiveActivity(id);
    setIsModalOpen(false);
    loadData();
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  if (!user) {
    return <Auth onAuthSuccess={() => { }} />;
  }

  return (
    <MobileLayout onAddClick={() => { setSelectedActivity(undefined); setIsModalOpen(true); }}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<DailyLogView activities={activities} logs={logs} selectedDate={selectedDate} onDateSelect={setSelectedDate} onLog={handleLog} onEditActivity={(a) => { setSelectedActivity(a); setIsModalOpen(true); }} onAddClick={() => setIsModalOpen(true)} />} />
        <Route path="/insights" element={<InsightsView activities={activities} logs={logs} />} />
        <Route path="/activities" element={
          <div className="p-6 pb-24">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-6 uppercase text-center">Biblioteca de Hábitos</h2>
            <div className="space-y-4">
              {activities.map(activity => (
                <HabitCard key={activity.id} activity={activity} stats={calculateStats(activity, logs, selectedDate)} onEdit={() => { setSelectedActivity(activity); setIsModalOpen(true); }} />
              ))}
            </div>
          </div>
        } />
        <Route path="/profile" element={<ProfileView activities={activities} logs={logs} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AnimatePresence>
        {isModalOpen && <ActivityModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} activity={selectedActivity} onSave={handleSaveActivity} onArchive={handleArchive} nextColor={COLORS[activities.length % COLORS.length]} />}
      </AnimatePresence>
    </MobileLayout>
  );
};

const InsightsView: React.FC<{ activities: Activity[]; logs: Log[] }> = ({ activities, logs }) => {
  const [timeframe, setTimeframe] = useState<'month' | 'year'>('month');
  const stats = useMemo(() => {
    return activities.filter(a => a.activity_type !== ActivityType.DERROTA).map(activity => {
      const activityLogs = logs.filter(l => l.activity_id === activity.id);
      const now = new Date();
      let target; let current;
      const filteredLogs = timeframe === 'month'
        ? activityLogs.filter(l => new Date(l.logged_at) >= new Date(now.getFullYear(), now.getMonth(), 1))
        : activityLogs.filter(l => new Date(l.logged_at) >= new Date(now.getFullYear(), 0, 1));

      current = (activity.activity_type === ActivityType.BINARY)
        ? filteredLogs.filter(l => l.value > 0).length
        : filteredLogs.reduce((sum, l) => sum + Number(l.value), 0);

      if (timeframe === 'month') {
        if (activity.frequency === Frequency.DAILY) target = activity.target_value * 30;
        else if (activity.frequency === Frequency.WEEKLY) target = activity.target_value * 4;
        else target = activity.target_value;
      } else {
        if (activity.frequency === Frequency.DAILY) target = activity.target_value * 365;
        else if (activity.frequency === Frequency.WEEKLY) target = activity.target_value * 52;
        else target = activity.target_value * 12;
      }
      return { ...activity, current, target, progress: Math.min(100, (current / (target || 1)) * 100) };
    });
  }, [activities, logs, timeframe]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6 pb-24">
      <div className="flex justify-between items-end">
        <div><h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Métricas</h2><p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Evolución de disciplina</p></div>
        <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 border border-slate-200 shadow-inner">
          <button onClick={() => setTimeframe('month')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${timeframe === 'month' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}>Mes</button>
          <button onClick={() => setTimeframe('year')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${timeframe === 'year' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}>Año</button>
        </div>
      </div>
      <div className="space-y-4">
        {stats.map(s => (
          <div key={s.id} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-[18px] flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: s.color }}>
                  {React.createElement((LucideIcons as any)[s.icon] || Target, { size: 24 })}
                </div>
                <div><h4 className="font-black text-slate-800 text-[15px] leading-none mb-1">{s.name}</h4><p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Meta {timeframe === 'month' ? 'Mensual' : 'Anual'}</p></div>
              </div>
              <div className="text-right"><span className="text-xl font-black text-slate-800">{Math.round(s.current)}</span><span className="text-xs text-slate-300 font-black"> / {s.target}</span></div>
            </div>
            <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100/50 shadow-inner"><motion.div initial={{ width: 0 }} animate={{ width: `${s.progress}%` }} className="h-full rounded-full shadow-lg" style={{ backgroundColor: s.color }} /></div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const DailyLogView: React.FC<{
  activities: Activity[];
  logs: Log[];
  selectedDate: string;
  onDateSelect: (date: string) => void;
  onLog: (activityId: string, value: number) => void;
  onEditActivity: (activity: Activity) => void;
  onAddClick: () => void;
}> = ({ activities, logs, selectedDate, onDateSelect, onLog, onEditActivity, onAddClick }) => {
  const isToday = new Date().toISOString().split('T')[0] === selectedDate;
  const [showMonthView, setShowMonthView] = useState(false);

  const penaltyActive = useMemo(() => {
    const yesterday = new Date(selectedDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    return logs.some(l => {
      const act = activities.find(a => a.id === l.activity_id);
      return act?.activity_type === ActivityType.DERROTA && l.value > 0 && l.logged_at === yesterdayStr;
    });
  }, [activities, logs, selectedDate]);

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <WeeklyNav selectedDate={selectedDate} onDateSelect={onDateSelect} activities={activities} logs={logs} onMonthClick={() => setShowMonthView(true)} />
      <motion.div key={selectedDate} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="px-6 py-6 pb-24 flex-1 flex flex-col">
        {penaltyActive && (
          <div className="mb-6 p-5 bg-red-600 text-white rounded-[28px] flex items-center gap-4 shadow-xl shadow-red-200 border-2 border-white/20 animate-pulse">
            <ShieldAlert size={28} strokeWidth={2.5} />
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] mb-0.5">Penalización Activa</p>
              <p className="text-[10px] font-bold opacity-90 leading-tight">Por tu derrota de ayer, tus metas han aumentado un 50%.</p>
            </div>
          </div>
        )}
        {activities.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-8 min-h-[60vh]">
            <div className="w-40 h-40 bg-white text-blue-600 rounded-[56px] flex items-center justify-center shadow-2xl shadow-blue-100 border-4 border-slate-50"><Sparkles size={64} /></div>
            <div className="space-y-3"><h2 className="text-3xl font-black text-slate-900 leading-tight">Empieza hoy</h2><p className="text-slate-400 text-sm font-black uppercase tracking-widest max-w-[280px]">Crea tu primer hábito para evolucionar.</p></div>
            <button onClick={onAddClick} className="bg-slate-900 text-white px-10 py-5 rounded-[24px] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-slate-400 flex items-center gap-3 active:scale-95 transition-all"><Plus size={20} strokeWidth={3} /> Crear Hábito</button>
          </div>
        ) : (
          <>
            <header className="mb-8 flex justify-between items-end">
              <div><h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{isToday ? 'Día de Batalla' : 'Registro de Honor'}</h2><p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">{isToday ? `¡Adelante, Guerrero!` : 'Viendo el pasado'}</p></div>
            </header>
            <div className="space-y-5">
              {activities.map(activity => (
                <LogEntry key={activity.id + selectedDate} activity={activity} currentLog={logs.find(l => l.activity_id === activity.id && l.logged_at === selectedDate)} onSave={(val) => onLog(activity.id, val)} onEdit={() => onEditActivity(activity)} penaltyActive={penaltyActive} periodStats={calculateStats(activity, logs, selectedDate)} />
              ))}
            </div>
          </>
        )}
      </motion.div>
      <AnimatePresence>{showMonthView && <MonthCalendarView onClose={() => setShowMonthView(false)} selectedDate={selectedDate} onDateSelect={(d) => { onDateSelect(d); setShowMonthView(false); }} activities={activities} logs={logs} />}</AnimatePresence>
    </div>
  );
};

const App: React.FC = () => { return (<HashRouter> <AppContent /> </HashRouter>); };
export default App;
