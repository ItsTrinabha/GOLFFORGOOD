'use client';

import Link from 'next/link';
import { Orbitron } from 'next/font/google';
import { useEffect, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import type { CharityRecord, SubscriptionPlan } from '@/lib/types';
import { apiFetch } from '@/lib/api';

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
});

type SignupFormValues = {
  email: string;
  password: string;
  plan: SubscriptionPlan;
  charityId: string;
  contributionPercent: number;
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

function MailIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </IconFrame>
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

function PercentIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="m6 18 12-12" />
      <circle cx="8" cy="8" r="2" />
      <circle cx="16" cy="16" r="2" />
    </IconFrame>
  );
}

function CreditCardIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 10h19" />
      <path d="M7 15h3" />
    </IconFrame>
  );
}

type InputGroupProps = {
  label: string;
  icon: ReactNode;
  type: 'email' | 'password';
  placeholder: string;
  registration: ReturnType<typeof useForm<SignupFormValues>>['register'];
  field: 'email' | 'password';
};

function InputGroup({ label, icon, type, placeholder, registration, field }: InputGroupProps) {
  return (
    <div className="space-y-3">
      <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">{label}</label>
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">{icon}</div>
        <input
          {...registration(field)}
          type={type}
          placeholder={placeholder}
          className="w-full border border-gray-200 p-4 pl-12 text-xs font-bold placeholder:text-gray-300"
          required
        />
      </div>
    </div>
  );
}

export default function Signup() {
  const [charities, setCharities] = useState<CharityRecord[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SignupFormValues>({
    defaultValues: {
      plan: 'monthly',
      contributionPercent: 10,
    },
  });

  useEffect(() => {
    void apiFetch('/api/charities')
      .then(async (res) => {
        const responseText = await res.text();

        if (!res.ok || !responseText) {
          return [];
        }

        try {
          return JSON.parse(responseText) as CharityRecord[];
        } catch {
          return [];
        }
      })
      .then((data: CharityRecord[]) => setCharities(data))
      .catch(() => setCharities([]));
  }, []);

  const onSubmit = async (data: SignupFormValues) => {
    const res = await apiFetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const responseText = await res.text();
    let payload: { sessionUrl?: string; error?: string } = {};

    if (responseText) {
      try {
        payload = JSON.parse(responseText) as { sessionUrl?: string; error?: string };
      } catch {
        payload = { error: 'Unexpected signup response' };
      }
    }

    if (res.ok && payload.sessionUrl) {
      window.location.assign(payload.sessionUrl);
      return;
    }

    alert(payload.error ?? 'Error signing up');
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
          color: #fff;
          transition: all 0.2s ease;
          border: 1px solid #800000;
        }

        .btn-maroon:hover {
          background: #000;
          border-color: #000;
        }

        input:focus,
        select:focus {
          outline: none;
          border-color: #800000;
          box-shadow: 0 0 0 1px #800000;
        }
      `}</style>

      <div className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <Link href="/" className="font-ethnocent text-lg tracking-tighter">
          GOLF<span className="maroon-accent">4GOOD</span>
        </Link>
        <button
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="text-black"
          type="button"
        >
          {isMobileMenuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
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
        <Link href="/" className="mb-12 hidden lg:block">
          <div className="font-ethnocent text-xl leading-none">
            GOLF <br />
            <span className="maroon-accent">FOR GOOD</span>
          </div>
        </Link>

        <div className="flex-1">
          <h1 className="font-ethnocent text-2xl lg:text-3xl mb-6 leading-tight">
            JOIN THE <span className="maroon-accent italic">CIRCUIT</span>
          </h1>

          <nav className="space-y-6 mt-10">
            <Link
              href="/"
              className="w-full py-4 border border-black text-black font-bold uppercase text-[10px] tracking-[0.3em] hover:bg-black hover:text-white transition-all inline-block text-center"
            >
              Return Home
            </Link>
            <Link
              href="/login"
              className="w-full py-4 border border-black text-black font-bold uppercase text-[10px] tracking-[0.3em] hover:bg-black hover:text-white transition-all inline-block text-center"
            >
              Login Access
            </Link>
          </nav>
        </div>

        <div className="mt-auto pt-8 border-t border-gray-100">
          <div className="flex items-center gap-3 text-[9px] font-bold tracking-widest text-gray-400 uppercase">
            <ShieldCheckIcon size={14} className="maroon-accent" />
            TRINABHA DIXIT
          </div>
        </div>
      </aside>

      <main className="w-full lg:w-4/5 p-6 lg:p-16">
        <div className="max-w-3xl">
          <div className="flex items-center justify-between mb-12 border-b border-gray-100 pb-6 gap-4">
            <div>
              <h2 className="font-ethnocent text-2xl">CREATE ACCOUNT</h2>
              <p className="text-[10px] tracking-widest text-gray-400 uppercase mt-2">CREATE CREDENTIALS TO PROCEED</p>
            </div>
            <span className="bg-[#800000] text-white text-[9px] font-bold tracking-[0.2em] px-3 py-1 uppercase">Test Mode</span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputGroup
                label="Email"
                icon={<MailIcon size={16} />}
                type="email"
                placeholder="johndoe@gmail.com"
                registration={register}
                field="email"
              />
              <InputGroup
                label="Password"
                icon={<LockIcon size={16} />}
                type="password"
                placeholder="........"
                registration={register}
                field="password"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Subscription TYPE</label>
                <select {...register('plan')} className="w-full bg-white border border-gray-200 p-4 text-xs font-bold appearance-none" required>
                  <option value="monthly">MONTHLY DEPLOYMENT - $9.99</option>
                  <option value="yearly">ANNUAL DEPLOYMENT - $99.00</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">CHARITY</label>
                <select {...register('charityId')} className="w-full bg-white border border-gray-200 p-4 text-xs font-bold appearance-none" required>
                  <option value="">SELECT CHARITY PARTNER</option>
                  {charities.map((charity) => (
                    <option key={charity._id} value={charity._id}>
                      {charity.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Contribution Factor</label>
                <span className="maroon-accent font-bold text-xs">MIN 10%</span>
              </div>
              <div className="relative">
                <PercentIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  {...register('contributionPercent', { valueAsNumber: true })}
                  type="number"
                  min="10"
                  max="100"
                  className="w-full border border-gray-200 p-4 pl-12 text-xs font-bold"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-maroon w-full py-6 flex items-center justify-center gap-3 font-bold uppercase text-xs tracking-[0.4em] disabled:opacity-50"
            >
              {isSubmitting ? 'PROCESSING...' : (
                <>
                  REGISTER
                  <CreditCardIcon size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-12 text-[10px] text-gray-400 tracking-widest uppercase">
            Existing credentials?
            <Link href="/login" className="text-black font-bold border-b border-black ml-2">
              Login Here
            </Link>
          </p>

          <footer className="pt-20 pb-10 flex flex-col md:flex-row justify-between items-center gap-10 opacity-40">
            <div className="font-ethnocent text-xs">GOLF FOR GOOD / 2026</div>
            <div className="flex gap-8 text-[9px] font-bold tracking-widest uppercase">
              <Link href="#">Security</Link>
              <Link href="#">API</Link>
              <Link href="#">Privacy</Link>
            </div>
            <div className="text-[9px] tracking-widest uppercase">v1</div>
          </footer>
        </div>
      </main>
    </div>
  );
}
