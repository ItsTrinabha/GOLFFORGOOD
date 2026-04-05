'use client';

import Link from 'next/link';
import { Orbitron } from 'next/font/google';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
});

type LoginFormValues = {
  email: string;
  password: string;
};

type IconProps = {
  size?: number;
  className?: string;
};

function IconFrame({
  size = 24,
  className = '',
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function LockIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V8a4 4 0 0 1 8 0v2" />
    </IconFrame>
  );
}

function MailIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </IconFrame>
  );
}

function ChevronLeftIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="m15 18-6-6 6-6" />
    </IconFrame>
  );
}

function ShieldCheckIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 3 4 6v6c0 5 3.5 7.8 8 9 4.5-1.2 8-4 8-9V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </IconFrame>
  );
}

function MenuIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </IconFrame>
  );
}

function CloseIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </IconFrame>
  );
}

function ArrowRightIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </IconFrame>
  );
}

function FingerprintIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 4a6 6 0 0 0-6 6" />
      <path d="M18 10a6 6 0 0 0-12 0" />
      <path d="M7 13a5 5 0 0 1 10 0" />
      <path d="M9 15a3 3 0 0 1 6 0" />
      <path d="M12 10v10" />
    </IconFrame>
  );
}

export default function Login() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loginError, setLoginError] = useState('');
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<LoginFormValues>();
  const router = useRouter();

  const onSubmit = async (data: LoginFormValues) => {
    setLoginError('');

    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const responseText = await res.text();
      let payload: { token?: string; user?: { role: string }; error?: string } = {};

      if (responseText) {
        try {
          payload = JSON.parse(responseText) as { token?: string; user?: { role: string }; error?: string };
        } catch {
          payload = { error: 'Unexpected login response' };
        }
      }

      if (res.ok && payload.token && payload.user) {
        localStorage.setItem('token', payload.token);
        router.push(payload.user.role === 'admin' ? '/admin' : '/dashboard');
        return;
      }

      setLoginError(payload.error ?? 'Login failed. Check your connection and try again.');
    } catch {
      setLoginError('Network error during login. On a slow connection, wait a moment and try again.');
    }
  };

  return (
    <div className={`${orbitron.className} min-h-screen bg-white text-black selection:bg-[#800000] selection:text-white flex flex-col lg:flex-row`}>
      <style jsx global>{`
        body {
          background: #fff;
          color: #000;
        }
      `}</style>

      <style jsx>{`
        .font-ethnocent {
          text-transform: uppercase;
          letter-spacing: 0.2em;
          font-weight: 900;
        }

        .maroon-accent {
          color: #800000;
        }

        .btn-maroon {
          background: #800000;
          color: white;
          transition: all 0.2s ease;
          border: 1px solid #800000;
        }

        .btn-maroon:hover {
          background: black;
          border-color: black;
        }

        input:focus {
          outline: none;
          border-color: #800000;
          box-shadow: 0 0 0 1px #800000;
        }
      `}</style>

      <div className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div className="font-ethnocent text-lg tracking-tighter">
          G<span className="maroon-accent">4G</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen((prev) => !prev)} aria-label="Toggle menu" type="button">
          {isMobileMenuOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
        </button>
      </div>

      <aside
        className={`
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 fixed lg:sticky top-0 left-0 z-40
        w-full lg:w-1/5 h-screen bg-white border-r border-gray-100
        transition-transform duration-300 ease-in-out
        flex flex-col p-8 lg:p-10
      `}
      >
        <div className="mb-12 hidden lg:block">
          <div className="font-ethnocent text-xl leading-none">
            GOLF <br />
            <span className="maroon-accent">FOR GOOD</span>
          </div>
        </div>

        <div className="flex-1">
          <h1 className="font-ethnocent text-2xl lg:text-3xl mb-6 leading-tight">
            MEMBER <span className="maroon-accent italic">ACCESS</span>
          </h1>

          <nav className="space-y-6 mt-10 uppercase font-bold text-[10px] tracking-[0.2em]">
            <Link href="/" className="flex items-center gap-3 hover:text-[#800000] transition-colors">
              <ChevronLeftIcon size={14} /> System Home
            </Link>
            <div className="h-px bg-gray-100 w-full my-4" />
            <Link href="/signup" className="block hover:text-[#800000] transition-colors">
              Create Credentials
            </Link>
            {/* <Link href="#" className="block hover:text-[#800000] transition-colors">
              Troubleshoot Link
            </Link>
            <Link href="#" className="block hover:text-[#800000] transition-colors">
              Security Protocol
            </Link> */}
          </nav>
        </div>

        <div className="mt-auto pt-8 border-t border-gray-100">
          <div className="flex items-center gap-3 text-[9px] font-bold tracking-widest text-gray-400 uppercase">
            <ShieldCheckIcon size={14} className="maroon-accent" />
            TRINABHA DIXIT
          </div>
        </div>
      </aside>

      <main className="w-full lg:w-4/5 p-6 lg:p-20 flex flex-col items-center justify-center">
        <div className="w-full max-w-md">
          <header className="mb-12 text-center lg:text-left">
            <span className="text-[10px] font-bold tracking-[0.4em] maroon-accent uppercase">Authentication Required</span>
            <h2 className="font-ethnocent text-3xl mt-4 mb-2">LOGIN</h2>
            <p className="text-[11px] text-gray-400 tracking-widest uppercase font-light">Enter credentials to proceed</p>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Email</label>
              <div className="relative">
                <MailIcon size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="agent@circuit.net"
                  className="w-full border border-gray-200 p-5 pl-14 text-xs font-bold placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Password</label>
                {/* <Link href="#" className="text-[9px] font-bold tracking-tighter maroon-accent uppercase">
                  Reset Key?
                </Link> */}
              </div>
              <div className="relative">
                <LockIcon size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  {...register('password')}
                  type="password"
                  placeholder="........"
                  className="w-full border border-gray-200 p-5 pl-14 text-xs font-bold placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-maroon w-full py-6 flex items-center justify-center gap-4 font-bold uppercase text-xs tracking-[0.5em] disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <FingerprintIcon className="animate-pulse" size={18} />
                  VERIFYING...
                </>
              ) : (
                <>
                  LOGIN <ArrowRightIcon size={18} />
                </>
              )}
            </button>

            {loginError && (
              <p className="text-[10px] font-bold tracking-widest uppercase text-[#800000]">
                {loginError}
              </p>
            )}
          </form>

          <div className="mt-12 text-center border-t border-gray-100 pt-8">
            <p className="text-[10px] text-gray-400 tracking-widest uppercase">
              New to G4G?
              <Link href="/signup" className="text-black font-bold border-b border-black ml-2 hover:text-[#800000] hover:border-[#800000] transition-colors">
                REGISTER NOW
              </Link>
            </p>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-4 opacity-20">
            <div className="flex flex-col gap-2 border-l border-black pl-4">
              <span className="text-[8px] font-bold tracking-widest uppercase">Encryption</span>
              <span className="text-[10px] font-bold">ACTIVE</span>
            </div>
            <div className="flex flex-col gap-2 border-l border-black pl-4">
              <span className="text-[8px] font-bold tracking-widest uppercase">G4G</span>
              <span className="text-[10px] font-bold">V1</span>
            </div>
          </div>
        </div>

        <footer className="mt-24 pt-10 w-full flex flex-col md:flex-row justify-between items-center gap-6 opacity-30 border-t border-gray-50">
          <div className="font-ethnocent text-[10px]">GOLF FOR GOOD / 2026</div>
          <div className="flex gap-6 text-[9px] tracking-widest uppercase font-bold">
            <Link href="#" className="hover:text-black transition-colors">
              HOME
            </Link>
            <Link href="#" className="hover:text-black transition-colors">
              Privacy
            </Link>
            {/* <Link href="#" className="hover:text-black transition-colors">
              System Status
            </Link> */}
          </div>
        </footer>
      </main>
    </div>
  );
}
