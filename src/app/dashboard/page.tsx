'use client';

import Link from 'next/link';
import { Orbitron } from 'next/font/google';
import { Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import type { CharityRecord, ScoreEntry, UserProfile, WinningRecord } from '@/lib/types';
import { apiFetch } from '@/lib/api';

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
});

type DashboardProfile = UserProfile & {
  charity?: CharityRecord | null;
  charityContributionEstimate: number;
  participationSummary: {
    drawsEntered: number;
    upcomingDraws: Array<{ _id: string; date: string; mode: string; status: string; numbers?: number[] }>;
    totalWon: number;
  };
};

type ScoreFormValues = {
  score: number;
  date: string;
};

type DonationFormValues = {
  charityId: string;
  amount: number;
};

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

function TargetIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" />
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

function LogOutIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </IconFrame>
  );
}

function SettingsIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.05.05a2 2 0 0 1-2.83 2.83l-.05-.05A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-.4-1.1 1.7 1.7 0 0 0-1-.6 1.7 1.7 0 0 0-1.87.34l-.05.05a2 2 0 0 1-2.83-2.83l.05-.05A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H2.8a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.1-.4 1.7 1.7 0 0 0 .6-1 1.7 1.7 0 0 0-.34-1.87l-.05-.05a2 2 0 1 1 2.83-2.83l.05.05A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V2.8a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 .4 1.1 1.7 1.7 0 0 0 1 .6 1.7 1.7 0 0 0 1.87-.34l.05-.05a2 2 0 1 1 2.83 2.83l-.05.05A1.7 1.7 0 0 0 19.4 9c.26.29.48.64.6 1 .08.25.12.52.12.8s-.04.55-.12.8c-.12.36-.34.71-.6 1Z" />
    </IconFrame>
  );
}

function CalendarIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4" />
      <path d="M8 3v4" />
      <path d="M3 11h18" />
    </IconFrame>
  );
}

function PlusIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </IconFrame>
  );
}

function Edit3Icon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 20h9" />
      <path d="m16.5 3.5 4 4L8 20l-5 1 1-5 12.5-12.5Z" />
    </IconFrame>
  );
}

function DollarSignIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 2v20" />
      <path d="M17 6.5a4.5 4.5 0 0 0-5-2.5A4.5 4.5 0 0 0 8 8c0 2.5 2 3.5 4 4s4 1.5 4 4a4.5 4.5 0 0 1-8 2.5" />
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

function RefreshIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 4v6h-6" />
    </IconFrame>
  );
}

