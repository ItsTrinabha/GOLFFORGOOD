
'use client';

import { Orbitron } from 'next/font/google';
import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import type { AdminUserRecord, AnalyticsSummary, CharityEvent, CharityRecord, DrawRecord } from '@/lib/types';
import { apiFetch } from '@/lib/api';

const orbitron = Orbitron({ subsets: ['latin'], weight: ['400', '500', '700', '900'] });

type AdminView = 'overview' | 'draws' | 'charities' | 'personnel';

type DrawFormValues = { mode: 'random' | 'algorithmic'; date: string };

type CharityFormValues = {
  name: string;
  description: string;
  image?: string;
  category?: string;
  location?: string;
  featured: boolean;
  tags: string;
  events: string;
};

type IconProps = { size?: number; className?: string };

function IconFrame({ size = 24, className = '', children }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

const TrophyIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M8 4h8v3a4 4 0 0 1-8 0V4Z" /><path d="M12 11v4" /><path d="M9 20h6" /><path d="M6 4H4a3 3 0 0 0 3 3" /><path d="M18 4h2a3 3 0 0 1-3 3" /></IconFrame>;
const HeartIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.4-7 10-7 10Z" /></IconFrame>;
const ShieldCheckIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M12 3 4 6v6c0 5 3.5 7.8 8 9 4.5-1.2 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></IconFrame>;
const UsersIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></IconFrame>;
const BarChartIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M3 3v18h18" /><path d="M7 14v4" /><path d="M12 10v8" /><path d="M17 6v12" /></IconFrame>;
const PlusIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M12 5v14" /><path d="M5 12h14" /></IconFrame>;
const EditIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M12 20h9" /><path d="m16.5 3.5 4 4L8 20l-5 1 1-5 12.5-12.5Z" /></IconFrame>;
const TrashIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></IconFrame>;
const CheckIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></IconFrame>;
const XCircleIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></IconFrame>;
const SettingsIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.05.05a2 2 0 0 1-2.83 2.83l-.05-.05A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6" /></IconFrame>;
const DatabaseIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5" /><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" /></IconFrame>;
const ActivityIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M3 12h4l2-5 4 10 2-5h6" /></IconFrame>;
const MenuIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></IconFrame>;
const CloseIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="m6 6 12 12" /><path d="m18 6-12 12" /></IconFrame>;
const LogOutIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></IconFrame>;
const ChevronRightIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="m9 18 6-6-6-6" /></IconFrame>;
const AlertIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><circle cx="12" cy="12" r="10" /><path d="M12 8v5" /><circle cx="12" cy="16" r="1" /></IconFrame>;
const SearchIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></IconFrame>;
const MoreIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" /></IconFrame>;
const DownloadIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></IconFrame>;
const ExternalLinkIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M14 3h7v7" /><path d="M10 14 21 3" /><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" /></IconFrame>;
const ZapIcon = ({ size, className }: IconProps) => <IconFrame size={size} className={className}><path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z" /></IconFrame>;

function formatNumber(num: number) {
  const units = [
    { value: 1_000_000_000_000_000, suffix: 'Q' },
    { value: 1_000_000_000_000, suffix: 'T' },
    { value: 1_000_000_000, suffix: 'B' },
    { value: 1_000_000, suffix: 'M' },
    { value: 1_000, suffix: 'K' },
  ];

  for (const unit of units) {
    if (num >= unit.value) {
      return `${Math.round(num / unit.value)}${unit.suffix}`;
    }
  }

  return num.toString();
}

type SidebarItemProps = { active: boolean; icon: ReactNode; label: string; onClick: () => void };
function SidebarItem({ active, icon, label, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-5 py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${active ? 'sidebar-active shadow-[0_8px_20px_rgba(128,0,0,0.2)]' : 'text-gray-800 hover:text-black hover:bg-amber-400'}`}
      type="button"
    >
      <span className={active ? 'text-white' : 'maroon-accent opacity-50'}>{icon}</span>
      {label}
    </button>
  );
}

type MetricCardProps = { label: string; value: string | number; sub: string; icon: ReactNode };
function MetricCard({ label, value, sub, icon }: MetricCardProps) {
  return (
    <div className="card-standard p-8 group bg-black text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="p-3 bg-[#900000] group-hover:bg-[#800000] group-hover:text-white transition-all duration-300">{icon}</div>
        <span className="text-[9px] font-bold maroon-accent px-2 py-1 border border-[#800000]">{sub}</span>
      </div>
      <p className="text-[9px] font-bold text-white uppercase tracking-[0.3em] mb-2">{label}</p>
      <p className="font-ethnocent text-xl tracking-tight text-white">{value}</p>
    </div>
  );
}

function ProgressBar({ label, value, max }: { label: string; value: number; max: number }) {
  const width = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest mb-3">
        <span className="text-gray-900">{label}</span>
        <span className="text-black">{value} / {max}</span>
      </div>
      <div className="w-full h-1.5 bg-gray-100">
        <div className="h-full bg-[#800000] transition-all duration-1000 ease-out" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function HealthItem({ label, status }: { label: string; status: string }) {
  const live = status.toLowerCase() === 'operational';
  return (
    <div className="flex items-center justify-between p-4 border-b border-white/5 last:border-0">
      <span className="text-[10px] font-bold text-gray-500 tracking-widest uppercase">{label}</span>
      <div className="flex items-center gap-3">
        <div className={`w-1.5 h-1.5 rounded-full ${live ? 'bg-[#800000] shadow-[0_0_8px_#800000]' : 'bg-white opacity-20'}`} />
        <span className="text-[9px] font-bold text-white uppercase tracking-tighter">{status}</span>
      </div>
    </div>
  );
}
function SystemInput({ label, type = 'text', options = [], defaultValue, name }: { label: string; type?: 'text' | 'select' | 'number' | 'date'; options?: string[]; defaultValue?: string | number; name: string }) {
  return (
    <div className="space-y-3">
      <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
      {type === 'select' ? (
        <select name={name} defaultValue={String(defaultValue ?? '')} className="w-full p-4 bg-white border border-gray-100 text-[10px] font-bold tracking-widest uppercase outline-none focus:border-[#800000] transition-all">
          {options.map((option) => (
            <option key={option} value={option.toLowerCase()}>{option.toUpperCase()}</option>
          ))}
        </select>
      ) : (
        <input name={name} type={type} defaultValue={defaultValue} className="w-full p-4 bg-white border border-gray-100 text-[10px] font-bold tracking-widest uppercase outline-none focus:border-[#800000] transition-all" />
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const [view, setView] = useState<AdminView>('overview');
  const [draws, setDraws] = useState<DrawRecord[]>([]);
  const [charities, setCharities] = useState<CharityRecord[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [charityMessage, setCharityMessage] = useState('');
  const [operationMessage, setOperationMessage] = useState('');
  const [publishingDrawId, setPublishingDrawId] = useState<string | null>(null);
  const [editingCharityId, setEditingCharityId] = useState<string | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  const { register: registerDraw, handleSubmit: handleSubmitDraw, reset: resetDraw } = useForm<DrawFormValues>();
  const { register: registerCharity, handleSubmit: handleSubmitCharity, reset: resetCharityForm } = useForm<CharityFormValues>();

  const editingUser = useMemo(() => users.find((user) => user.id === editingUserId || user._id === editingUserId), [editingUserId, users]);

  const parseEvents = (value: string): CharityEvent[] => value.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const [title, date, description] = line.split('|');
    return { title: title?.trim() ?? '', date: date?.trim() ?? '', description: description?.trim() ?? '' };
  }).filter((event) => event.title && event.date);

  const parseTags = (value: string) => value.split(',').map((tag) => tag.trim()).filter(Boolean);

  useEffect(() => {
    const loadAdminData = async () => {
      const token = localStorage.getItem('token');
      if (!token) { router.push('/login'); return; }

      try {
        const profileRes = await apiFetch('/api/user/profile', { headers: { Authorization: `Bearer ${token}` } });
        const profile = await profileRes.json();

        if (!profileRes.ok || profile.role !== 'admin') {
          localStorage.removeItem('token');
          setPageError('Admin access is required to manage charities.');
          router.push('/login');
          return;
        }

        const [drawsRes, charitiesRes, usersRes, analyticsRes] = await Promise.all([
          apiFetch('/api/draws', { headers: { Authorization: `Bearer ${token}` } }),
          apiFetch('/api/charities'),
          apiFetch('/api/users', { headers: { Authorization: `Bearer ${token}` } }),
          apiFetch('/api/admin/analytics', { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        const [drawsData, charitiesData, usersData, analyticsData] = await Promise.all([drawsRes.json(), charitiesRes.json(), usersRes.json(), analyticsRes.json()]);

        if (!drawsRes.ok || !charitiesRes.ok || !usersRes.ok || !analyticsRes.ok) {
          throw new Error('Failed to load admin dashboard data.');
        }

        setDraws(drawsData as DrawRecord[]);
        setCharities(charitiesData as CharityRecord[]);
        setUsers(usersData as AdminUserRecord[]);
        setAnalytics(analyticsData as AnalyticsSummary);
      } catch (error) {
        setPageError(error instanceof Error ? error.message : 'Failed to load admin dashboard.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadAdminData();
  }, [router]);

  const onSubmitDraw = async (data: DrawFormValues) => {
    setOperationMessage('');
    const token = localStorage.getItem('token');
    const res = await apiFetch('/api/draws', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      setOperationMessage('Failed to create draw.');
      return;
    }
    const draw = await res.json();
    setDraws((currentDraws) => [draw as DrawRecord, ...currentDraws]);
    resetDraw();
    setOperationMessage('Draw created successfully.');
  };

  const onSubmitCharity = async (data: CharityFormValues) => {
    setCharityMessage('');
    const token = localStorage.getItem('token');
    const res = await apiFetch('/api/charities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...data, tags: parseTags(data.tags), events: parseEvents(data.events) }),
    });
    const payload = await res.json();
    if (res.ok) {
      setCharities((currentCharities) => [...currentCharities, payload as CharityRecord]);
      setCharityMessage('Charity added successfully.');
      resetCharityForm();
      return;
    }
    setCharityMessage(payload.error ?? 'Failed to add charity.');
  };
  const startEditCharity = (charity: CharityRecord) => {
    setEditingCharityId(charity._id);
    resetCharityForm({
      name: charity.name,
      description: charity.description,
      image: charity.image,
      category: charity.category,
      location: charity.location,
      featured: charity.featured,
      tags: charity.tags?.join(', ') ?? '',
      events: charity.events.map((event) => `${event.title}|${event.date?.split('T')[0] ?? event.date}|${event.description}`).join('\n'),
    });
  };

  const updateCharity = async (data: CharityFormValues) => {
    if (!editingCharityId) return;
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/api/charities/${editingCharityId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...data, tags: parseTags(data.tags), events: parseEvents(data.events) }),
    });
    const payload = await res.json();
    if (res.ok) {
      setCharities((currentCharities) => currentCharities.map((charity) => (charity._id === editingCharityId ? (payload as CharityRecord) : charity)));
      setEditingCharityId(null);
      resetCharityForm();
      setCharityMessage('Charity updated successfully.');
      return;
    }
    setCharityMessage(payload.error ?? 'Failed to update charity.');
  };

  const deleteCharity = async (id: string) => {
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/api/charities/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    setCharities((currentCharities) => currentCharities.filter((charity) => charity._id !== id));
    if (editingCharityId === id) { setEditingCharityId(null); resetCharityForm(); }
  };

  const publishDraw = async (id: string) => {
    setOperationMessage('');
    setPublishingDrawId(id);
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/api/draws/${id}/publish`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      const payload = await res.json().catch(() => null);
      setOperationMessage(payload?.error ?? 'Failed to publish draw.');
      setPublishingDrawId(null);
      return;
    }
    const updatedDraw = await res.json();
    setDraws((currentDraws) => currentDraws.map((draw) => (draw._id === id ? (updatedDraw as DrawRecord) : draw)));
    setOperationMessage('Draw published successfully.');
    setPublishingDrawId(null);
  };

  const refreshUsers = async (token: string | null) => {
    if (!token) return;
    const res = await apiFetch('/api/users', { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    const payload = await res.json();
    setUsers(payload as AdminUserRecord[]);
  };

  const reviewWinning = async (userId: string, winningId: string, status: 'approved' | 'rejected') => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await apiFetch(`/api/admin/users/${userId}/winnings/${winningId}/review`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await refreshUsers(token);
  };

  const markAsPaid = async (userId: string, winningId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await apiFetch(`/api/admin/users/${userId}/winnings/${winningId}/mark-paid`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) await refreshUsers(token);
  };

  const updateUser = async (formData: FormData) => {
    if (!editingUser) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    const scores = String(formData.get('scores') ?? '').split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
      const [date, score] = line.split(',');
      return { date: date.trim(), score: Number(score) };
    });

    const res = await apiFetch(`/api/admin/users/${editingUser.id ?? editingUser._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        role: formData.get('role'),
        charityId: formData.get('charityId') || null,
        contributionPercent: Number(formData.get('contributionPercent')),
        subscription: { plan: formData.get('plan'), status: formData.get('status'), endDate: formData.get('endDate') },
        scores,
      }),
    });

    if (res.ok) {
      await refreshUsers(token);
      setEditingUserId(null);
    }
  };

  const terminateSession = () => { localStorage.removeItem('token'); router.push('/'); };

  if (isLoading) {
    return (
      <div className={`${orbitron.className} min-h-screen flex flex-col items-center justify-center bg-white`}>
        <div className="w-12 h-12 border-4 border-[#800000] border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-[#800000] font-bold tracking-[0.3em] text-[10px] uppercase">Initializing Secure Terminal...</span>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className={`${orbitron.className} min-h-screen flex items-center justify-center bg-white p-8`}>
        <div className="border border-[#800000]/20 bg-[#800000]/5 p-6 text-xs uppercase tracking-[0.2em] font-bold text-[#800000]">{pageError}</div>
      </div>
    );
  }

  return (
    <div className={`${orbitron.className} min-h-screen bg-white text-black flex flex-col lg:flex-row`}>
      <style jsx global>{`body { background: #fff; color: #000; }`}</style>
      <style jsx>{`
        .font-ethnocent { text-transform: uppercase; letter-spacing: 0.25em; font-weight: 900; }
        .maroon-accent { color: #800000; }
        .sidebar-active { background-color: #800000; color: white !important; }
        .card-standard { border: 1px solid #eeeeee; background: #ffffff; transition: all 0.2s ease; }
        .card-standard:hover { border-color: #800000; }
        .btn-maroon { background: #800000; color: white; border: 1px solid #800000; transition: all 0.2s ease; }
        .btn-maroon:hover { background: black; border-color: black; }
        input:focus, select:focus, textarea:focus { outline: none; border-color: #800000; box-shadow: 0 0 0 1px #800000; }
      `}</style>

      <div className="lg:hidden bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center z-50">
        <div className="font-ethnocent text-lg tracking-tighter">ADMIN <span className="maroon-accent">G4G</span></div>
        <button onClick={() => setIsMobileMenuOpen((prev) => !prev)} type="button" aria-label="Toggle menu">
          {isMobileMenuOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
        </button>
      </div>
      <aside className={`${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:sticky top-0 left-0 z-40 w-64 h-screen bg-white border-r border-gray-100 transition-transform duration-300 ease-in-out flex flex-col`}>
        <div className="p-8 mb-4 border-b border-gray-100 hidden lg:block">
          <div className="font-ethnocent text-lg leading-tight">GOLF <br /><span className="maroon-accent">ADMIN</span></div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 bg-amber-300">
          <p className="px-4 pb-4 text-[9px] font-bold text-black uppercase tracking-[0.3em]">Protocol Menu</p>
          <SidebarItem active={view === 'overview'} onClick={() => { setView('overview'); setIsMobileMenuOpen(false); }} icon={<BarChartIcon size={16} />} label="DASHBOARD" />
          <SidebarItem active={view === 'draws'} onClick={() => { setView('draws'); setIsMobileMenuOpen(false); }} icon={<TrophyIcon size={16} />} label="Operations" />
          <SidebarItem active={view === 'charities'} onClick={() => { setView('charities'); setIsMobileMenuOpen(false); }} icon={<HeartIcon size={16} />} label="Charity Registry" />
          <SidebarItem active={view === 'personnel'} onClick={() => { setView('personnel'); setIsMobileMenuOpen(false); }} icon={<UsersIcon size={16} />} label="Personnel" />

          {/* <div className="pt-10">
            <p className="px-4 pb-4 text-[9px] font-bold text-gray-400 uppercase tracking-[0.3em]">System</p>
            <SidebarItem active={false} onClick={() => undefined} icon={<SettingsIcon size={16} />} label="Config" />
            <SidebarItem active={false} onClick={() => undefined} icon={<DatabaseIcon size={16} />} label="Audit Logs" />
          </div> */}
        </nav>

        <div className="p-6 border-t border-gray-100">
          <button onClick={terminateSession} className="flex items-center gap-3 w-full px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-[#800000] transition-colors" type="button">
            <LogOutIcon size={16} /> Terminate session
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-4 sm:px-10 py-4 sm:py-5 flex items-center justify-between z-10">
          <div className="flex items-center gap-3 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
            <span>Root</span>
            <ChevronRightIcon size={12} className="maroon-accent" />
            <span className="text-black">{view}</span>
          </div>
          <div className="flex items-center gap-3 sm:gap-6">
            <div className="relative hidden md:block">
              <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" />
              <input type="text" placeholder="SYSTEM SEARCH..." className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded text-[10px] w-64 font-bold tracking-widest focus:bg-white transition-all" />
            </div>
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-[10px]">AD</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-10 space-y-6 sm:space-y-10">
          {view === 'overview' && analytics && (
            <div className="space-y-10">
              <div className="flex items-end justify-between border-b border-gray-100 pb-6">
                <div>
                  <h2 className="font-ethnocent text-2xl">ADMIN DASHBOARD</h2>
                  <p className="text-[10px] text-gray-400 tracking-[0.2em] uppercase mt-2">OVERALL INTERACTION COVERED</p>
                </div>
                {/* <button className="flex items-center gap-2 px-5 py-3 border border-black text-[10px] font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-all" type="button">
                  <DownloadIcon size={14} /> Export Protocol
                </button> */}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <MetricCard label="Population" value={analytics.totalUsers} sub="LIVE" icon={<UsersIcon size={16} className="maroon-accent" />} />
                <MetricCard label="Active Sync" value={analytics.activeUsers} sub="OP" icon={<ActivityIcon size={16} className="maroon-accent" />} />
                <MetricCard label="Pool Liquidity" value={`$${analytics.totalPrizePool.toLocaleString()}`} sub="DRAW" icon={<TrophyIcon size={16} className="maroon-accent" />} />
                <MetricCard label="Impact Yield" value={`$${formatNumber(analytics.charityDonations)}`} sub="CHARITY" icon={<HeartIcon size={16} className="maroon-accent" />} />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                <div className="xl:col-span-2 card-standard p-8">
                  <h3 className="font-ethnocent text-[10px] text-gray-400 mb-8 tracking-[0.3em]">Distribution Analysis</h3>
                  <div className="space-y-8">
                    <ProgressBar label="Alpha Match (5)" value={analytics.drawStats['5match']} max={10} />
                    <ProgressBar label="Beta Match (4)" value={analytics.drawStats['4match']} max={50} />
                    <ProgressBar label="Gamma Match (3)" value={analytics.drawStats['3match']} max={100} />
                  </div>
                </div>

                {/* <div className="bg-black text-white p-8 space-y-6">
                  <h3 className="font-ethnocent text-[10px] maroon-accent mb-6 tracking-[0.3em]">Kernel Health</h3>
                  <HealthItem label="API RELAY" status="Operational" />
                  <HealthItem label="AUTH KERNEL" status="Operational" />
                  <HealthItem label="DRAW ENGINE" status="Standby" />
                  <HealthItem label="STRIPE SYNC" status="Operational" />
                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center gap-2 maroon-accent"><ZapIcon size={14} /><span className="text-[10px] font-bold tracking-widest uppercase">System Optimal</span></div>
                </div> */}
              </div>
            </div>
          )}

          {view === 'draws' && (
            <div className="space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6">
                <h2 className="font-ethnocent text-2xl">DRAW OPERATIONS</h2>
                <button className="btn-maroon w-full sm:w-auto px-6 sm:px-8 py-4 text-[10px] font-bold tracking-[0.3em] uppercase flex items-center justify-center gap-3" type="submit" form="create-draw-form"><PlusIcon size={16} /> Initiate Operation</button>
              </div>

              <div className="card-standard p-8">
                <h3 className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-6">Create Draw</h3>
                <form id="create-draw-form" onSubmit={handleSubmitDraw(onSubmitDraw)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select {...registerDraw('mode')} className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest"><option value="random">RANDOM</option><option value="algorithmic">ALGORITHMIC</option></select>
                  <input {...registerDraw('date')} type="date" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest" required />
                  <button type="submit" className="btn-maroon p-4 text-[10px] font-bold uppercase tracking-[0.2em]">Create Draw</button>
                </form>
                {operationMessage && <p className="mt-4 text-[10px] uppercase tracking-widest text-gray-500">{operationMessage}</p>}
              </div>
              <div className="card-standard overflow-x-auto">
                <table className="w-full min-w-[680px] text-left">
                  <thead className="bg-gray-50 border-b border-gray-100"><tr><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Operation Date</th><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Logic Mode</th><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Protocol Status</th><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th></tr></thead>
                  <tbody className="divide-y divide-gray-100">
                    {draws.map((draw) => {
                      const statusText = draw.status.toUpperCase();
                      const isPublished = draw.status === 'published';
                      return (
                        <tr key={draw._id} className="hover:bg-gray-50 transition-all">
                          <td className="px-8 py-5 text-[11px] font-bold uppercase">{new Date(draw.date).toLocaleDateString()}</td>
                          <td className="px-8 py-5 text-[11px] text-gray-500 uppercase tracking-tighter">{draw.mode.toUpperCase()}</td>
                          <td className="px-8 py-5"><span className={`px-3 py-1 text-[9px] font-bold uppercase tracking-widest border ${isPublished ? 'text-green-600 border-green-600' : 'text-[#800000] border-[#800000] animate-pulse'}`}>{statusText}</span></td>
                          <td className="px-8 py-5 text-right">
                            {draw.status === 'simulated' ? (
                              <button onClick={() => publishDraw(draw._id)} disabled={publishingDrawId === draw._id} className="text-[10px] font-bold uppercase tracking-widest border border-black px-3 py-1 hover:bg-black hover:text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-black" type="button">{publishingDrawId === draw._id ? 'Publishing...' : 'Publish'}</button>
                            ) : (
                              <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300">No Actions</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {view === 'charities' && (
            <div className="space-y-10">
              <div className="flex items-center justify-between border-b border-gray-100 pb-6"><h2 className="font-ethnocent text-2xl">PARTNER REGISTRY</h2><button className="btn-maroon px-8 py-4 text-[10px] font-bold tracking-[0.3em] uppercase" type="button">Register Partner</button></div>

              <div className="card-standard p-8">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-ethnocent text-[10px] tracking-[0.3em] text-gray-400">{editingCharityId ? 'Edit Charity' : 'Add Charity'}</h3>
                  {editingCharityId && <button type="button" onClick={() => { setEditingCharityId(null); resetCharityForm(); }} className="text-[10px] uppercase tracking-widest text-gray-400 hover:text-black">Cancel</button>}
                </div>
                <form onSubmit={handleSubmitCharity(editingCharityId ? updateCharity : onSubmitCharity)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input {...registerCharity('name')} placeholder="Name" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest" required />
                  <input {...registerCharity('image')} placeholder="Image URL" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest" />
                  <input {...registerCharity('category')} placeholder="Category" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest" />
                  <input {...registerCharity('location')} placeholder="Location" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest" />
                  <input {...registerCharity('tags')} placeholder="Tags comma separated" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest md:col-span-2" />
                  <textarea {...registerCharity('description')} placeholder="Description" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest md:col-span-2" rows={4} required />
                  <textarea {...registerCharity('events')} placeholder="Events: Title|YYYY-MM-DD|Description" className="border border-gray-200 p-4 text-[10px] font-bold uppercase tracking-widest md:col-span-2" rows={3} />
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 md:col-span-2"><input {...registerCharity('featured')} type="checkbox" /> Featured on homepage</label>
                  <button type="submit" className="btn-maroon py-4 text-[10px] font-bold uppercase tracking-[0.2em] md:col-span-2">{editingCharityId ? 'Update Charity' : 'Add Charity'}</button>
                </form>
                {charityMessage && <p className="mt-4 text-[10px] uppercase tracking-widest text-gray-500">{charityMessage}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {charities.map((charity) => (
                  <div key={charity._id} className="card-standard p-8 group flex gap-8 items-start">
                    <div className="p-4 bg-gray-50 text-gray-300 group-hover:bg-[#800000] group-hover:text-white transition-all duration-300"><HeartIcon size={24} /></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2"><h3 className="font-ethnocent text-xs tracking-widest">{charity.name}</h3><div className="flex items-center gap-2"><button onClick={() => startEditCharity(charity)} className="text-gray-200 hover:text-black transition-colors" type="button"><EditIcon size={14} /></button><button onClick={() => deleteCharity(charity._id)} className="text-gray-200 hover:text-[#800000] transition-colors" type="button"><TrashIcon size={14} /></button></div></div>
                      <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-4">{(charity.category ?? 'GENERAL').toUpperCase()} - {(charity.location ?? 'GLOBAL').toUpperCase()}</p>
                      <div className="flex items-center justify-between pt-4 border-t border-gray-50"><span className="text-[10px] font-bold maroon-accent uppercase tracking-widest">Yield: ${charity.totalDonations.toLocaleString()}</span>{charity.featured && <span className="text-[8px] border border-black px-2 py-1 font-bold uppercase">Featured</span>}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'personnel' && (
            <div className="space-y-10">
              <div className="border-b border-gray-100 pb-6"><h2 className="font-ethnocent text-2xl">NETWORK PERSONNEL</h2></div>
              <div className="card-standard overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className="bg-gray-50 border-b border-gray-100"><tr><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Agent Identifier</th><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Deployment</th><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Verification</th><th className="px-8 py-5 text-[9px] font-bold text-gray-400 uppercase tracking-widest text-right">Profile</th></tr></thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((user) => (
                      <tr key={user._id ?? user.id} className="hover:bg-gray-50 transition-all">
                        <td className="px-8 py-5"><div className="flex items-center gap-4"><div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-[9px] shrink-0">{user.email[0].toUpperCase()}</div><div><p className="text-[11px] font-bold uppercase break-all">{user.email}</p><p className="text-[9px] text-gray-400 uppercase tracking-widest">{user.role}</p></div></div></td>
                        <td className="px-8 py-5 text-[11px] font-bold uppercase text-gray-500">{user.subscription.plan} / {user.subscription.status}</td>
                        <td className="px-8 py-5">{!!user.winnings.length ? (<div className="flex items-center gap-2 text-[#800000] animate-pulse"><AlertIcon size={14} /><span className="text-[9px] font-bold uppercase tracking-widest">Review Required</span></div>) : (<span className="text-gray-200 text-xs">-</span>)}</td>
                        <td className="px-8 py-5 text-right"><button onClick={() => setEditingUserId(user.id ?? user._id)} className="text-[10px] font-bold uppercase tracking-widest border-b border-black hover:text-[#800000] hover:border-[#800000] transition-all" type="button">Access</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <footer className="bg-white border-t border-gray-100 px-4 sm:px-10 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[9px] text-gray-400 font-bold tracking-[0.2em] uppercase">
          <div className="flex items-center gap-2"><ShieldCheckIcon size={12} className="maroon-accent" /> 2026 GOLF FOR GOOD</div>
          <div className="flex flex-wrap gap-4 sm:gap-8"><Link href="#" className="hover:text-[#800000]">Encryption</Link><Link href="#" className="hover:text-[#800000]"></Link><span>V1</span></div>
        </footer>
      </main>
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-xl h-full bg-white shadow-2xl flex flex-col">
            <header className="p-4 sm:p-10 border-b border-gray-100 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-ethnocent text-lg">PERSONNEL OVERRIDE</h3>
                <p className="text-[9px] text-gray-400 uppercase tracking-[0.3em] mt-2">Active Database Mutation</p>
              </div>
              <button onClick={() => setEditingUserId(null)} className="p-2 hover:bg-gray-100 transition-all" type="button"><CloseIcon size={20} /></button>
            </header>

            <form action={updateUser} className="flex-1 overflow-y-auto p-4 sm:p-10 space-y-8 sm:space-y-12">
              <input type="hidden" name="userId" value={editingUser.id ?? editingUser._id} />

              <section className="space-y-6">
                <h4 className="text-[9px] font-bold maroon-accent uppercase tracking-[0.3em] border-b border-gray-50 pb-2">Core Assignment</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                  <SystemInput label="Protocol Role" type="select" name="role" options={['subscriber', 'admin']} defaultValue={editingUser.role} />
                  <SystemInput label="Sync Plan" type="select" name="plan" options={['monthly', 'yearly']} defaultValue={editingUser.subscription.plan} />
                  <SystemInput label="Subscription Status" type="select" name="status" options={['pending', 'active', 'cancelled', 'lapsed']} defaultValue={editingUser.subscription.status} />
                  <SystemInput label="End Date" type="date" name="endDate" defaultValue={editingUser.subscription.endDate?.split('T')[0] ?? ''} />
                  <div className="space-y-3">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Charity Assignment</label>
                    <select name="charityId" defaultValue={editingUser.charityId ?? ''} className="w-full p-4 bg-white border border-gray-100 text-[10px] font-bold tracking-widest uppercase outline-none focus:border-[#800000] transition-all">
                      <option value="">NO CHARITY</option>
                      {charities.map((charity) => (<option key={charity._id} value={charity._id}>{charity.name.toUpperCase()}</option>))}
                    </select>
                  </div>
                  <SystemInput label="Contribution %" type="number" name="contributionPercent" defaultValue={editingUser.contributionPercent} />
                </div>
              </section>

              <section className="space-y-6">
                <h4 className="text-[9px] font-bold maroon-accent uppercase tracking-[0.3em] border-b border-gray-50 pb-2">DATA</h4>
                <div className="p-6 bg-gray-50 border border-gray-100">
                  <textarea name="scores" rows={5} defaultValue={editingUser.scores.map((score) => `${score.date.split('T')[0]},${score.score}`).join('\n')} className="w-full bg-transparent text-[10px] font-bold uppercase focus:outline-none tracking-widest" placeholder="2024-10-01,34" />
                </div>
              </section>

              <section className="space-y-4">
                <h4 className="text-[9px] font-bold maroon-accent uppercase tracking-[0.3em] border-b border-gray-50 pb-2">Draw Winnings Verification</h4>
                {editingUser.winnings.length === 0 && (<div className="border border-dashed border-gray-100 p-6 text-[10px] uppercase tracking-widest text-gray-400">No winnings to review.</div>)}
                {editingUser.winnings.map((winning) => (
                  <div key={winning._id} className="border border-gray-100 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <TrophyIcon size={18} className="maroon-accent" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-tighter">${winning.amount.toFixed(2)} Tier-{winning.tier}</p>
                        {winning.proof ? (<a href={winning.proof} target="_blank" rel="noreferrer" className="text-[8px] font-bold text-gray-400 uppercase flex items-center gap-1 hover:text-black mt-1 break-all">View Proof <ExternalLinkIcon size={10} /></a>) : (<p className="text-[8px] font-bold text-gray-300 uppercase mt-1">No proof URL</p>)}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(winning.status === 'submitted' || winning.status === 'rejected') && (<button onClick={() => reviewWinning(editingUser.id ?? editingUser._id, winning._id, 'approved')} className="p-2 bg-black text-white hover:bg-[#800000] transition-all" type="button"><CheckIcon size={18} /></button>)}
                      {winning.status === 'submitted' && (<button onClick={() => reviewWinning(editingUser.id ?? editingUser._id, winning._id, 'rejected')} className="p-2 border border-gray-200 hover:bg-gray-50" type="button"><XCircleIcon size={18} /></button>)}
                      {(winning.status === 'approved' || winning.status === 'pending') && (<button onClick={() => markAsPaid(editingUser.id ?? editingUser._id, winning._id)} className="px-3 bg-emerald-700 text-white text-[9px] font-bold uppercase tracking-widest" type="button">Mark Paid</button>)}
                    </div>
                  </div>
                ))}
              </section>

              <div className="sticky bottom-0 bg-white pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4 sm:gap-6">
                <button className="btn-maroon flex-1 py-5 font-bold text-[10px] uppercase tracking-[0.4em]" type="submit">Save Mutated Data</button>
                <button onClick={() => setEditingUserId(null)} className="flex-1 py-5 bg-white border border-black font-bold text-[10px] uppercase tracking-[0.4em] hover:bg-black hover:text-white transition-all" type="button">Abort</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
