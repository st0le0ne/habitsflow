
import React, { useState } from 'react';
import { supabaseService } from '../services/supabase';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, Loader2, AlertCircle } from 'lucide-react';

interface AuthProps {
    onAuthSuccess: () => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (isLogin) {
                const { error: signInError } = await supabaseService.signIn(email, password);
                if (signInError) throw signInError;
            } else {
                if (password !== confirmPassword) {
                    throw new Error("Las contraseñas no coinciden");
                }
                const { data, error: signUpError } = await supabaseService.signUp(email, password);
                if (signUpError) throw signUpError;

                if (data.user && !data.session) {
                    alert('Registro exitoso. ¡Por favor verifica tu email para confirmar tu cuenta!');
                    setIsLogin(true);
                    return;
                }
            }
            onAuthSuccess();
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="w-full max-w-sm bg-white rounded-[40px] p-8 shadow-xl border border-slate-100 relative overflow-hidden">
                {/* Decorative background elements */}
                <div className="absolute top-0 right-0 p-8 opacity-5 text-blue-600 transform translate-x-1/2 -translate-y-1/2">
                    <Zap size={200} />
                </div>

                <div className="relative z-10">
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-200">
                            <Zap size={32} strokeWidth={3} />
                        </div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">HabitFlow</h1>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">
                            {isLogin ? 'Bienvenido de nuevo' : 'Comienza tu viaje'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full p-4 pl-12 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all outline-none font-semibold text-slate-800"
                                    placeholder="tu@email.com"
                                    required
                                />
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Contraseña</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full p-4 pl-12 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all outline-none font-semibold text-slate-800"
                                    placeholder="••••••••"
                                    required
                                />
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            </div>
                        </div>

                        <AnimatePresence>
                            {!isLogin && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="space-y-2 overflow-hidden"
                                >
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Confirmar Contraseña</label>
                                    <div className="relative">
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full p-4 pl-12 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all outline-none font-semibold text-slate-800"
                                            placeholder="••••••••"
                                            required={!isLogin}
                                        />
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="p-3 rounded-xl bg-red-50 text-red-600 text-xs font-bold flex items-center gap-2"
                                >
                                    <AlertCircle size={16} />
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-200 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                            {loading && <Loader2 className="animate-spin" size={16} />}
                            {isLogin ? 'Entrar' : 'Crear Cuenta'}
                        </button>
                    </form>

                    <div className="mt-8 text-center space-y-4">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-300 font-black tracking-widest">O</span></div>
                        </div>

                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest border-2 transition-all flex items-center justify-center gap-2 ${isLogin
                                    ? 'border-slate-100 text-slate-400 hover:border-blue-100 hover:text-blue-500 hover:bg-blue-50'
                                    : 'border-slate-100 text-slate-400 hover:border-slate-900 hover:text-slate-900'
                                }`}
                        >
                            {isLogin ? 'Crear Cuenta Nueva' : 'Ya tengo cuenta'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Auth;
// Import needed for AnimatePresence if not globally available, but App.tsx has it. 
// We will assume imports are fine or fix if needed. Added import above.
import { AnimatePresence } from 'framer-motion';