function UploadIcon({ size, className }: IconProps) {
  return (
    <IconFrame size={size} className={className}>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M20 16v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3" />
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

type StatCardProps = {
  label: string;
  value: string;
  sub: string;
  icon?: ReactNode;
};

function StatCard({ label, value, sub, icon }: StatCardProps) {
  return (
    <div className="card-stat bg-amber-300">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <span className="text-[9px] font-bold tracking-[0.3em] text-gray-900 uppercase">{label}</span>
      </div>
      <div className="font-ethnocent text-lg mb-2 truncate" title={value}>{value}</div>
      <div className="text-[10px] text-gray-800 tracking-wider uppercase">{sub}</div>
    </div>
  );
}

function DashboardContent() {
  const [user, setUser] = useState<DashboardProfile | null>(null);
  const [charities, setCharities] = useState<CharityRecord[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [editingScoreId, setEditingScoreId] = useState<string | null>(null);
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentSuccess = searchParams.get('payment') === 'success';

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting: isScoreSubmitting },
  } = useForm<ScoreFormValues>();

  const {
    register: registerDonation,
    handleSubmit: handleSubmitDonation,
    reset: resetDonation,
    formState: { isSubmitting: isDonationSubmitting },
  } = useForm<DonationFormValues>();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const loadDashboard = async () => {
      const [profileRes, charitiesRes] = await Promise.all([
        apiFetch('/api/user/profile', { headers: { Authorization: `Bearer ${token}` } }),
        apiFetch('/api/charities'),
      ]);

      const [profileData, charitiesData] = await Promise.all([profileRes.json(), charitiesRes.json()]);

      if (!profileRes.ok || profileData.error) {
        localStorage.removeItem('token');
        router.push('/login');
        return;
      }

      setUser(profileData as DashboardProfile);
      setCharities(charitiesData as CharityRecord[]);
    };

    void loadDashboard();
  }, [router]);

  const sortedScores = useMemo(() => {
    return [...(user?.scores ?? [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [user]);

  const upsertScores = (scores: ScoreEntry[]) => {
    setUser((currentUser) => currentUser ? { ...currentUser, scores } : currentUser);
    setEditingScoreId(null);
    reset();
  };

  const submitScore = async (data: ScoreFormValues) => {
    const token = localStorage.getItem('token');
    const method = editingScoreId ? 'PUT' : 'POST';
    const payload = editingScoreId ? { ...data, scoreId: editingScoreId } : data;

    const res = await apiFetch('/api/user/scores', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });

    const scores = await res.json();
    if (res.ok) {
      upsertScores(scores as ScoreEntry[]);
      return;
    }

    alert(scores.error ?? 'Unable to save score');
  };

  const startEditScore = (score: ScoreEntry) => {
    setEditingScoreId(score._id ?? null);
    reset({ score: score.score, date: score.date.split('T')[0] });
  };

  const submitDonation = async (data: DonationFormValues) => {
    const token = localStorage.getItem('token');
    const res = await apiFetch('/api/user/donate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });

    const payload = await res.json();
    if (res.ok) {
      resetDonation();
      alert('Donation successful');
      return;
    }

    alert(payload.error ?? 'Donation failed');
  };

  const uploadProof = async (winning: WinningRecord) => {
    const token = localStorage.getItem('token');
    const proof = proofs[winning._id];
    const res = await apiFetch(`/api/user/winnings/${winning._id}/proof`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ proof }),
    });

    if (!res.ok) {
      return;
    }

    setUser((currentUser) => currentUser ? {
      ...currentUser,
      winnings: currentUser.winnings.map((entry) =>
        entry._id === winning._id ? { ...entry, proof, status: 'submitted' } : entry
      ),
    } : currentUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    router.push('/');
  };

  if (!user) {
    return (
      <div className={`${orbitron.className} min-h-screen flex items-center justify-center bg-white`}>
        <RefreshIcon className="animate-spin text-[#800000]" size={32} />
      </div>
    );
  }

  return (
    <div className={`${orbitron.className} min-h-screen bg-taupe-100 text-black selection:bg-[#800000] selection:text-white flex flex-col lg:flex-row`}>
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

        .card-stat {
          border: 1px solid #f3f4f6;
          padding: 2rem;
          transition: all 0.3s ease;
        }

        .card-stat:hover {
          border-color: #800000;
          box-shadow: 0 4px 20px rgba(128, 0, 0, 0.05);
        }

        .btn-maroon {
          background: #800000;
          color: white;
          border: 1px solid #800000;
          transition: all 0.2s ease;
        }

        .btn-maroon:hover {
          background: black;
          border-color: black;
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
          GOLF<span className="maroon-accent">4GOOD</span>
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
          <header className="mb-10">
            <span className="text-[9px] font-bold tracking-[0.3em] text-gray-400 uppercase">LOGIN SUCCESSFUL</span>
            <h2 className="font-ethnocent text-lg mt-1">Welcome back</h2>
          </header>

          <nav className="space-y-6 uppercase font-bold text-[10px] tracking-[0.2em]">
            <Link href="/dashboard" className="flex items-center gap-3 maroon-accent">
              <TargetIcon size={14} /> Dashboard
            </Link>
            <Link href="/payment" className="flex items-center gap-3 hover:text-[#800000] transition-colors text-gray-400">
              <SettingsIcon size={14} /> Manage Subscription
            </Link>
            <div className="h-px bg-gray-100 w-full my-4" />
            <button
              onClick={logout}
              className="flex items-center gap-3 hover:text-[#800000] transition-colors text-gray-400 w-full text-left"
              type="button"
            >
              <LogOutIcon size={14} /> LOG OUT
            </button>
          </nav>
        </div>

        <div className="mt-auto pt-8 border-t border-gray-100">
          <div className="flex items-center gap-3 text-[9px] font-bold tracking-widest text-gray-400 uppercase">
            <ShieldCheckIcon size={14} className="maroon-accent" />
            TRINABHA DIXIT
          </div>
        </div>
      </aside>

      <main className="w-full lg:w-4/5 p-6 lg:p-16 space-y-12">
        {paymentSuccess && (
          <div className="border border-[#800000]/20 bg-[#800000]/5 px-5 py-4 text-[#800000] text-xs font-bold uppercase tracking-[0.2em]">
            Payment successful. Your subscription is active.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 bg-amber-300 p-6 rounded-xl">
          <StatCard
            label="Subscription"
            value={String(user.subscription.plan).toUpperCase()}
            sub={`Status: ${String(user.subscription.status).toUpperCase()}`}
          />
          <StatCard
            label="Charity"
            value={user.charity?.name ?? 'Unassigned'}
            sub={`Impact: ${user.contributionPercent}% Allocation`}
          />
          <StatCard
            label="Circuit Participation"
            value={`${user.participationSummary.drawsEntered} Entries`}
            sub={`${user.participationSummary.upcomingDraws.length} Upcoming Draws`}
          />
          <StatCard
            label="Accumulated Winnings"
            value={`$${user.participationSummary.totalWon.toFixed(2)}`}
            sub="Lifetime Pool Revenue"
            icon={<DollarSignIcon size={14} className="maroon-accent" />}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
          <section className="xl:col-span-2 space-y-8">
            <div className="flex justify-between items-end border-b border-gray-100 pb-4">
              <h3 className="font-ethnocent text-lg">Performance Logs</h3>
              <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Recent Rounds</span>
            </div>

            <div className="space-y-4">
              {sortedScores.map((score) => (
                <div
                  key={score._id ?? `${score.date}-${score.score}`}
                  className="flex items-center justify-between p-6 border border-gray-100 hover:border-[#800000] transition-colors group"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 flex items-center justify-center bg-gray-50 font-ethnocent text-xl group-hover:bg-[#800000] group-hover:text-white transition-colors">
                      {score.score}
                    </div>
                    <div>
                      <p className="font-bold text-xs tracking-widest uppercase">Stableford Points</p>
                      <p className="text-[10px] text-gray-400 mt-1">{new Date(score.date).toDateString().toUpperCase()}</p>
                    </div>
                  </div>
                  {score._id && (
                    <button onClick={() => startEditScore(score)} className="p-2 hover:bg-gray-100 transition-colors" type="button">
                      <Edit3Icon size={16} className="text-gray-300 hover:text-black" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="p-8 bg-gray-50/50 border border-dashed border-b-pink-950">
              <div className="flex items-center justify-between mb-6">
                <h4 className="font-ethnocent text-[10px] tracking-[0.3em] maroon-accent">Sync Round Data</h4>
                {editingScoreId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingScoreId(null);
                      reset();
                    }}
                    className="text-[10px] tracking-widest uppercase text-gray-400 hover:text-black"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit(submitScore)} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <input
                  {...register('score', { valueAsNumber: true })}
                  type="number"
                  min="1"
                  max="45"
                  placeholder="Score"
                  className="bg-white border border-gray-200 p-4 text-xs font-bold"
                  required
                />
                <input
                  {...register('date')}
                  type="date"
                  className="bg-white border border-gray-200 p-4 text-xs font-bold"
                  required
                />
                <button
                  disabled={isScoreSubmitting}
                  className="btn-maroon p-4 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 disabled:opacity-60"
                  type="submit"
                >
                  <PlusIcon size={14} /> {editingScoreId ? 'Update' : 'Transmit'}
                </button>
              </form>
            </div>
          </section>

          <aside className="space-y-12">
            <section className="space-y-6">
              <h3 className="font-ethnocent text-xs tracking-[0.3em] border-b border-gray-100 pb-4">Upcoming Draws</h3>
              <div className="space-y-4">
                {user.participationSummary.upcomingDraws.map((draw) => (
                  <div key={draw._id} className="p-5 border border-gray-100 relative overflow-hidden group">
                    <div className="flex justify-between items-center relative z-10">
                      <div>
                        <p className="font-bold text-[10px] tracking-tighter">{new Date(draw.date).toDateString().toUpperCase()}</p>
                        <p className="text-[9px] text-gray-400 mt-1 uppercase tracking-widest">
                          {draw.mode.toUpperCase()} MODE - {draw.status.toUpperCase()}
                        </p>
                      </div>
                      <CalendarIcon size={16} className="text-gray-100 group-hover:text-[#800000] transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-8 bg-black text-white space-y-6">
              <header>
                <h3 className="font-ethnocent text-xs tracking-[0.3em] mb-2">Direct Impact</h3>
                <p className="text-[9px] text-gray-500 uppercase tracking-widest">Independent Protocol</p>
              </header>
              <form onSubmit={handleSubmitDonation(submitDonation)} className="space-y-4">
                <select
                  {...registerDonation('charityId')}
                  className="w-full bg-transparent border border-white/20 p-4 text-[10px] font-bold uppercase tracking-widest appearance-none"
                  required
                >
                  <option className="text-black" value="">Select Beneficiary</option>
                  {charities.map((charity) => (
                    <option key={charity._id} className="text-black" value={charity._id}>
                      {charity.name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <DollarSignIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#800000]" />
                  <input
                    {...registerDonation('amount', { valueAsNumber: true })}
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="Contribution"
                    className="w-full bg-transparent border border-white/20 p-4 pl-10 text-[10px] font-bold uppercase tracking-widest"
                    required
                  />
                </div>
                <button
                  disabled={isDonationSubmitting}
                  className="w-full bg-white text-black py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-[#800000] hover:text-white transition-all disabled:opacity-60"
                  type="submit"
                >
                  Execute Donation
                </button>
              </form>
            </section>
          </aside>
        </div>

        <section className="space-y-8 pt-12">
          <div className="flex justify-between items-end border-b border-gray-100 pb-4">
            <h3 className="font-ethnocent text-lg maroon-accent">Winnings Registry</h3>
            <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Verification Required</span>
          </div>

          <div className="space-y-4">
            {user.winnings.map((winning) => (
              <div key={winning._id} className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 border border-gray-100 items-center">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Tier Achievement</p>
                  <p className="font-ethnocent text-xl">TIER {winning.tier}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Grant Amount</p>
                  <p className="font-bold text-lg maroon-accent">${winning.amount.toFixed(2)}</p>
                </div>
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <UploadIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input
                      value={proofs[winning._id] ?? winning.proof ?? ''}
                      onChange={(event) => setProofs((currentProofs) => ({ ...currentProofs, [winning._id]: event.target.value }))}
                      placeholder="Proof URL"
                      className="w-full border border-gray-200 p-3 pl-10 text-[10px] font-bold uppercase tracking-widest"
                    />
                  </div>
                  <button
                    className="bg-black text-white px-6 text-[10px] font-bold uppercase tracking-widest hover:bg-[#800000] transition-colors"
                    onClick={() => uploadProof(winning)}
                    type="button"
                  >
                    Submit
                  </button>
                </div>
              </div>
            ))}
            {user.winnings.length === 0 && (
              <div className="p-12 text-center border border-dashed border-gray-100 text-[10px] text-gray-400 uppercase tracking-[0.3em]">
                No pending verification records found.
              </div>
            )}
          </div>
        </section>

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

        <footer className="pt-20 pb-10 flex flex-col md:flex-row justify-between items-center gap-10 opacity-30 border-t border-gray-50">
          <div className="font-ethnocent text-xs">GOLF FOR GOOD / 2026</div>
          <div className="flex gap-8 text-[9px] font-bold tracking-widest uppercase">
            <Link href="#">Security</Link>
            <Link href="#">API</Link>
            <Link href="#">Support</Link>
          </div>
          <div className="text-[9px] tracking-widest uppercase">V1</div>
        </footer>
      </main>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className={`${orbitron.className} min-h-screen flex items-center justify-center bg-white`}>
      <RefreshIcon className="animate-spin text-[#800000]" size={32} />
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
