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

type PaymentFormValues = {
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

function CreditCardIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 10h19" />
      <path d="M7 15h3" />
    </IconFrame>
  );
}

function RefreshIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 4v6h-6" />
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

function PercentIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="m6 18 12-12" />
      <circle cx="8" cy="8" r="2" />
      <circle cx="16" cy="16" r="2" />
    </IconFrame>
  );
}

function ZapIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z" />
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

export default function Payment() {
  const [charities, setCharities] = useState<CharityRecord[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<PaymentFormValues>({
    defaultValues: {
      plan: 'monthly',
      contributionPercent: 10,
    },
  });

  useEffect(() => {
    void apiFetch('/api/charities')
      .then((res) => res.json())
      .then((data: CharityRecord[]) => setCharities(data));
  }, []);

  const onSubmit = async (data: PaymentFormValues) => {
    const token = localStorage.getItem('token');
    const res = await apiFetch('/api/auth/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });

    const responseText = await res.text();
    let payload: { sessionUrl?: string; error?: string } = {};

    if (responseText) {
      try {
        payload = JSON.parse(responseText) as { sessionUrl?: string; error?: string };
      } catch {
        payload = { error: 'Unexpected payment response' };
      }
    }

    if (res.ok && payload.sessionUrl) {
      window.location.assign(payload.sessionUrl);
      return;
    }

    alert(payload.error ?? 'Error creating payment session');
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

        .custom-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23800000'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 1rem center;
          background-size: 1.25rem;
        }

        input:focus,
        select:focus {
          outline: none;
          border-color: #800000;
          box-shadow: 0 0 0 1px #800000;
        }
      `}</style>

      <div className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div className="font-ethnocent text-lg tracking-tighter">
          GOLF <span className="maroon-accent"></span>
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
            SYSTEM <span className="maroon-accent italic">RENEWAL</span>
          </h1>

          <nav className="space-y-6 mt-10 uppercase font-bold text-[10px] tracking-[0.2em]">
            <Link href="/dashboard" className="flex items-center gap-3 hover:text-[#800000] transition-colors">
              <ChevronLeftIcon size={14} /> Back to Dashboard
            </Link>
            <div className="h-px bg-gray-100 w-full my-4" />
            {/* <Link href="/charities" className="block hover:text-[#800000] transition-colors">
              Charity Directory
            </Link>
            <Link href="#" className="block hover:text-[#800000] transition-colors">
              Billing History
            </Link> */}
            <Link href="#" className="block hover:text-[#800000] transition-colors">
              Support Portal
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

      <main className="w-full lg:w-4/5 p-6 lg:p-20 flex flex-col items-center">
        <div className="w-full max-w-2xl">
          <header className="mb-12">
            <h2 className="font-ethnocent text-2xl mb-4">SUBSCRIPTION WINDOW</h2>
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-100" />
              <span className="bg-[#800000] text-white text-[9px] font-bold tracking-[0.3em] px-3 py-1 uppercase">G4G Environment</span>
            </div>
          </header>

          <div className="mb-10 p-8 border border-black/5 bg-gray-50/50">
            <div className="flex items-start gap-4">
              <LockIcon size={18} className="maroon-accent mt-1" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-2">IMPORTANT Note</p>
                <p className="text-[11px] text-gray-500 leading-relaxed font-light">
                  You are currently in <span className="text-black font-bold">Stripe Test Mode</span>. Live transactions are disabled.
                  Use standard test cards to verify the renewal flow.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
            <div className="space-y-3">
              <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Membership Tier</label>
              <select {...register('plan')} className="custom-select w-full bg-white border border-gray-200 p-5 text-xs font-bold appearance-none" required>
                <option value="monthly">MONTHLY DEPLOYMENT - $9.99 / MO</option>
                <option value="yearly">ANNUAL DEPLOYMENT - $99.00 / YR</option>
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Beneficiary Allocation</label>
              <select {...register('charityId')} className="custom-select w-full bg-white border border-gray-200 p-5 text-xs font-bold appearance-none" required>
                <option value="">SELECT CHARITY PARTNER</option>
                {charities.map((charity) => (
                  <option key={charity._id} value={charity._id}>
                    {charity.name.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Contribution Factor</label>
                <span className="maroon-accent font-bold text-[10px] tracking-tighter">MINIMUM 10%</span>
              </div>
              <div className="relative">
                <PercentIcon size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  {...register('contributionPercent', { valueAsNumber: true })}
                  type="number"
                  min="10"
                  max="100"
                  className="w-full border border-gray-200 p-5 pl-14 text-xs font-bold"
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
                  <RefreshIcon className="animate-spin" size={18} />
                  SYNCING...
                </>
              ) : (
                <>
                  PROCEED TO STRIPE <CreditCardIcon size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-16 pt-8 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-center gap-4">
              <ZapIcon size={24} className="maroon-accent" />
              <div className="text-[9px] text-gray-400 uppercase tracking-widest leading-relaxed">
                <span className="text-black font-bold">Eligibility:</span> Renewal extends <br />
                circuit entry by 30 days.
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ShieldCheckIcon size={24} className="text-gray-200" />
              <div className="text-[9px] text-gray-400 uppercase tracking-widest leading-relaxed">
                <span className="text-black font-bold">Encryption:</span><br />
                End-to-End Operational.
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-24 pt-10 w-full flex flex-col md:flex-row justify-between items-center gap-6 opacity-30 border-t border-gray-50">
          <div className="font-ethnocent text-[10px]">GOLF FOR GOOD / 2026</div>
          <div className="text-[9px] tracking-[0.3em] uppercase">V1</div>
        </footer>
      </main>
    </div>
  );
}
