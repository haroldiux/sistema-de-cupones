export type UserRole = 'ADMIN' | 'CLIENT';

export type GiftCardStatus = 'ACTIVE' | 'DEPLETED' | 'SUSPENDED';

export type CardTheme =
  | 'obsidian-gold'
  | 'champagne-rose'
  | 'pearl-marble'
  | 'velvet-plum'
  | 'fisio-bloom'
  | 'facial-lumiere'
  | 'spa-botanica'
  | 'unas-atelier'
  | 'cabello-soie'
  | 'mirada-noir';

export type TransactionType = 'ISSUE' | 'REDEEM' | 'TOPUP';

export type GiftInviteStatus = 'PENDING' | 'CLAIMED' | 'CANCELLED';

export interface GiftInvite {
  id: string;
  token: string;
  tierName: string;
  theme: CardTheme;
  allowedCategory: string | null;
  faceValue: number;
  salePrice: number;
  senderName: string | null;
  recipientName: string | null;
  giftMessage: string | null;
  status: GiftInviteStatus;
  createdBy: string | null;
  claimedByUserId: string | null;
  claimedGiftCardId: string | null;
  claimedAt: string | null;
  createdAt: string;
}

export interface PublicGiftInvite {
  token: string;
  tierName: string;
  theme: CardTheme;
  allowedCategory: string | null;
  faceValue: number;
  senderName: string | null;
  recipientName: string | null;
  giftMessage: string | null;
  status: GiftInviteStatus;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  rewardPoints: number;
  createdAt: string;
}

export interface UserWithPasswordHash extends User {
  passwordHash: string;
}

export interface SessionPayload {
  userId: string;
  username: string;
  fullName: string;
  role: UserRole;
  exp: number;
}

export interface GiftCard {
  id: string;
  userId: string;
  cardNumber: string;
  qrToken: string;
  tierName: string;
  theme: CardTheme;
  allowedCategory: string | null;
  faceValue: number;
  salePrice: number;
  balance: number;
  status: GiftCardStatus;
  giftMessage: string | null;
  recipientName: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface GiftCardTransaction {
  id: string;
  giftCardId: string;
  type: TransactionType;
  amount: number;
  saleAmount: number;
  balanceAfter: number;
  serviceName: string | null;
  notes: string | null;
  performedBy: string | null;
  createdAt: string;
}

export interface GiftCardDetails extends GiftCard {
  owner: Pick<User, 'id' | 'username' | 'fullName' | 'phone' | 'rewardPoints'>;
  transactions: GiftCardTransaction[];
}

export interface SalonService {
  id: string;
  name: string;
  category: string;
  subcategory: string | null;
  durationMinutes: number;
  price: number;
  priceVariable: boolean;
  imageUrl: string | null;
  description: string | null;
  active: boolean;
}

export interface RecentTransactionRow extends GiftCardTransaction {
  cardNumber: string;
  qrToken: string;
  tierName: string;
  ownerName: string;
  ownerUsername: string;
}

export interface DashboardStats {
  totalCollected: number;
  totalFaceValueIssued: number;
  activeBalanceLiability: number;
  totalRedeemed: number;
  activeCardsCount: number;
  totalCardsCount: number;
  totalClientsCount: number;
  pendingInvitesCount: number;
  recentTransactions: RecentTransactionRow[];
}

export interface RewardTier {
  name: string;
  minPoints: number;
  perk: string;
}

export interface AppSettings {
  pointsPerBs: number;
  whatsapp: string;
  address: string;
  rewardTiers: RewardTier[];
}

export interface GiftCardPackRecord {
  id: string;
  tierName: string;
  faceValue: number;
  salePrice: number;
  theme: CardTheme;
  allowedCategory: string | null;
  badge: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

export type RewardItemType = 'SERVICE' | 'CREDIT' | 'PERK';

export interface RewardItem {
  id: string;
  name: string;
  description: string | null;
  pointsCost: number;
  rewardType: RewardItemType;
  creditValue: number;
  category: string | null;
  active: boolean;
  createdAt: string;
}

export type RewardRedemptionStatus = 'PENDING' | 'DELIVERED';

export interface RewardRedemption {
  id: string;
  userId: string;
  userName?: string;
  username?: string;
  rewardItemId: string;
  rewardName: string;
  pointsSpent: number;
  voucherCode: string;
  status: RewardRedemptionStatus;
  notes: string | null;
  createdAt: string;
}
