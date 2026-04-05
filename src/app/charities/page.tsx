'use client';
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { Orbitron } from 'next/font/google';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CharityRecord } from '@/lib/types';
import { apiFetch } from '@/lib/api';

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
});

type IconProps = {
  size?: number;
  className?: string;
};

function IconFrame({ size = 24, className = '', children }: IconProps & { children: ReactNode }) {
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

function SearchIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </IconFrame>
  );
}

function FilterIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M10 18h4" />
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

function ChevronLeftIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="m15 18-6-6 6-6" />
    </IconFrame>
  );
}

function GlobeIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18" />
      <path d="M12 3a14 14 0 0 0 0 18" />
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

function ActivityIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M3 12h4l2-5 4 10 2-5h6" />
    </IconFrame>
  );
}

function ExternalLinkIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M14 3h7v7" />
      <path d="M10 14 21 3" />
      <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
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

export default function Charities() {
  const [charities, setCharities] = useState<CharityRecord[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedCharity, setSelectedCharity] = useState<CharityRecord | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    void apiFetch('/api/charities')
      .then((res) => res.json())
      .then((data: CharityRecord[]) => setCharities(data));
  }, []);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(charities.map((charity) => charity.category).filter(Boolean) as string[]))],
    [charities]
  );

  const filteredCharities = charities.filter((charity) => {
    const query = search.toLowerCase();
    const matchesSearch =
      charity.name.toLowerCase().includes(query) ||
      charity.description.toLowerCase().includes(query) ||
      charity.location?.toLowerCase().includes(query) ||
      charity.tags?.some((tag) => tag.toLowerCase().includes(query));

    const matchesCategory = category === 'all' || charity.category === category;
    return matchesSearch && matchesCategory;
  });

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

        .custom-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23800000'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 1rem center;
          background-size: 1rem;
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
        <Link href="/" className="mb-12 hidden lg:block">
          <div className="font-ethnocent text-xl leading-none">
            GOLF <br />
            <span className="maroon-accent">FOR GOOD</span>
          </div>
        </Link>

        <div className="flex-1">
          <header className="mb-10">
            <span className="text-[9px] font-bold tracking-[0.3em] text-gray-400 uppercase">Directory Protocol</span>
            <h2 className="font-ethnocent text-lg mt-1">CHARITY NETWORK</h2>
          </header>

          <nav className="space-y-6 uppercase font-bold text-[10px] tracking-[0.2em]">
            {selectedCharity ? (
              <button
                onClick={() => setSelectedCharity(null)}
                className="flex items-center gap-3 maroon-accent"
                type="button"
              >
                <ChevronLeftIcon size={14} /> Back to Directory
              </button>
            ) : (
              <Link href="/" className="flex items-center gap-3 hover:text-[#800000] transition-colors text-gray-400">
                <ChevronLeftIcon size={14} /> Back to Home
              </Link>
            )}
            <div className="h-px bg-gray-100 w-full my-4" />
            <Link href="/login" className="block hover:text-[#800000] transition-colors text-gray-400">
              Login Access
            </Link>
            <Link
              href="/signup"
              className="block hover:text-[#800000] transition-colors text-gray-400 underline decoration-[#800000] decoration-2 underline-offset-8"
            >
              Join the Circuit
            </Link>
          </nav>
        </div>

        <div className="mt-auto pt-8 border-t border-gray-100">
          <div className="flex items-center gap-3 text-[9px] font-bold tracking-widest text-gray-400 uppercase">
            <ShieldCheckIcon size={14} className="maroon-accent" />
            V4.0.2 VERIFIED
          </div>
        </div>
      </aside>

      <main className="w-full lg:w-4/5 p-6 lg:p-16 space-y-12">
        {!selectedCharity ? (
          <div className="space-y-12">
            <section className="max-w-4xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-px w-12 bg-[#800000]" />
                <span className="text-[10px] font-bold tracking-[0.4em] maroon-accent uppercase">System Database: 0.12ms</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 relative">
                  <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input
                    type="text"
                    placeholder="SEARCH CHARITIES, LOCATIONS, OR TAGS..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full bg-white border border-gray-200 p-5 pl-12 text-[10px] font-bold tracking-widest uppercase placeholder:text-gray-200"
                  />
                </div>
                <div className="relative">
                  <FilterIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 maroon-accent" />
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="custom-select w-full bg-white border border-gray-200 p-5 pl-12 text-[10px] font-bold tracking-widest uppercase appearance-none"
                  >
                    {categories.map((value) => (
                      <option key={value} value={value}>
                        {value === 'all' ? 'ALL CATEGORIES' : value.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredCharities.map((charity) => (
                <button
                  key={charity._id}
                  className="group text-left border border-gray-100 p-6 hover:border-[#800000] transition-all duration-300"
                  onClick={() => setSelectedCharity(charity)}
                  type="button"
                >
                  <div className="aspect-video overflow-hidden mb-6 bg-gray-50">
                    {charity.image && (
                      <img
                        src={charity.image}
                        alt={charity.name}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-100 group-hover:scale-110"
                      />
                    )}
                  </div>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-ethnocent text-xs group-hover:text-[#800000] transition-colors">{charity.name}</h3>
                    <ActivityIcon size={14} className="text-gray-100 group-hover:text-[#800000] transition-colors" />
                  </div>
                  <p className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-4">
                    {(charity.category ?? 'GENERAL').toUpperCase()} - {(charity.location ?? 'GLOBAL').toUpperCase()}
                  </p>
                  <p className="text-[10px] text-gray-500 leading-loose mb-6 line-clamp-3 font-light">{charity.description}</p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                    <span className="text-[9px] font-bold tracking-widest maroon-accent uppercase">
                      Pool: ${charity.totalDonations.toLocaleString()}
                    </span>
                    <ArrowRightIcon size={14} className="text-gray-300 group-hover:text-black group-hover:translate-x-1 transition-all" />
                  </div>
                </button>
              ))}
            </section>
          </div>
        ) : (
          <div className="max-w-5xl">
            <header className="mb-12">
              <div className="flex items-center gap-3 maroon-accent mb-4">
                <GlobeIcon size={18} />
                <span className="text-[10px] font-bold tracking-[0.4em] uppercase">Verified Partner Profile</span>
              </div>
              <h2 className="font-ethnocent text-4xl lg:text-5xl mb-6">{selectedCharity.name}</h2>
              <div className="flex flex-wrap gap-3">
                {(selectedCharity.tags ?? []).map((tag) => (
                  <span key={tag} className="border border-black px-4 py-1 text-[9px] font-bold tracking-widest uppercase">
                    {tag}
                  </span>
                ))}
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
              <div className="lg:col-span-2 space-y-12">
                <div className="aspect-video overflow-hidden border border-gray-100">
                  {selectedCharity.image && <img src={selectedCharity.image} alt={selectedCharity.name} className="w-full h-full object-cover" />}
                </div>

                <section className="space-y-6">
                  <h3 className="font-ethnocent text-lg border-b border-gray-100 pb-4">Mission Brief</h3>
                  <p className="text-sm text-gray-600 leading-loose font-light">{selectedCharity.description}</p>
                </section>

                <section className="space-y-8">
                  <h3 className="font-ethnocent text-lg border-b border-gray-100 pb-4">Operational Timeline</h3>
                  <div className="space-y-6">
                    {(selectedCharity.events ?? []).map((event, index) => (
                      <div key={event._id ?? index} className="flex gap-8 group">
                        <div className="flex flex-col items-center">
                          <div className="w-2 h-2 rounded-full bg-[#800000] group-hover:scale-150 transition-transform" />
                          <div className="w-px flex-1 bg-gray-100 my-2" />
                        </div>
                        <div className="pb-8">
                          <h4 className="font-bold text-xs tracking-widest uppercase mb-1">{event.title}</h4>
                          <p className="text-[10px] maroon-accent font-bold mb-3">{new Date(event.date).toDateString().toUpperCase()}</p>
                          <p className="text-xs text-gray-500 leading-relaxed font-light">{event.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <aside className="space-y-12">
                <div className="p-8 bg-black text-white space-y-8">
                  <header>
                    <p className="text-[9px] font-bold tracking-[0.4em] maroon-accent uppercase mb-2">Fund Registry</p>
                    <h3 className="font-ethnocent text-xl">${selectedCharity.totalDonations.toLocaleString()}</h3>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Total Impact Generated</p>
                  </header>

                  <div className="space-y-4">
                    <p className="text-[10px] text-gray-400 leading-relaxed font-light uppercase tracking-tighter">
                      Support this operation through your 10% subscription allocation or direct contribution protocol.
                    </p>
                    <Link
                      href="/signup"
                      className="w-full bg-white text-black py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#800000] hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      Initialize Support <HeartIcon size={14} />
                    </Link>
                    <button
                      className="w-full border border-white/20 text-white py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:border-[#800000] transition-all flex items-center justify-center gap-2"
                      type="button"
                    >
                      External Link <ExternalLinkIcon size={14} />
                    </button>
                  </div>
                </div>

                <div className="p-8 border border-gray-100 space-y-6">
                  <h4 className="font-ethnocent text-[10px] tracking-widest text-gray-400">Network Logistics</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest">
                      <span className="text-gray-400">Location</span>
                      <span>{(selectedCharity.location ?? 'GLOBAL').toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest">
                      <span className="text-gray-400">Category</span>
                      <span>{(selectedCharity.category ?? 'GENERAL').toUpperCase()}</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}

        <footer className="pt-20 pb-10 flex flex-col md:flex-row justify-between items-center gap-10 opacity-30 border-t border-gray-50">
          <div className="font-ethnocent text-xs">GOLF FOR GOOD / 2026</div>
          <div className="flex gap-8 text-[9px] font-bold tracking-widest uppercase">
            <Link href="#">Security</Link>
            <Link href="#">API</Link>
            <Link href="#">Network Status</Link>
          </div>
          <div className="text-[9px] tracking-widest uppercase">Directory v4.0.1-REL</div>
        </footer>
      </main>
    </div>
  );
}
