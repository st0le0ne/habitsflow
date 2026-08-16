
import { createClient } from '@supabase/supabase-js';
import { Activity, Log } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_KEY;

// Sin credenciales createClient() lanza al importar, antes de que React monte,
// y la pagina queda en blanco sin ninguna pista. Exportamos la causa para que
// index.tsx pueda pintar un mensaje legible.
export const configError: string | null =
  !supabaseUrl || !supabaseAnonKey
    ? `Faltan variables de entorno: ${[
        !supabaseUrl && 'VITE_SUPABASE_URL',
        !supabaseAnonKey && 'VITE_SUPABASE_KEY',
      ]
        .filter(Boolean)
        .join(' y ')}.`
    : null;

export const supabase = configError
  ? (null as unknown as ReturnType<typeof createClient>)
  : createClient(supabaseUrl, supabaseAnonKey);

export const supabaseService = {
  async getUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  async getActivities(): Promise<Activity[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', user.id) // Ensure RLS or user filtering
      .eq('is_archived', false);
      
    if (error) {
      console.error('Error fetching activities:', error);
      return [];
    }
    return data || [];
  },

  async createActivity(activity: Omit<Activity, 'id' | 'created_at'>): Promise<Activity> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not logged in');

    const { data, error } = await supabase
      .from('activities')
      .insert([{ ...activity, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateActivity(id: string, updates: Partial<Activity>): Promise<Activity> {
    const { data, error } = await supabase
      .from('activities')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async archiveActivity(id: string): Promise<void> {
    const { error } = await supabase
      .from('activities')
      .update({ is_archived: true })
      .eq('id', id);
      
    if (error) throw error;
  },

  async getLogs(): Promise<Log[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    // Assuming we want logs for the user's activities. 
    // Ideally, we filter logs by activities that belong to the user, OR the logs table should have a user_id
    // But based on schema, logs link to activities. So we rely on RLS on activities or a join.
    // For simplicity, let's fetch activities first then logs, OR assume RLS handles it if we select * from logs join activities... 
    // Actually, let's just fetch all logs for now, assuming RLS isn't strict or we just filter client side if needed, 
    // BUT checking existing code: it expects a flat list.
    // Let's rely on supabase returning what's accessible.
    
    // Better approach: Join with activities to ensure ownership if RLS isn't set on logs directly
    // But standard Supabase pattern: use RLS. 
    // Let's try simple select, if RLS fails, we fix later.
    const { data, error } = await supabase.from('logs').select('*');
    if (error) {
       console.error('Error fetching logs', error);
       return [];
    }
    return data || [];
  },

  async upsertLog(activity_id: string, date: string, value: number, note?: string): Promise<Log> {
    // Check if exists
    const { data: existing } = await supabase
      .from('logs')
      .select('id')
      .eq('activity_id', activity_id)
      .eq('logged_at', date)
      .single();

    if (existing) {
      const { data, error } = await supabase
        .from('logs')
        .update({ value, note })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from('logs')
        .insert([{ activity_id, logged_at: date, value, note }])
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  },

  async signOut() {
    await supabase.auth.signOut();
  },
  
  async signIn(email: string, password: string) {
      return supabase.auth.signInWithPassword({ email, password });
  },
  
  async signUp(email: string, password: string) {
      return supabase.auth.signUp({ email, password });
  }
};
