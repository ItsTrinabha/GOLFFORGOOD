'use client';
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { Orbitron } from 'next/font/google';
import { useEffect, useState, type ReactNode } from 'react';
import { apiFetch } from '@/lib/api';

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
});

type FeaturedCharity = {
  _id: string;
  name: string;
  description: string;
  image: string;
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

function TrophyIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M8 4h8v3a4 4 0 0 1-8 0V4Z" />
      <path d="M12 11v4" />
      <path d="M9 20h6" />
      <path d="M6 4H4a3 3 0 0 0 3 3" />
      <path d="M18 4h2a3 3 0 0 1-3 3" />
    </IconFrame>
  );
}

function TargetIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" />
    </IconFrame>
  );
}

function HeartIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.4-7 10-7 10Z" />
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

function ShieldCheckIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 3 4 6v6c0 5 3.5 7.8 8 9 4.5-1.2 8-4 8-9V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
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

export default function Home() {
  const [featuredCharities, setFeaturedCharities] = useState<FeaturedCharity[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fallbackCharities: FeaturedCharity[] = [
      {
        _id: '1',
        name: 'Green Fairways Org',
        description: 'Providing sustainable water solutions through community golf events.',
        image: 'https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?auto=format&fit=crop&q=80&w=400',
      },
      {
        _id: '2',
        name: 'Junior Links',
        description: 'Empowering underprivileged youth through professional golf coaching.',
        image: 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&q=80&w=400',
      },
      {
        _id: '3',
        name: 'Eco Drive',
        description: 'Reforestation initiatives funded by every hole-in-one tracked.',
        image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400',
      },
    ];

    void apiFetch('/api/charities?featured=true')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load charities');
        }

        return res.json() as Promise<Array<{ _id: string; name: string; description: string; image?: string }>>;
      })
      .then((charities) => {
        const nextCharities = charities
          .slice(0, 3)
          .map((charity, index) => ({
            _id: charity._id,
            name: charity.name,
            description: charity.description,
            image: charity.image || fallbackCharities[index % fallbackCharities.length].image,
          }));

        if (nextCharities.length > 0) {
          setFeaturedCharities(nextCharities);
          return;
        }

        setFeaturedCharities(fallbackCharities);
      })
      .catch(() => setFeaturedCharities(fallbackCharities));
  }, []);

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

        .bg-maroon {
          background-color: #800000;
        }

        .sidebar-fixed {
          scrollbar-width: none;
        }

        .sidebar-fixed::-webkit-scrollbar {
          display: none;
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
      `}</style>

      <div className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div className="font-ethnocent text-lg tracking-tighter">
          GOLF<span className="maroon-accent">4GOOD</span>
        </div>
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
        lg:translate-x-0 fixed lg:sticky top-[60px] lg:top-0 left-0 z-40
        w-full lg:w-1/5 h-[calc(100vh-60px)] lg:h-screen bg-white border-r border-gray-100
        transition-transform duration-300 ease-in-out
        flex flex-col p-8 lg:p-10 sidebar-fixed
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
            EVERY SWING <span className="maroon-accent italic">MATTERS</span>
          </h1>

          <nav className="space-y-6 mt-10">
            <Link href="/signup" className="btn-maroon w-full py-4 font-bold uppercase text-[10px] tracking-[0.3em] inline-block text-center">
              REGISTER NOW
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

      <main className="w-full lg:w-4/5 p-6 lg:p-16 space-y-24">
        <section className="max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px w-12 bg-maroon" />
            <span className="text-[10px] font-bold tracking-[0.4em] maroon-accent uppercase">“Golf is deceptively simple and endlessly complicated.” — A.Palmer</span>
          </div>
          <p className="text-xl lg:text-3xl text-gray-600 leading-relaxed font-light">
            We bridge the gap between <span className="text-black font-medium">athletic performance</span> and{' '}
            <span className="text-black font-medium">global philanthropy</span>. Track your scores. Compete in draws. Fund change.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-black">
          <div className="p-10 border-b md:border-b-0 md:border-r border-black bg-amber-300 hover:bg-amber-400 transition-colors group">
            <TargetIcon size={24} className="mb-6 maroon-accent group-hover:scale-110 transition-transform" />
            <h3 className="font-ethnocent text-sm mb-4">Precision Tracking</h3>
            <p className="text-xs text-black leading-loose">
              Automated Stableford calculations and historical performance analytics for every round.
            </p>
          </div>
          <div className="p-10 border-b md:border-b-0 md:border-r border-black bg-cyan-400 hover:bg-cyan-500 transition-colors group">
            <TrophyIcon size={24} className="mb-6 maroon-accent group-hover:scale-110 transition-transform" />
            <h3 className="font-ethnocent text-sm mb-4">Global Jackpots</h3>
            <p className="text-xs text-black leading-loose">
              Tiered prize pools that scale with community participation. High-stakes monthly draws.
            </p>
          </div>
          <div className="p-10 border-b md:border-b-0 md:border-r border-black bg-red-400 hover:bg-red-500 transition-colors group">
            <HeartIcon size={24} className="mb-6 maroon-accent group-hover:scale-110 transition-transform" />
            <h3 className="font-ethnocent text-sm mb-4">Impact Engine</h3>
            <p className="text-xs text-black leading-loose">
              10% minimum donation from all subscriptions routed to verified charity networks.
            </p>
          </div>
        </section>

        <section>
          <div className="flex justify-between items-end mb-12 border-b border-gray-100 pb-6">
            <h2 className="font-ethnocent text-xl">Charity Network</h2>
            <Link href="/charities" className="text-[10px] font-bold tracking-widest maroon-accent flex items-center gap-2 uppercase">
              View All Partners <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {featuredCharities.map((charity) => (
              <Link key={charity._id} href="/charities" className="group cursor-pointer block">
                <div className="aspect-[4/3] overflow-hidden mb-6 bg-gray-100">
                  <img src={charity.image} alt={charity.name} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                </div>
                <h3 className="font-ethnocent text-xs mb-2 group-hover:text-[#800000] transition-colors">{charity.name}</h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-4">Focus: Community Impact</p>
                <div className="h-1 w-0 group-hover:w-full bg-maroon transition-all duration-300" />
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-black text-white p-10 lg:p-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-ethnocent text-2xl mb-8 leading-tight">
                THE <span className="maroon-accent">PROTOCOL</span>
              </h2>
              <p className="text-gray-400 text-sm mb-10 leading-loose">
                A seamless integration of sport and social responsibility. Your subscription acts as your entry ticket to a better world.
              </p>
              <div className="space-y-8">
                <div className="flex gap-6">
                  <span className="font-ethnocent maroon-accent text-xl">01</span>
                  <div>
                    <h4 className="font-bold text-[10px] tracking-widest uppercase mb-2">Purchase Subscription</h4>
                    <p className="text-xs text-gray-500">Select your membership tier and frequency.</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <span className="font-ethnocent maroon-accent text-xl">02</span>
                  <div>
                    <h4 className="font-bold text-[10px] tracking-widest uppercase mb-2">Record Stats</h4>
                    <p className="text-xs text-gray-500">Sync your scores after every performance.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative border border-white/10 p-12 flex flex-col items-center text-center">
              <ZapIcon size={48} className="maroon-accent mb-6" />
              <h3 className="font-ethnocent text-lg mb-4">Immediate Activation</h3>
              <p className="text-xs text-gray-400 mb-8">Ready to make your rounds count? Start today with our Golf4Good environment.</p>
              <Link
                href="/signup"
                className="w-full py-4 bg-white text-black font-bold uppercase text-[10px] tracking-[0.3em] hover:bg-[#800000] hover:text-white transition-all inline-block"
              >
                Register Now
              </Link>
            </div>
          </div>
        </section>

        <footer className="pt-20 pb-10 flex flex-col md:flex-row justify-between items-center gap-10 opacity-40">
          <div className="font-ethnocent text-xs">GOLF FOR GOOD / 2026</div>
          <div className="flex gap-8 text-[9px] font-bold tracking-widest uppercase">
            <Link href="#">Security</Link>
            <Link href="#">API</Link>
            <Link href="#">Privacy</Link>
          </div>
          <div className="text-[9px] tracking-widest uppercase">v1</div>
        </footer>
      </main>
    </div>
  );
}
