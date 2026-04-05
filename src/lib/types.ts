export type SubscriptionPlan = 'monthly' | 'yearly';
export type SubscriptionStatus = 'pending' | 'active' | 'cancelled' | 'lapsed';
export type DrawMode = 'random' | 'algorithmic';
export type DrawStatus = 'simulated' | 'published';
export type WinningStatus = 'pending' | 'submitted' | 'approved' | 'rejected' | 'paid';

export type ScoreEntry = {
  _id?: string;
  date: string;
  score: number;
};

export type CharityEvent = {
  _id?: string;
  title: string;
  date: string;
  description: string;
};

export type CharityRecord = {
  _id: string;
  name: string;
  description: string;
  image?: string;
  category?: string;
  location?: string;
  featured?: boolean;
  tags?: string[];
  totalDonations: number;
  events: CharityEvent[];
};

export type WinningRecord = {
  _id: string;
  drawId: string;
  tier: 3 | 4 | 5;
  amount: number;
  status: WinningStatus;
  proof?: string;
  reviewedAt?: string;
};

export type UserProfile = {
  id: string;
  _id?: string;
  email: string;
  role: 'subscriber' | 'admin';
  subscription: {
    plan: SubscriptionPlan;
    status: SubscriptionStatus;
    startDate: string;
    endDate?: string;
    stripeSubscriptionId?: string;
  };
  charityId?: string;
  contributionPercent: number;
  scores: ScoreEntry[];
  winnings: WinningRecord[];
};

export type AdminUserRecord = UserProfile & {
  selectedCharity?: CharityRecord | null;
  charityId?: string;
};

export type DrawRecord = {
  _id: string;
  date: string;
  mode: DrawMode;
  numbers: number[];
  winners: Record<'3' | '4' | '5', string[]>;
  prizePool: number;
  jackpotRollover: number;
  participantCount: number;
  status: DrawStatus;
  tierPools: Record<'3' | '4' | '5', number>;
  tierPrizeAmounts: Record<'3' | '4' | '5', number>;
};

export type AnalyticsSummary = {
  totalUsers: number;
  activeUsers: number;
  totalDraws: number;
  publishedDraws: number;
  totalPrizePool: number;
  charityDonations: number;
  drawStats: Record<'3match' | '4match' | '5match', number>;
};
