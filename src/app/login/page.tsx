'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Lock, Sparkles, User } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitCredentials(userVal: string, passVal: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: userVal, password: passVal }),
      });
      const data = (await res.json()) as {
        user?: { role: 'ADMIN' | 'CLIENT' };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }

      router.push(data.user.role === 'ADMIN' ? '/admin' : '/mi-tarjeta');
      router.refresh();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitCredentials(username, password);
  }

  function fillDemo(u: string, p: string) {
    setUsername(u);
    setPassword(p);
    void submitCredentials(u, p);
  }

  return (
    <div className="obsidian-atelier min-h-screen">
      <Navbar activePath="/login" />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid overflow-hidden rounded-xl border border-[#d0ae72]/25 bg-[#141210] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] lg:grid-cols-12">
          {/* Left Editorial Imagery Panel */}
          <div className="relative hidden flex-col justify-between border-r border-[#d0ae72]/20 bg-[#0b0a09] p-10 text-[#f5efe6] lg:col-span-6 lg:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-spa.webp"
              alt="Ceci Beauty Studio"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/55 to-[#0b0a09]/30" />

            <div className="relative z-10 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e7ca92]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ceci Beauty Studio</span>
            </div>

            <div className="relative z-10 space-y-3">
              <div className="h-px w-12 bg-[#d0ae72]/70" />
              <p className="font-serif-display text-3xl font-normal italic leading-snug text-[#f5efe6]">
                &ldquo;Tu bienestar merece un espacio pensado en cada detalle.&rdquo;
              </p>
              <p className="text-xs leading-relaxed text-[#a89e90]">
                Consulta el saldo disponible de tu Gift Card, muestra tu código QR en recepción y revisa tus puntos de recompensa.
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-7 sm:p-10 lg:col-span-6">
            <div className="mb-7">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-[#d0ae72]">
                Acceso Personal
              </span>
              <h1 className="font-serif-display mt-1.5 text-3xl font-normal text-[#f5efe6] sm:text-4xl">
                Ingresa a tu <em className="italic text-[#e7ca92]">cuenta</em>
              </h1>
              <p className="mt-1.5 text-xs text-[#a89e90] sm:text-sm">
                Usa el usuario y contraseña entregados por el salón o creados desde tu enlace de regalo.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-sm border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-medium text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                  Usuario
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89e90]" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Tu nombre de usuario"
                    className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] py-3 pl-10 pr-4 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89e90]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] py-3 pl-10 pr-4 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0b0a09] shadow-sm transition-colors hover:bg-[#e7ca92] disabled:opacity-60"
              >
                {loading ? 'Verificando...' : 'Ingresar'}
              </button>
            </form>

            {/* Quick Demo Access */}
            <div className="mt-8 border-t border-[#d0ae72]/20 pt-5">
              <div className="mb-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                <KeyRound className="h-3.5 w-3.5 text-[#d0ae72]" />
                <span>Accesos de prueba rápida</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => fillDemo('sofia', 'sofia123')}
                  className="rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] p-3 text-left transition-colors hover:border-[#d0ae72]"
                >
                  <span className="block text-xs font-semibold text-[#f5efe6]">
                    Clienta Demo
                  </span>
                  <span className="block font-mono text-[11px] text-[#d0ae72]">
                    sofia / sofia123
                  </span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => fillDemo('admin', 'admin123')}
                  className="rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] p-3 text-left transition-colors hover:border-[#d0ae72]"
                >
                  <span className="block text-xs font-semibold text-[#f5efe6]">
                    Recepción / Admin
                  </span>
                  <span className="block font-mono text-[11px] text-[#d0ae72]">
                    admin / admin123
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
