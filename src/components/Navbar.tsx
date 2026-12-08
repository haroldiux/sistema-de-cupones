'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CreditCard, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import type { UserRole } from '@/domain/types';

interface NavbarProps {
  user?: {
    fullName: string;
    role: UserRole;
  } | null;
  activePath?: '/' | '/mi-tarjeta' | '/admin' | '/login';
}

export function Navbar({ user, activePath = '/' }: NavbarProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#d0ae72]/20 bg-[#0b0a09]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d0ae72]/60 bg-[#141210] text-[#e7ca92] shadow-[0_0_20px_rgba(208,174,114,0.12)] transition-transform duration-300 group-hover:scale-105">
            <span className="font-serif-display text-lg italic leading-none">
              C
            </span>
          </div>
          <div>
            <span className="font-serif-display block text-xl font-medium tracking-[0.14em] text-[#f5efe6]">
              CECI
            </span>
            <span className="block text-[9px] font-medium uppercase tracking-[0.34em] text-[#d0ae72]">
              Beauty Studio
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-6">
          <Link
            href="/"
            className={`text-[11px] font-medium uppercase tracking-[0.22em] transition-colors ${
              activePath === '/'
                ? 'text-[#e7ca92] underline decoration-[#d0ae72] decoration-1 underline-offset-8'
                : 'text-[#a89e90] hover:text-[#f5efe6]'
            }`}
          >
            Tienda
          </Link>

          <Link
            href="/#tutorial"
            className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#a89e90] transition-colors hover:text-[#f5efe6] sm:inline-block"
          >
            Tutorial
          </Link>

          {user?.role === 'CLIENT' && (
            <Link
              href="/mi-tarjeta"
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors ${
                activePath === '/mi-tarjeta'
                  ? 'text-[#e7ca92] underline decoration-[#d0ae72] decoration-1 underline-offset-8'
                  : 'text-[#a89e90] hover:text-[#f5efe6]'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5 text-[#d0ae72]" />
              <span>Mi Tarjeta</span>
            </Link>
          )}

          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors ${
                activePath === '/admin'
                  ? 'text-[#e7ca92] underline decoration-[#d0ae72] decoration-1 underline-offset-8'
                  : 'text-[#a89e90] hover:text-[#f5efe6]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#d0ae72]" />
              <span>Panel Salón</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2.5 pl-1">
              <span className="hidden items-center gap-1.5 rounded-sm border border-[#d0ae72]/25 bg-[#141210] px-3 py-1.5 text-[11px] font-medium text-[#f5efe6] sm:inline-flex">
                <UserCheck className="h-3.5 w-3.5 text-[#d0ae72]" />
                {user.fullName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#d0ae72]/40 bg-transparent px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#e7ca92] transition-colors hover:bg-[#d0ae72] hover:text-[#0b0a09]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={`rounded-sm border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-all ${
                activePath === '/login'
                  ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                  : 'border-[#d0ae72]/60 bg-transparent text-[#e7ca92] hover:bg-[#d0ae72] hover:text-[#0b0a09]'
              }`}
            >
              Ingresar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
