import React, { useState } from 'react';
import { Anchor, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (username: string, password: string) => boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Preencha todos os campos.');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      const ok = onLogin(username.trim(), password);
      setLoading(false);
      if (!ok) setError('Usuário ou senha inválidos.');
    }, 400);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden font-['Montserrat']"
      style={{ background: '#00204E' }}
    >
      {/* Geometric background decoration */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
        {/* Large faint anchor watermark */}
        <div className="absolute -bottom-24 -right-24 opacity-[0.04]">
          <Anchor size={480} color="#FACC15" strokeWidth={0.8} />
        </div>
        {/* Top-left diagonal stripe accent */}
        <div
          className="absolute top-0 left-0 w-1 h-full opacity-10"
          style={{ background: 'linear-gradient(to bottom, #FACC15, transparent)' }}
        />
        {/* Horizontal rule lines */}
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03]"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, #FACC15 0px, #FACC15 1px, transparent 1px, transparent 40px)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-sm mx-4">
        {/* Header badge */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5 shadow-2xl"
            style={{ background: '#FACC15' }}
          >
            <Anchor size={40} color="#00204E" strokeWidth={2.2} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-widest uppercase">SGE-MB</h1>
          <p
            className="text-xs font-bold tracking-[0.35em] uppercase mt-1"
            style={{ color: '#FACC15' }}
          >
            Marinha do Brasil
          </p>
          <div className="mt-4 h-px w-16 opacity-30" style={{ background: '#FACC15' }} />
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8 shadow-2xl border"
          style={{
            background: 'rgba(255,255,255,0.04)',
            borderColor: 'rgba(250,204,21,0.15)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-6 text-center">
            Acesso ao Sistema
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Username */}
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <User size={16} color="#94a3b8" />
              </div>
              <input
                type="text"
                value={username}
                onChange={e => { setUsername(e.target.value); setError(''); }}
                placeholder="Usuário"
                autoComplete="username"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-medium text-white placeholder-slate-500 outline-none transition-all focus:ring-2"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = 'rgba(250,204,21,0.5)')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
              />
            </div>

            {/* Password */}
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Lock size={16} color="#94a3b8" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="Senha"
                autoComplete="current-password"
                className="w-full pl-11 pr-12 py-3.5 rounded-xl text-sm font-medium text-white placeholder-slate-500 outline-none transition-all"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = 'rgba(250,204,21,0.5)')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute inset-y-0 right-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 text-red-400 text-xs font-semibold animate-in fade-in duration-200">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-sm uppercase tracking-widest transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2 mt-2"
              style={{ background: '#FACC15', color: '#00204E' }}
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3V4a10 10 0 00-10 10h4z" />
                  </svg>
                  Verificando...
                </>
              ) : (
                'Acessar Sistema'
              )}
            </button>
          </form>
        </div>

        {/* Footer hint */}
        <p className="text-center text-[11px] text-slate-600 mt-6 font-medium tracking-wide">
          Credencial padrão: senha{' '}
          <span className="text-slate-500 font-bold">naval@2024</span>
        </p>
      </div>
    </div>
  );
};
