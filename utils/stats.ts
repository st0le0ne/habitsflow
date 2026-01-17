
import { Activity, Log, ActivityType, Frequency, HabitStats } from '../types';

export const calculateStats = (activity: Activity, logs: Log[], referenceDateStr: string = new Date().toISOString().split('T')[0]): HabitStats => {
  const refDate = new Date(referenceDateStr);
  const activityLogs = logs.filter(l => l.activity_id === activity.id);
  
  const getStartOfWeek = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const result = new Date(date.setDate(diff));
    result.setHours(0,0,0,0);
    return result;
  };

  const getStartOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

  let periodStart: Date;
  let periodLabel = "";

  switch (activity.frequency) {
    case Frequency.WEEKLY:
      periodStart = getStartOfWeek(refDate);
      periodLabel = "esta semana";
      break;
    case Frequency.MONTHLY:
      periodStart = getStartOfMonth(refDate);
      periodLabel = "este mes";
      break;
    case Frequency.DAILY:
    default:
      periodStart = new Date(new Date(referenceDateStr).setHours(0,0,0,0));
      periodLabel = "hoy";
      break;
  }

  // Obtenemos los logs del periodo actual hasta la fecha de referencia inclusive
  const periodLogs = activityLogs.filter(l => {
    const logDate = new Date(l.logged_at);
    const endOfRefDate = new Date(refDate);
    endOfRefDate.setHours(23, 59, 59, 999);
    return logDate >= periodStart && logDate <= endOfRefDate;
  });

  // Para hábitos binarios en periodos largos, sumamos la cantidad de días que se cumplió (valor > 0)
  // ESTO ES CLAVE para el progreso 0/3, 1/3, etc.
  const currentValue = (activity.activity_type === ActivityType.BINARY || activity.activity_type === ActivityType.DERROTA)
    ? periodLogs.filter(l => l.value > 0).length
    : periodLogs.reduce((sum, l) => sum + Number(l.value), 0);

  const isDoneInPeriod = currentValue >= activity.target_value;

  let streak = 0;
  if (activity.frequency === Frequency.DAILY) {
    let checkDate = new Date(referenceDateStr);
    const logDates = new Set(activityLogs.filter(l => {
      if (activity.activity_type === ActivityType.DERROTA) return l.value === 0;
      return l.value >= activity.target_value;
    }).map(l => l.logged_at));
    
    if (!logDates.has(referenceDateStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (logDates.has(dStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else break;
      if (streak > 365) break;
    }
  }

  return {
    streak,
    completionRate: (currentValue / (activity.target_value || 1)) * 100,
    currentValue,
    isDoneInPeriod,
    periodLabel,
    totalCompletedPeriodsYear: 0,
    penaltyActive: false
  };
};
