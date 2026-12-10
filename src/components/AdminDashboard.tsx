'use client';

import { useState } from 'react';
import {
  Award,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  LayoutDashboard,
  Link2,
  Pencil,
  Plus,
  PlusCircle,
  QrCode,
  RefreshCw,
  Scissors,
  Search,
  Settings,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  BRAND_CONFIG,
  getAllowedCategoryForTheme,
} from '@/config/brand';
import { calculateDiscountPercent, formatCurrency } from '@/domain/card-utils';
import type {
  AppSettings,
  CardTheme,
  DashboardStats,
  GiftCardDetails,
  GiftCardPackRecord,
  GiftInvite,
  RewardItem,
  RewardItemType,
  RewardRedemption,
  RewardTier,
  SalonService,
  User,
} from '@/domain/types';
import { GiftCardVisual } from '@/components/GiftCardVisual';
import { QrScanner } from '@/components/QrScanner';

export interface ClientSummary extends User {
  activeCardsCount: number;
  totalBalance: number;
}

interface AdminDashboardProps {
  initialStats: DashboardStats;
  initialCards: GiftCardDetails[];
  initialClients: ClientSummary[];
  initialServices: SalonService[];
  initialInvites: GiftInvite[];
  initialPacks: GiftCardPackRecord[];
  initialRewardItems: RewardItem[];
  initialRedemptions: RewardRedemption[];
  initialSettings: AppSettings;
}

type AdminTab =
  | 'resumen'
  | 'cobrar'
  | 'emitir'
  | 'tarjetas'
  | 'servicios'
  | 'configurar';

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-BO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function generateTempPassword(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ceci${num}`;
}

export function AdminDashboard({
  initialStats,
  initialCards,
  initialClients,
  initialServices,
  initialInvites,
  initialPacks,
  initialRewardItems,
  initialRedemptions,
  initialSettings,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('resumen');
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [cards, setCards] = useState<GiftCardDetails[]>(initialCards);
  const [clients, setClients] = useState<ClientSummary[]>(initialClients);
  const [services, setServices] = useState<SalonService[]>(initialServices);
  const [invites, setInvites] = useState<GiftInvite[]>(initialInvites);
  const [packs, setPacks] = useState<GiftCardPackRecord[]>(initialPacks);
  const [rewardItems, setRewardItems] =
    useState<RewardItem[]>(initialRewardItems);
  const [redemptions, setRedemptions] =
    useState<RewardRedemption[]>(initialRedemptions);
  const [settings, setSettings] = useState<AppSettings>(initialSettings);

  // Redeem / Cash register state
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [scannedCard, setScannedCard] = useState<GiftCardDetails | null>(null);
  const [redeemServiceId, setRedeemServiceId] = useState<string>('');
  const [redeemServiceName, setRedeemServiceName] = useState<string>('');
  const [redeemAmount, setRedeemAmount] = useState<string>('');
  const [redeemNotes, setRedeemNotes] = useState<string>('');
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemFeedback, setRedeemFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Issue Gift Card state
  const [clientMode, setClientMode] = useState<'new' | 'existing' | 'invite'>('new');
  const [selectedClientId, setSelectedClientId] = useState<string>(
    initialClients[0]?.id ?? '',
  );
  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPassword, setNewPassword] = useState('ceci2026');
  const [inviteSenderName, setInviteSenderName] = useState('');
  const [issueTierName, setIssueTierName] = useState<string>(
    BRAND_CONFIG.packs[1].tierName,
  );
  const [issueFaceValue, setIssueFaceValue] = useState<string>(
    String(BRAND_CONFIG.packs[1].faceValue),
  );
  const [issueSalePrice, setIssueSalePrice] = useState<string>(
    String(BRAND_CONFIG.packs[1].salePrice),
  );
  const [issueTheme, setIssueTheme] = useState<CardTheme>(
    BRAND_CONFIG.packs[1].theme,
  );
  const [issueRecipientName, setIssueRecipientName] = useState('');
  const [issueGiftMessage, setIssueGiftMessage] = useState('');
  const [issueLoading, setIssueLoading] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [issuedResult, setIssuedResult] = useState<{
    card: GiftCardDetails;
    createdCredentials?: { username: string; password: string };
  } | null>(null);
  const [createdInvite, setCreatedInvite] = useState<GiftInvite | null>(null);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);

  // Cards & Clients tab state
  const [searchFilter, setSearchFilter] = useState('');
  const [previewCard, setPreviewCard] = useState<GiftCardDetails | null>(null);
  const [topupCard, setTopupCard] = useState<GiftCardDetails | null>(null);
  const [topupFaceValue, setTopupFaceValue] = useState('250');
  const [topupSalePrice, setTopupSalePrice] = useState('240');
  const [topupNotes, setTopupNotes] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupError, setTopupError] = useState<string | null>(null);

  // Services tab state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcName, setSvcName] = useState('');
  const [svcCategory, setSvcCategory] = useState('Fisioterapia Estética');
  const [svcSubcategory, setSvcSubcategory] = useState('');
  const [svcDuration, setSvcDuration] = useState('60');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcPriceVariable, setSvcPriceVariable] = useState(false);
  const [svcImageUrl, setSvcImageUrl] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcSearch, setSvcSearch] = useState('');
  const [svcLoading, setSvcLoading] = useState(false);
  const [svcError, setSvcError] = useState<string | null>(null);

  // Configurar tab state
  const [configSubTab, setConfigSubTab] = useState<'packs' | 'rewards' | 'club'>(
    'packs',
  );
  const [editingPackId, setEditingPackId] = useState<string | null>(null);
  const [packTierName, setPackTierName] = useState('');
  const [packFaceValue, setPackFaceValue] = useState('300');
  const [packSalePrice, setPackSalePrice] = useState('255');
  const [packTheme, setPackTheme] = useState<CardTheme>('obsidian-gold');
  const [packBadge, setPackBadge] = useState('');
  const [packDesc, setPackDesc] = useState('');
  const [packLoading, setPackLoading] = useState(false);
  const [packFeedback, setPackFeedback] = useState<string | null>(null);

  const [editingRewardId, setEditingRewardId] = useState<string | null>(null);
  const [rewName, setRewName] = useState('');
  const [rewDesc, setRewDesc] = useState('');
  const [rewPointsCost, setRewPointsCost] = useState('100');
  const [rewType, setRewType] = useState<RewardItemType>('SERVICE');
  const [rewCreditValue, setRewCreditValue] = useState('0');
  const [rewCategory, setRewCategory] = useState('');
  const [rewLoading, setRewLoading] = useState(false);
  const [rewFeedback, setRewFeedback] = useState<string | null>(null);

  const [bsPerPointInput, setBsPerPointInput] = useState(
    String(
      initialSettings.pointsPerBs > 0
        ? Math.round((1 / initialSettings.pointsPerBs) * 100) / 100
        : 10,
    ),
  );
  const [whatsappInput, setWhatsappInput] = useState(initialSettings.whatsapp);
  const [addressInput, setAddressInput] = useState(initialSettings.address);
  const [tiersDraft, setTiersDraft] = useState<RewardTier[]>(
    initialSettings.rewardTiers,
  );
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  async function refreshAllData() {
    const [dashRes, cardsRes, clientsRes, svcRes, invRes, setRes, rewRes] =
      await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/gift-cards'),
        fetch('/api/clients'),
        fetch('/api/services'),
        fetch('/api/gift-invites'),
        fetch('/api/settings'),
        fetch('/api/rewards'),
      ]);

    if (dashRes.ok) {
      const d = (await dashRes.json()) as { stats: DashboardStats };
      setStats(d.stats);
    }
    if (cardsRes.ok) {
      const c = (await cardsRes.json()) as { giftCards: GiftCardDetails[] };
      setCards(c.giftCards);
    }
    if (clientsRes.ok) {
      const cl = (await clientsRes.json()) as { clients: ClientSummary[] };
      setClients(cl.clients);
    }
    if (svcRes.ok) {
      const s = (await svcRes.json()) as { services: SalonService[] };
      setServices(s.services);
    }
    if (invRes.ok) {
      const inv = (await invRes.json()) as { invites: GiftInvite[] };
      setInvites(inv.invites);
    }
    if (setRes.ok) {
      const st = (await setRes.json()) as {
        settings: AppSettings;
        packs: GiftCardPackRecord[];
      };
      setSettings(st.settings);
      setPacks(st.packs);
    }
    if (rewRes.ok) {
      const rw = (await rewRes.json()) as {
        rewardItems: RewardItem[];
        redemptions: RewardRedemption[];
      };
      setRewardItems(rw.rewardItems);
      setRedemptions(rw.redemptions);
    }
  }

  async function handleLookupCode(code: string) {
    setLookupError(null);
    setRedeemFeedback(null);
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/gift-cards/lookup?code=${encodeURIComponent(code)}`,
      );
      const data = (await res.json()) as {
        giftCard?: GiftCardDetails;
        error?: string;
      };
      if (!res.ok || !data.giftCard) {
        setScannedCard(null);
        setLookupError(data.error ?? 'Tarjeta no encontrada.');
      } else {
        setScannedCard(data.giftCard);
        setRedeemServiceId('');
        setRedeemServiceName('');
        setRedeemAmount('');
        setRedeemNotes('');
      }
    } catch {
      setLookupError('Error de conexión al buscar la tarjeta.');
    } finally {
      setLookupLoading(false);
    }
  }

  function handleSelectServiceForRedeem(serviceId: string) {
    setRedeemServiceId(serviceId);
    const found = services.find((s) => s.id === serviceId);
    if (found) {
      setRedeemServiceName(found.name);
      setRedeemAmount(
        found.priceVariable || found.price <= 0 ? '' : String(found.price),
      );
    }
  }

  async function handleRedeemSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!scannedCard) return;

    setRedeemFeedback(null);
    setRedeemLoading(true);
    try {
      const res = await fetch(`/api/gift-cards/${scannedCard.id}/redeem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(redeemAmount),
          serviceId: redeemServiceId || null,
          serviceName: redeemServiceName,
          notes: redeemNotes || null,
        }),
      });
      const data = (await res.json()) as {
        giftCard?: GiftCardDetails;
        error?: string;
      };

      if (!res.ok || !data.giftCard) {
        setRedeemFeedback({
          type: 'error',
          text: data.error ?? 'No se pudo procesar el cobro.',
        });
      } else {
        setScannedCard(data.giftCard);
        setRedeemFeedback({
          type: 'success',
          text: `Cobro exitoso. Nuevo saldo disponible: ${formatCurrency(data.giftCard.balance)}.`,
        });
        setRedeemServiceId('');
        setRedeemServiceName('');
        setRedeemAmount('');
        setRedeemNotes('');
        await refreshAllData();
      }
    } catch {
      setRedeemFeedback({
        type: 'error',
        text: 'Error de conexión al procesar el cobro.',
      });
    } finally {
      setRedeemLoading(false);
    }
  }

  function applyPackPreset(packId: string) {
    const pack = packs.find((p) => p.id === packId);
    if (!pack) return;
    setIssueTierName(pack.tierName);
    setIssueFaceValue(String(pack.faceValue));
    setIssueSalePrice(String(pack.salePrice));
    setIssueTheme(pack.theme);
  }

  async function handleIssueSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIssueError(null);
    setIssuedResult(null);
    setCreatedInvite(null);
    setCopiedWhatsapp(false);
    setIssueLoading(true);

    try {
      if (clientMode === 'invite') {
        const invRes = await fetch('/api/gift-invites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tierName: issueTierName,
            theme: issueTheme,
            faceValue: Number(issueFaceValue),
            salePrice: Number(issueSalePrice),
            senderName: inviteSenderName.trim() || null,
            recipientName: issueRecipientName.trim() || null,
            giftMessage: issueGiftMessage.trim() || null,
          }),
        });
        const invData = (await invRes.json()) as {
          invite?: GiftInvite;
          error?: string;
        };

        if (!invRes.ok || !invData.invite) {
          setIssueError(
            invData.error ?? 'No se pudo crear el enlace de regalo.',
          );
          setIssueLoading(false);
          return;
        }

        setCreatedInvite(invData.invite);
        setInviteSenderName('');
        setIssueRecipientName('');
        setIssueGiftMessage('');
        await refreshAllData();
        setIssueLoading(false);
        return;
      }

      let targetUserId = selectedClientId;
      let createdCredentials: { username: string; password: string } | undefined;

      if (clientMode === 'new') {
        const clientRes = await fetch('/api/clients', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: newFullName,
            username: newUsername,
            phone: newPhone || null,
            password: newPassword,
          }),
        });
        const clientData = (await clientRes.json()) as {
          client?: User;
          error?: string;
        };

        if (!clientRes.ok || !clientData.client) {
          setIssueError(
            clientData.error ?? 'No se pudo crear la cuenta del cliente.',
          );
          setIssueLoading(false);
          return;
        }
        targetUserId = clientData.client.id;
        createdCredentials = {
          username: clientData.client.username,
          password: newPassword,
        };
      }

      if (!targetUserId) {
        setIssueError('Seleccione o cree un cliente para emitir la tarjeta.');
        setIssueLoading(false);
        return;
      }

      const cardRes = await fetch('/api/gift-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: targetUserId,
          tierName: issueTierName,
          theme: issueTheme,
          faceValue: Number(issueFaceValue),
          salePrice: Number(issueSalePrice),
          recipientName:
            issueRecipientName.trim() ||
            (clientMode === 'new' ? newFullName.trim() : undefined),
          giftMessage: issueGiftMessage.trim() || null,
        }),
      });
      const cardData = (await cardRes.json()) as {
        giftCard?: GiftCardDetails;
        error?: string;
      };

      if (!cardRes.ok || !cardData.giftCard) {
        setIssueError(cardData.error ?? 'No se pudo emitir la Gift Card.');
        setIssueLoading(false);
        return;
      }

      setIssuedResult({
        card: cardData.giftCard,
        createdCredentials,
      });

      if (clientMode === 'new') {
        setNewFullName('');
        setNewUsername('');
        setNewPhone('');
        setNewPassword(generateTempPassword());
      }
      setIssueRecipientName('');
      setIssueGiftMessage('');

      await refreshAllData();
    } catch {
      setIssueError('Error de conexión al emitir la Gift Card.');
    } finally {
      setIssueLoading(false);
    }
  }

  function buildInviteUrl(token: string): string {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/regalo/${token}`;
  }

  function handleCopyInviteLink(invite: GiftInvite, asWhatsappMessage: boolean) {
    const url = buildInviteUrl(invite.token);
    const text = asWhatsappMessage
      ? [
          `✨ *${BRAND_CONFIG.fullName}* ✨`,
          invite.senderName
            ? `¡*${invite.senderName}* te envió una *${invite.tierName}* de regalo!`
            : `¡Te enviaron una *${invite.tierName}* de regalo!`,
          `Saldo incluido para servicios: *${formatCurrency(invite.faceValue)}*`,
          invite.giftMessage ? `Mensaje: "${invite.giftMessage}"` : null,
          '',
          `Abre este enlace único para crear tu usuario y activar tu tarjeta:`,
          url,
        ]
          .filter(Boolean)
          .join('\n')
      : url;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedInviteId(asWhatsappMessage ? `wa-${invite.id}` : invite.id);
      setTimeout(() => setCopiedInviteId(null), 3000);
    });
  }

  async function handleCancelInvite(invite: GiftInvite) {
    const res = await fetch(`/api/gift-invites/${invite.id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await refreshAllData();
    }
  }

  function handleCopyWhatsappAccess() {
    if (!issuedResult) return;
    const { card, createdCredentials } = issuedResult;
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const lines = [
      `✨ *${BRAND_CONFIG.fullName}* ✨`,
      `¡Tu *${card.tierName}* está lista!`,
      `Saldo disponible para servicios: *${formatCurrency(card.balance)}*`,
      `Código QR: *${card.qrToken}*`,
      '',
      createdCredentials
        ? `Ingresa aquí: ${origin}/login\nUsuario: *${createdCredentials.username}*\nContraseña: *${createdCredentials.password}*`
        : `Ingresa a tu cuenta en: ${origin}/login (usuario: *${card.owner.username}*)`,
    ];
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopiedWhatsapp(true);
      setTimeout(() => setCopiedWhatsapp(false), 3000);
    });
  }

  async function handleToggleStatus(card: GiftCardDetails) {
    const nextStatus = card.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    const res = await fetch(`/api/gift-cards/${card.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshAllData();
    }
  }

  async function handleTopupSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!topupCard) return;
    setTopupError(null);
    setTopupLoading(true);
    try {
      const res = await fetch(`/api/gift-cards/${topupCard.id}/topup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          faceValue: Number(topupFaceValue),
          salePrice: Number(topupSalePrice),
          notes: topupNotes || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setTopupError(data.error ?? 'No se pudo recargar la tarjeta.');
      } else {
        setTopupCard(null);
        setTopupNotes('');
        await refreshAllData();
      }
    } catch {
      setTopupError('Error de conexión al recargar.');
    } finally {
      setTopupLoading(false);
    }
  }

  function resetServiceForm() {
    setEditingServiceId(null);
    setSvcName('');
    setSvcSubcategory('');
    setSvcDuration('60');
    setSvcPrice('');
    setSvcPriceVariable(false);
    setSvcImageUrl('');
    setSvcDesc('');
    setSvcError(null);
  }

  function startEditService(svc: SalonService) {
    setEditingServiceId(svc.id);
    setSvcName(svc.name);
    setSvcCategory(svc.category);
    setSvcSubcategory(svc.subcategory ?? '');
    setSvcDuration(String(svc.durationMinutes));
    setSvcPrice(svc.priceVariable || svc.price <= 0 ? '' : String(svc.price));
    setSvcPriceVariable(svc.priceVariable || svc.price <= 0);
    setSvcImageUrl(svc.imageUrl ?? '');
    setSvcDesc(svc.description ?? '');
    setSvcError(null);
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    setSvcError(null);
    setSvcLoading(true);
    try {
      const url = editingServiceId
        ? `/api/services/${editingServiceId}`
        : '/api/services';
      const method = editingServiceId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: svcName,
          category: svcCategory,
          subcategory: svcSubcategory.trim() || null,
          durationMinutes: Number(svcDuration),
          price: svcPriceVariable ? 0 : Number(svcPrice),
          priceVariable: svcPriceVariable,
          imageUrl: svcImageUrl.trim() || null,
          description: svcDesc || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSvcError(data.error ?? 'No se pudo guardar el servicio.');
      } else {
        resetServiceForm();
        await refreshAllData();
      }
    } catch {
      setSvcError('Error de conexión al guardar el servicio.');
    } finally {
      setSvcLoading(false);
    }
  }

  async function handleDeleteService(id: string) {
    setSvcError(null);
    const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingServiceId === id) resetServiceForm();
      await refreshAllData();
    }
  }

  function resetPackForm() {
    setEditingPackId(null);
    setPackTierName('');
    setPackFaceValue('300');
    setPackSalePrice('255');
    setPackTheme('obsidian-gold');
    setPackBadge('');
    setPackDesc('');
    setPackFeedback(null);
  }

  function startEditPack(pack: GiftCardPackRecord) {
    setEditingPackId(pack.id);
    setPackTierName(pack.tierName);
    setPackFaceValue(String(pack.faceValue));
    setPackSalePrice(String(pack.salePrice));
    setPackTheme(pack.theme);
    setPackBadge(pack.badge);
    setPackDesc(pack.description);
    setPackFeedback(null);
  }

  async function handleSavePack(e: React.FormEvent) {
    e.preventDefault();
    setPackFeedback(null);
    setPackLoading(true);
    try {
      const url = editingPackId ? `/api/packs/${editingPackId}` : '/api/packs';
      const method = editingPackId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tierName: packTierName,
          faceValue: Number(packFaceValue),
          salePrice: Number(packSalePrice),
          theme: packTheme,
          badge: packBadge,
          description: packDesc,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPackFeedback(data.error ?? 'No se pudo guardar el pack.');
      } else {
        resetPackForm();
        setPackFeedback('Pack guardado correctamente.');
        await refreshAllData();
      }
    } catch {
      setPackFeedback('Error de conexión al guardar el pack.');
    } finally {
      setPackLoading(false);
    }
  }

  async function handleDeletePack(id: string) {
    const res = await fetch(`/api/packs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingPackId === id) resetPackForm();
      await refreshAllData();
    }
  }

  function resetRewardForm() {
    setEditingRewardId(null);
    setRewName('');
    setRewDesc('');
    setRewPointsCost('100');
    setRewType('SERVICE');
    setRewCreditValue('0');
    setRewCategory('');
    setRewFeedback(null);
  }

  function startEditReward(item: RewardItem) {
    setEditingRewardId(item.id);
    setRewName(item.name);
    setRewDesc(item.description ?? '');
    setRewPointsCost(String(item.pointsCost));
    setRewType(item.rewardType);
    setRewCreditValue(String(item.creditValue));
    setRewCategory(item.category ?? '');
    setRewFeedback(null);
  }

  async function handleSaveReward(e: React.FormEvent) {
    e.preventDefault();
    setRewFeedback(null);
    setRewLoading(true);
    try {
      const url = editingRewardId
        ? `/api/rewards/${editingRewardId}`
        : '/api/rewards';
      const method = editingRewardId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: rewName,
          description: rewDesc || null,
          pointsCost: Number(rewPointsCost),
          rewardType: rewType,
          creditValue: Number(rewCreditValue),
          category: rewCategory.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setRewFeedback(data.error ?? 'No se pudo guardar el premio.');
      } else {
        resetRewardForm();
        setRewFeedback('Premio guardado en la Tienda de Puntos.');
        await refreshAllData();
      }
    } catch {
      setRewFeedback('Error de conexión al guardar el premio.');
    } finally {
      setRewLoading(false);
    }
  }

  async function handleDeleteReward(id: string) {
    const res = await fetch(`/api/rewards/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingRewardId === id) resetRewardForm();
      await refreshAllData();
    }
  }

  async function handleToggleRedemption(
    id: string,
    nextStatus: 'PENDING' | 'DELIVERED',
  ) {
    const res = await fetch(`/api/rewards/redemptions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshAllData();
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettingsFeedback(null);
    const bs = Number(bsPerPointInput);
    if (!Number.isFinite(bs) || bs <= 0) {
      setSettingsFeedback({
        type: 'error',
        text: 'El monto en Bs por cada punto debe ser mayor a 0.',
      });
      return;
    }

    setSettingsSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pointsPerBs: 1 / bs,
          whatsapp: whatsappInput,
          address: addressInput,
          rewardTiers: tiersDraft,
        }),
      });
      const data = (await res.json()) as {
        settings?: AppSettings;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        setSettingsFeedback({
          type: 'error',
          text: data.error ?? 'No se pudo guardar la configuración.',
        });
      } else {
        setSettings(data.settings);
        setTiersDraft(data.settings.rewardTiers);
        setSettingsFeedback({
          type: 'success',
          text: 'Configuración del Club y Estudio actualizada.',
        });
      }
    } catch {
      setSettingsFeedback({
        type: 'error',
        text: 'Error de conexión al guardar la configuración.',
      });
    } finally {
      setSettingsSaving(false);
    }
  }

  const filteredCards = cards.filter((c) => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      c.qrToken.toLowerCase().includes(q) ||
      c.cardNumber.toLowerCase().includes(q) ||
      c.owner.fullName.toLowerCase().includes(q) ||
      c.owner.username.toLowerCase().includes(q) ||
      c.tierName.toLowerCase().includes(q)
    );
  });

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'resumen',
      label: 'Resumen',
      icon: <LayoutDashboard className="h-3.5 w-3.5" />,
    },
    {
      id: 'cobrar',
      label: 'Cobrar (QR)',
      icon: <QrCode className="h-3.5 w-3.5" />,
    },
    {
      id: 'emitir',
      label: 'Emitir Gift Card',
      icon: <PlusCircle className="h-3.5 w-3.5" />,
    },
    {
      id: 'tarjetas',
      label: 'Tarjetas y Clientes',
      icon: <CreditCard className="h-3.5 w-3.5" />,
    },
    {
      id: 'servicios',
      label: 'Servicios',
      icon: <Scissors className="h-3.5 w-3.5" />,
    },
    {
      id: 'configurar',
      label: 'Configurar',
      icon: <Settings className="h-3.5 w-3.5" />,
    },
  ];

  const inputClass =
    'w-full rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] px-3 py-2 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none';

  return (
    <main className="obsidian-atelier mx-auto max-w-6xl space-y-7 px-4 pb-24 pt-7 sm:px-6">
      {/* Header & Tabs */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#d0ae72]/20 pb-5 lg:flex-row lg:items-center">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#d0ae72]">
            Gestión de Recepción
          </span>
          <h1 className="font-serif-display mt-1 text-3xl font-normal text-[#f5efe6] sm:text-4xl">
            Panel de <em className="italic text-[#e7ca92]">Gift Cards</em> &amp;
            Recompensas
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-all ${
                activeTab === tab.id
                  ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                  : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60 hover:text-[#f5efe6]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: RESUMEN */}
      {activeTab === 'resumen' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5">
              <div className="flex items-center justify-between text-[#a89e90]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Total recaudado
                </span>
                <Wallet className="h-4 w-4 text-[#d0ae72]" />
              </div>
              <p className="font-serif-display mt-2 text-3xl font-normal text-[#e7ca92]">
                {formatCurrency(stats.totalCollected)}
              </p>
              <p className="mt-1 text-xs text-[#a89e90]">
                Emitido nominal: {formatCurrency(stats.totalFaceValueIssued)}
              </p>
            </div>

            <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5">
              <div className="flex items-center justify-between text-[#a89e90]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Saldo en circulación
                </span>
                <CreditCard className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="font-serif-display mt-2 text-3xl font-normal text-[#f5efe6]">
                {formatCurrency(stats.activeBalanceLiability)}
              </p>
              <p className="mt-1 text-xs text-[#a89e90]">
                Pendiente por canjear en servicios
              </p>
            </div>

            <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5">
              <div className="flex items-center justify-between text-[#a89e90]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Total canjeado
                </span>
                <Sparkles className="h-4 w-4 text-rose-400" />
              </div>
              <p className="font-serif-display mt-2 text-3xl font-normal text-[#f5efe6]">
                {formatCurrency(stats.totalRedeemed)}
              </p>
              <p className="mt-1 text-xs text-[#a89e90]">
                Consumos realizados con QR
              </p>
            </div>

            <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5">
              <div className="flex items-center justify-between text-[#a89e90]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Tarjetas / Clientas
                </span>
                <Users className="h-4 w-4 text-[#d0ae72]" />
              </div>
              <p className="font-serif-display mt-2 text-3xl font-normal text-[#f5efe6]">
                {stats.activeCardsCount} / {stats.totalClientsCount}
              </p>
              <p className="mt-1 text-xs text-[#a89e90]">
                {stats.totalCardsCount} tarjetas · {stats.pendingInvitesCount} links por activar
              </p>
            </div>
          </div>

          {/* Quick Actions Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#d0ae72]/35 bg-gradient-to-r from-[#1b1712] via-[#141210] to-[#1b1712] p-6">
            <div>
              <h2 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                ¿Atendiendo en recepción?
              </h2>
              <p className="text-xs text-[#a89e90]">
                Escanea el QR de una clienta para cobrar un servicio o emite una nueva tarjeta o link de regalo.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('cobrar')}
                className="inline-flex items-center gap-2 rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0b0a09] hover:bg-[#e7ca92]"
              >
                <QrCode className="h-4 w-4" />
                Cobrar con QR
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('emitir')}
                className="inline-flex items-center gap-2 rounded-sm border border-[#d0ae72]/45 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#e7ca92] hover:bg-[#d0ae72]/10"
              >
                <Plus className="h-4 w-4" />
                Emitir Gift Card
              </button>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6">
            <h3 className="font-serif-display mb-4 text-2xl font-normal text-[#f5efe6]">
              Movimientos recientes
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#d0ae72]/20 text-[10px] uppercase tracking-[0.2em] text-[#a89e90]">
                    <th className="pb-3 pr-4">Clienta</th>
                    <th className="pb-3 pr-4">Tarjeta / QR</th>
                    <th className="pb-3 pr-4">Concepto</th>
                    <th className="pb-3 pr-4">Monto</th>
                    <th className="pb-3 pr-4">Saldo</th>
                    <th className="pb-3">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {stats.recentTransactions.map((tx) => {
                    const isCredit = tx.type !== 'REDEEM';
                    return (
                      <tr key={tx.id} className="text-xs">
                        <td className="py-3.5 pr-4 font-medium text-[#f5efe6]">
                          {tx.ownerName}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-[#d0ae72]">
                          {tx.qrToken}
                        </td>
                        <td className="py-3.5 pr-4 text-[#a89e90]">
                          {tx.serviceName}
                        </td>
                        <td
                          className={`py-3.5 pr-4 font-semibold ${
                            isCredit ? 'text-emerald-400' : 'text-rose-300'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="py-3.5 pr-4 text-[#f5efe6]">
                          {formatCurrency(tx.balanceAfter)}
                        </td>
                        <td className="py-3.5 text-stone-500">
                          {formatDate(tx.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COBRAR (QR / CAJA) */}
      {activeTab === 'cobrar' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <QrScanner onDetect={handleLookupCode} loading={lookupLoading} />

            {/* Quick pick active cards for fast counter lookup */}
            {cards.filter((c) => c.status === 'ACTIVE').length > 0 && (
              <div className="rounded-xl border border-[#d0ae72]/20 bg-[#141210] p-4">
                <span className="mb-2.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a89e90]">
                  Acceso rápido (tarjetas activas)
                </span>
                <div className="flex flex-wrap gap-2">
                  {cards
                    .filter((c) => c.status === 'ACTIVE')
                    .slice(0, 6)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => void handleLookupCode(c.qrToken)}
                        className="rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] px-3 py-1.5 text-xs font-medium text-[#f5efe6] transition-colors hover:border-[#d0ae72]"
                      >
                        {c.owner.fullName} ·{' '}
                        <span className="font-mono text-[#d0ae72]">{c.qrToken}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {lookupError && (
              <div className="rounded-sm border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
                {lookupError}
              </div>
            )}

            {scannedCard && (() => {
              const scannedAllowedCategory =
                scannedCard.allowedCategory ??
                getAllowedCategoryForTheme(scannedCard.theme);
              const compatibleServices = scannedAllowedCategory
                ? services.filter(
                    (svc) =>
                      svc.category.trim().toLowerCase() ===
                      scannedAllowedCategory.trim().toLowerCase(),
                  )
                : services;
              const incompatibleServices = scannedAllowedCategory
                ? services.filter(
                    (svc) =>
                      svc.category.trim().toLowerCase() !==
                      scannedAllowedCategory.trim().toLowerCase(),
                  )
                : [];

              return (
              <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5">
                <div className="mb-4 flex items-center justify-between border-b border-[#d0ae72]/20 pb-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d0ae72]">
                      Titular verificada
                    </span>
                    <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                      {scannedCard.owner.fullName}
                    </h3>
                    <p className="text-xs text-[#a89e90]">
                      @{scannedCard.owner.username} · {scannedCard.owner.rewardPoints} pts
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#a89e90]">
                      Saldo actual
                    </span>
                    <span className="font-serif-display text-2xl font-medium text-emerald-400">
                      {formatCurrency(scannedCard.balance)}
                    </span>
                  </div>
                </div>

                {scannedAllowedCategory ? (
                  <div className="mb-4 rounded-sm border border-amber-500/40 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-200">
                    <strong className="font-semibold">
                      Tarjeta exclusiva para: {scannedAllowedCategory}
                    </strong>{' '}
                    — Solo se pueden cobrar servicios de esta categoría.
                  </div>
                ) : (
                  <div className="mb-4 inline-flex items-center gap-1.5 rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-3 py-1 text-[11px] font-medium text-[#e7ca92]">
                    Uso general · Válida en todos los servicios
                  </div>
                )}

                {redeemFeedback && (
                  <div
                    className={`mb-4 flex items-center gap-2 rounded-sm border px-3.5 py-2.5 text-xs font-semibold ${
                      redeemFeedback.type === 'success'
                        ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
                        : 'border-rose-500/40 bg-rose-950/50 text-rose-200'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{redeemFeedback.text}</span>
                  </div>
                )}

                <form onSubmit={handleRedeemSubmit} className="space-y-3.5">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      {scannedAllowedCategory
                        ? `Elegir servicio de ${scannedAllowedCategory} (obligatorio)`
                        : 'Elegir servicio del catálogo (opcional)'}
                    </label>
                    <select
                      value={redeemServiceId}
                      required={Boolean(scannedAllowedCategory)}
                      onChange={(e) =>
                        handleSelectServiceForRedeem(e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">
                        {scannedAllowedCategory
                          ? `-- Seleccionar servicio de ${scannedAllowedCategory} --`
                          : '-- Seleccionar servicio o ingresar manual --'}
                      </option>
                      {compatibleServices.map((svc) => (
                        <option key={svc.id} value={svc.id}>
                          {svc.name} (
                          {!svc.priceVariable && svc.price > 0
                            ? `Ref. ${formatCurrency(svc.price)}`
                            : 'Ingresar monto'}
                          )
                        </option>
                      ))}
                      {incompatibleServices.length > 0 && (
                        <optgroup label="No válidos para esta tarjeta">
                          {incompatibleServices.map((svc) => (
                            <option key={svc.id} value={svc.id} disabled>
                              {svc.name} (No aplica · {svc.category})
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                        Concepto / Servicio
                      </label>
                      <input
                        type="text"
                        required
                        readOnly={Boolean(scannedAllowedCategory)}
                        value={redeemServiceName}
                        onChange={(e) => setRedeemServiceName(e.target.value)}
                        placeholder={
                          scannedAllowedCategory
                            ? `Selecciona un servicio de ${scannedAllowedCategory}`
                            : 'Ej. Limpieza Facial'
                        }
                        className={`${inputClass} ${
                          scannedAllowedCategory ? 'opacity-80' : ''
                        }`}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                        Monto a cobrar (Bs · editable)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        required
                        value={redeemAmount}
                        onChange={(e) => setRedeemAmount(e.target.value)}
                        placeholder="Ingresa el monto final"
                        className={`${inputClass} font-bold text-[#e7ca92]`}
                      />
                      <p className="mt-1 text-[10px] text-[#a89e90]">
                        Siempre editable según costo actual de insumos y diseño.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Nota (opcional)
                    </label>
                    <input
                      type="text"
                      value={redeemNotes}
                      onChange={(e) => setRedeemNotes(e.target.value)}
                      placeholder="Especialista o detalle de atención"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={
                      redeemLoading || scannedCard.status !== 'ACTIVE'
                    }
                    className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] shadow-sm transition-colors hover:bg-[#e7ca92] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {redeemLoading
                      ? 'Procesando cobro...'
                      : `Descontar ${redeemAmount ? formatCurrency(Number(redeemAmount)) : 'saldo'}`}
                  </button>
                </form>
              </div>
              );
            })()}
          </div>

          {/* Right column: Card visual preview */}
          <div className="lg:col-span-6">
            {scannedCard ? (
              <div className="flex flex-col items-center rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6">
                <GiftCardVisual
                  cardNumber={scannedCard.cardNumber}
                  qrToken={scannedCard.qrToken}
                  tierName={scannedCard.tierName}
                  theme={scannedCard.theme}
                  allowedCategory={
                    scannedCard.allowedCategory ??
                    getAllowedCategoryForTheme(scannedCard.theme)
                  }
                  holderName={
                    scannedCard.recipientName || scannedCard.owner.fullName
                  }
                  balance={scannedCard.balance}
                  faceValue={scannedCard.faceValue}
                  status={scannedCard.status}
                  giftMessage={scannedCard.giftMessage}
                />
              </div>
            ) : (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d0ae72]/25 bg-[#141210]/60 p-8 text-center">
                <QrCode className="h-12 w-12 text-[#d0ae72]/40" />
                <h3 className="font-serif-display mt-3 text-2xl font-normal text-[#f5efe6]">
                  Esperando lectura de tarjeta
                </h3>
                <p className="mt-1 max-w-xs text-xs text-[#a89e90]">
                  Escanea el QR de la clienta o selecciona una tarjeta activa para visualizar su saldo y registrar el consumo.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: EMITIR GIFT CARD */}
      {activeTab === 'emitir' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleIssueSubmit}
            className="space-y-6 rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6 lg:col-span-7"
          >
            <div>
              <h2 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                1. Datos de la clienta / acceso
              </h2>
              <p className="text-xs text-[#a89e90]">
                Genera su usuario y contraseña o crea un enlace de regalo de un solo uso.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setClientMode('new')}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                    clientMode === 'new'
                      ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                      : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90] hover:border-[#d0ae72]/60'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Nuevo cliente
                </button>
                <button
                  type="button"
                  onClick={() => setClientMode('existing')}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                    clientMode === 'existing'
                      ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                      : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90] hover:border-[#d0ae72]/60'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  Cliente existente ({clients.length})
                </button>
                <button
                  type="button"
                  onClick={() => setClientMode('invite')}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                    clientMode === 'invite'
                      ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                      : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#a89e90] hover:border-[#d0ae72]/60'
                  }`}
                >
                  <Gift className="h-3.5 w-3.5" />
                  Link de regalo (1 uso)
                </button>
              </div>
            </div>

            {clientMode === 'invite' ? (
              <div className="space-y-3 rounded-lg border border-[#d0ae72]/30 bg-[#0b0a09] p-4">
                <p className="text-xs leading-relaxed text-[#a89e90]">
                  Ideal para regalos: se genera un <strong className="text-[#f5efe6]">enlace de un solo uso</strong>. Quien reciba el regalo abrirá el link, elegirá su propio usuario y contraseña, y su tarjeta quedará activa al instante.
                </p>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    De parte de (quien compra o regala, opcional)
                  </label>
                  <input
                    type="text"
                    value={inviteSenderName}
                    onChange={(e) => setInviteSenderName(e.target.value)}
                    placeholder="Ej. Andrea Morales"
                    className={inputClass}
                  />
                </div>
              </div>
            ) : clientMode === 'new' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="Ej. Valeria Rojas"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+591 7..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Usuario de acceso
                  </label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="ej. valeria.rojas"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Contraseña inicial
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                    <button
                      type="button"
                      onClick={() => setNewPassword(generateTempPassword())}
                      title="Generar contraseña"
                      className="rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] px-2.5 text-[#d0ae72] hover:border-[#d0ae72]"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Seleccionar cliente
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className={inputClass}
                >
                  {clients.map((cl) => (
                    <option key={cl.id} value={cl.id}>
                      {cl.fullName} (@{cl.username})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Section 2: Card Pack & Pricing */}
            <div className="border-t border-[#d0ae72]/20 pt-5">
              <h2 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                2. Valor de la Gift Card y precio de venta
              </h2>

              <div className="mt-3 space-y-2.5">
                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Generales (todos los servicios)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {packs
                      .filter((p) => p.active && !p.allowedCategory)
                      .map((pack) => (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => applyPackPreset(pack.id)}
                          className={`rounded-sm border px-3 py-1.5 text-left text-xs transition-colors ${
                            Number(issueFaceValue) === pack.faceValue &&
                            Number(issueSalePrice) === pack.salePrice &&
                            issueTheme === pack.theme
                              ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                              : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#f5efe6] hover:border-[#d0ae72]'
                          }`}
                        >
                          <span className="block font-semibold">{pack.tierName}</span>
                          <span className="opacity-85">
                            Saldo {pack.faceValue} Bs · Cobra {pack.salePrice} Bs
                          </span>
                        </button>
                      ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d0ae72]">
                    Por servicio (uso exclusivo · mayor descuento)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {packs
                      .filter((p) => p.active && Boolean(p.allowedCategory))
                      .map((pack) => (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => applyPackPreset(pack.id)}
                          className={`rounded-sm border px-3 py-1.5 text-left text-xs transition-colors ${
                            Number(issueFaceValue) === pack.faceValue &&
                            Number(issueSalePrice) === pack.salePrice &&
                            issueTheme === pack.theme
                              ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                              : 'border-[#d0ae72]/25 bg-[#0b0a09] text-[#f5efe6] hover:border-[#d0ae72]'
                          }`}
                        >
                          <span className="block font-semibold">{pack.tierName}</span>
                          <span className="opacity-85">
                            Saldo {pack.faceValue} Bs · Cobra {pack.salePrice} Bs
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Nombre de tarjeta
                  </label>
                  <input
                    type="text"
                    required
                    value={issueTierName}
                    onChange={(e) => setIssueTierName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Saldo en servicios (Bs)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={issueFaceValue}
                    onChange={(e) => setIssueFaceValue(e.target.value)}
                    className={`${inputClass} font-bold`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Precio cobrado (Bs)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={issueSalePrice}
                    onChange={(e) => setIssueSalePrice(e.target.value)}
                    className={`${inputClass} font-bold text-[#e7ca92]`}
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Nombre impreso en tarjeta (opcional)
                  </label>
                  <input
                    type="text"
                    value={issueRecipientName}
                    onChange={(e) => setIssueRecipientName(e.target.value)}
                    placeholder="Si es regalo, nombre de quien recibe"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Diseño visual ·{' '}
                    <span className="text-[#e7ca92]">
                      {BRAND_CONFIG.themes.find((t) => t.id === issueTheme)?.label}
                    </span>
                  </label>
                  <div className="space-y-2 rounded-sm border border-white/10 bg-[#0b0a09]/60 p-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#a89e90]">
                        Clásicas:
                      </span>
                      {BRAND_CONFIG.themes
                        .filter((t) => t.group === 'signature')
                        .map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setIssueTheme(t.id)}
                            title={`${t.label} (${t.serviceContext})`}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all ${
                              issueTheme === t.id
                                ? 'border-[#e7ca92] bg-[#d0ae72]/15 text-[#f5efe6]'
                                : 'border-white/10 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/40 hover:text-[#f5efe6]'
                            }`}
                          >
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br ${t.swatchClass}`}
                            />
                            <span>{t.label}</span>
                          </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#d0ae72]">
                        Por servicio:
                      </span>
                      {BRAND_CONFIG.themes
                        .filter((t) => t.group === 'service')
                        .map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setIssueTheme(t.id)}
                            title={`${t.label} — ${t.serviceContext}`}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all ${
                              issueTheme === t.id
                                ? 'border-[#e7ca92] bg-[#d0ae72]/15 text-[#f5efe6]'
                                : 'border-white/10 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/40 hover:text-[#f5efe6]'
                            }`}
                          >
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br ${t.swatchClass}`}
                            />
                            <span>{t.shortTag}</span>
                          </button>
                        ))}
                    </div>
                    <p className="text-[10px] text-[#a89e90]">
                      {getAllowedCategoryForTheme(issueTheme) ? (
                        <>
                          Regla:{' '}
                          <span className="font-semibold text-amber-200">
                            Solo válida en servicios de{' '}
                            {getAllowedCategoryForTheme(issueTheme)}
                          </span>{' '}
                          · Ahorro:{' '}
                          <span className="text-emerald-400">
                            {calculateDiscountPercent(
                              Number(issueFaceValue) || 0,
                              Number(issueSalePrice) || 0,
                            )}
                            %
                          </span>
                        </>
                      ) : (
                        <>
                          Regla:{' '}
                          <span className="text-[#f5efe6]">
                            Uso general (válida en todos los servicios)
                          </span>{' '}
                          · Ahorro:{' '}
                          <span className="text-emerald-400">
                            {calculateDiscountPercent(
                              Number(issueFaceValue) || 0,
                              Number(issueSalePrice) || 0,
                            )}
                            %
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Dedicatoria (opcional)
                </label>
                <input
                  type="text"
                  value={issueGiftMessage}
                  onChange={(e) => setIssueGiftMessage(e.target.value)}
                  placeholder="Ej. ¡Feliz cumpleaños! Disfruta tu día de spa."
                  className={inputClass}
                />
              </div>
            </div>

            {issueError && (
              <div className="rounded-sm border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-medium text-rose-200">
                {issueError}
              </div>
            )}

            <button
              type="submit"
              disabled={issueLoading}
              className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0b0a09] shadow-sm transition-colors hover:bg-[#e7ca92] disabled:opacity-60"
            >
              {issueLoading
                ? 'Procesando...'
                : clientMode === 'invite'
                  ? 'Generar link de regalo único'
                  : 'Emitir Gift Card y generar QR'}
            </button>
          </form>

          {/* Right column: Live preview & newly issued result */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5">
              <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d0ae72]">
                Vista previa de la tarjeta
              </span>
              <GiftCardVisual
                cardNumber={
                  issuedResult?.card.cardNumber ?? '5892 •••• •••• ••••'
                }
                qrToken={
                  issuedResult?.card.qrToken ??
                  createdInvite?.token ??
                  'CECI-NUEVA-CARD'
                }
                tierName={issueTierName || 'Gift Card Ceci Beauty Studio'}
                theme={issueTheme}
                allowedCategory={getAllowedCategoryForTheme(issueTheme)}
                holderName={
                  issueRecipientName.trim() ||
                  (clientMode === 'invite'
                    ? 'DESTINATARIO DEL REGALO'
                    : clientMode === 'new'
                      ? newFullName.trim() || 'NOMBRE CLIENTA'
                      : clients.find((c) => c.id === selectedClientId)
                          ?.fullName || 'NOMBRE CLIENTA')
                }
                balance={Number(issueFaceValue) || 0}
                faceValue={Number(issueFaceValue) || 0}
                giftMessage={issueGiftMessage || null}
              />
            </div>

            {createdInvite && (
              <div className="rounded-xl border border-[#d0ae72]/45 bg-[#1b1815] p-5">
                <div className="flex items-center gap-2 text-[#e7ca92]">
                  <Gift className="h-5 w-5" />
                  <h3 className="font-serif-display text-xl font-normal">
                    ¡Enlace de regalo de un solo uso listo!
                  </h3>
                </div>
                <p className="mt-2 text-xs text-[#a89e90]">
                  Saldo: <strong className="text-[#f5efe6]">{formatCurrency(createdInvite.faceValue)}</strong>{' '}
                  (cobrado: {formatCurrency(createdInvite.salePrice)}). Solo puede canjearse una vez.
                </p>

                <div className="mt-3 rounded-sm border border-[#d0ae72]/25 bg-[#0b0a09] px-3 py-2 font-mono text-xs break-all text-[#e7ca92]">
                  {buildInviteUrl(createdInvite.token)}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyInviteLink(createdInvite, false)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#d0ae72]/40 bg-[#0b0a09] px-3 py-2.5 text-xs font-medium text-[#f5efe6] hover:border-[#d0ae72]"
                  >
                    {copiedInviteId === createdInvite.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ¡Enlace copiado!
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5 text-[#d0ae72]" />
                        Copiar enlace
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyInviteLink(createdInvite, true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-emerald-700 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-600"
                  >
                    {copiedInviteId === `wa-${createdInvite.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        ¡Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Para WhatsApp
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {issuedResult && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-5">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <h3 className="font-serif-display text-xl font-normal">
                    ¡Tarjeta emitida con éxito!
                  </h3>
                </div>
                <div className="mt-3 space-y-1 text-xs text-emerald-100">
                  <p>
                    Titular: <strong>{issuedResult.card.owner.fullName}</strong>
                  </p>
                  <p>
                    Código QR:{' '}
                    <strong className="font-mono text-[#e7ca92]">
                      {issuedResult.card.qrToken}
                    </strong>
                  </p>
                  <p>
                    Saldo acreditado:{' '}
                    <strong>{formatCurrency(issuedResult.card.balance)}</strong>
                  </p>
                  {issuedResult.createdCredentials && (
                    <p className="pt-1 font-mono">
                      Usuario: <strong>{issuedResult.createdCredentials.username}</strong>{' '}
                      | Clave: <strong>{issuedResult.createdCredentials.password}</strong>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCopyWhatsappAccess}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
                >
                  {copiedWhatsapp ? (
                    <>
                      <Check className="h-4 w-4" />
                      ¡Copiado para enviar por WhatsApp!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copiar acceso y tarjeta para WhatsApp
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: TARJETAS Y CLIENTES */}
      {activeTab === 'tarjetas' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89e90]" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Buscar por clienta, usuario, QR o número..."
                className="w-full rounded-sm border border-[#d0ae72]/25 bg-[#141210] py-2.5 pl-10 pr-4 text-sm text-[#f5efe6] placeholder:text-stone-600 focus:border-[#d0ae72] focus:outline-none"
              />
            </div>
            <span className="text-xs font-medium text-[#a89e90]">
              Mostrando {filteredCards.length} de {cards.length} tarjetas
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d0ae72]">
                      {card.tierName}
                    </span>
                    <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                      {card.owner.fullName}
                    </h3>
                    <p className="font-mono text-xs text-[#a89e90]">
                      @{card.owner.username} · {card.qrToken}
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block rounded-sm border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        card.status === 'ACTIVE'
                          ? 'border-emerald-500/30 bg-emerald-950/50 text-emerald-300'
                          : card.status === 'DEPLETED'
                            ? 'border-amber-500/30 bg-amber-950/50 text-amber-300'
                            : 'border-rose-500/30 bg-rose-950/50 text-rose-300'
                      }`}
                    >
                      {card.status === 'ACTIVE'
                        ? 'Activa'
                        : card.status === 'DEPLETED'
                          ? 'Sin saldo'
                          : 'Suspendida'}
                    </span>
                    <p className="font-serif-display mt-1 text-2xl font-normal text-[#e7ca92]">
                      {formatCurrency(card.balance)}
                    </p>
                    <p className="text-[11px] text-[#a89e90]">
                      Nominal {formatCurrency(card.faceValue)} · Pagó{' '}
                      {formatCurrency(card.salePrice)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setScannedCard(card);
                      setActiveTab('cobrar');
                    }}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0b0a09] hover:bg-[#e7ca92]"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    Cobrar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTopupCard(card);
                      setTopupError(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-3 py-1.5 text-[11px] font-medium text-[#f5efe6] hover:border-[#d0ae72]"
                  >
                    <PlusCircle className="h-3.5 w-3.5 text-[#d0ae72]" />
                    Recargar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewCard(card)}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-3 py-1.5 text-[11px] font-medium text-[#f5efe6] hover:border-[#d0ae72]"
                  >
                    Ver tarjeta
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleStatus(card)}
                    className="inline-flex items-center gap-1 rounded-sm border border-white/10 bg-[#0b0a09] px-3 py-1.5 text-[11px] font-medium text-[#a89e90] hover:border-rose-400/50 hover:text-rose-300"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    {card.status === 'SUSPENDED' ? 'Reactivar' : 'Suspender'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* One-time Gift Invites list */}
          <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6">
            <div className="mb-4">
              <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                Links de regalo de un solo uso ({invites.length})
              </h3>
              <p className="text-xs text-[#a89e90]">
                Enlaces generados para que la persona que recibe el regalo cree su propia cuenta y active su tarjeta.
              </p>
            </div>

            {invites.length === 0 ? (
              <p className="py-4 text-xs text-[#a89e90]">
                Todavía no se han generado links de regalo. Puedes crear uno desde la pestaña &ldquo;Emitir Gift Card&rdquo;.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#d0ae72]/20 text-[10px] uppercase tracking-[0.2em] text-[#a89e90]">
                      <th className="pb-2.5 pr-4">Código</th>
                      <th className="pb-2.5 pr-4">Regalo</th>
                      <th className="pb-2.5 pr-4">De / Para</th>
                      <th className="pb-2.5 pr-4">Estado</th>
                      <th className="pb-2.5">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {invites.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-3 pr-4 font-mono font-semibold text-[#e7ca92]">
                          {inv.token}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="font-medium text-[#f5efe6]">
                            {inv.tierName}
                          </span>
                          <span className="block text-[#a89e90]">
                            Saldo {formatCurrency(inv.faceValue)} · Cobrado{' '}
                            {formatCurrency(inv.salePrice)}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#a89e90]">
                          {inv.senderName ? `De: ${inv.senderName}` : '—'}
                          {inv.recipientName
                            ? ` → Para: ${inv.recipientName}`
                            : ''}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`inline-block rounded-sm border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                              inv.status === 'PENDING'
                                ? 'border-amber-500/30 bg-amber-950/50 text-amber-300'
                                : inv.status === 'CLAIMED'
                                  ? 'border-emerald-500/30 bg-emerald-950/50 text-emerald-300'
                                  : 'border-white/10 bg-white/5 text-stone-400'
                            }`}
                          >
                            {inv.status === 'PENDING'
                              ? 'Pendiente'
                              : inv.status === 'CLAIMED'
                                ? 'Canjeado'
                                : 'Cancelado'}
                          </span>
                        </td>
                        <td className="py-3">
                          {inv.status === 'PENDING' ? (
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyInviteLink(inv, false)}
                                className="inline-flex items-center gap-1 rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-2.5 py-1 text-[11px] font-medium text-[#f5efe6] hover:border-[#d0ae72]"
                              >
                                {copiedInviteId === inv.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-400" />
                                    Copiado
                                  </>
                                ) : (
                                  <>
                                    <Link2 className="h-3 w-3 text-[#d0ae72]" />
                                    Copiar link
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleCancelInvite(inv)}
                                className="rounded-sm border border-white/10 px-2.5 py-1 text-[11px] font-medium text-[#a89e90] hover:border-rose-400/50 hover:text-rose-300"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-stone-500">
                              {inv.claimedAt
                                ? `Activado ${formatDate(inv.claimedAt)}`
                                : 'Sin acciones'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Clients list */}
          <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6">
            <h3 className="font-serif-display mb-4 text-2xl font-normal text-[#f5efe6]">
              Clientas registradas ({clients.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#d0ae72]/20 text-[10px] uppercase tracking-[0.2em] text-[#a89e90]">
                    <th className="pb-2.5 pr-4">Nombre</th>
                    <th className="pb-2.5 pr-4">Usuario</th>
                    <th className="pb-2.5 pr-4">Teléfono</th>
                    <th className="pb-2.5 pr-4">Puntos</th>
                    <th className="pb-2.5">Saldo activo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {clients.map((cl) => (
                    <tr key={cl.id}>
                      <td className="py-3 pr-4 font-medium text-[#f5efe6]">
                        {cl.fullName}
                      </td>
                      <td className="py-3 pr-4 font-mono text-[#a89e90]">
                        @{cl.username}
                      </td>
                      <td className="py-3 pr-4 text-[#a89e90]">
                        {cl.phone || '—'}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex items-center gap-1 rounded-sm border border-[#d0ae72]/30 bg-[#0b0a09] px-2.5 py-0.5 font-medium text-[#e7ca92]">
                          <Award className="h-3 w-3" />
                          {cl.rewardPoints} pts
                        </span>
                      </td>
                      <td className="py-3 font-semibold text-[#f5efe6]">
                        {formatCurrency(cl.totalBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SERVICIOS */}
      {activeTab === 'servicios' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveService}
            className="space-y-4 rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5 lg:col-span-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                {editingServiceId ? 'Editar servicio' : 'Agregar servicio'}
              </h3>
              {editingServiceId && (
                <button
                  type="button"
                  onClick={resetServiceForm}
                  className="text-[11px] font-medium text-[#d0ae72] hover:underline"
                >
                  Cancelar
                </button>
              )}
            </div>

            {svcError && (
              <div className="rounded-sm border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                {svcError}
              </div>
            )}

            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                Nombre del servicio
              </label>
              <input
                type="text"
                required
                value={svcName}
                onChange={(e) => setSvcName(e.target.value)}
                placeholder="Ej. Limpieza Facial Express"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Categoría
                </label>
                <input
                  type="text"
                  list="studio-categories"
                  required
                  value={svcCategory}
                  onChange={(e) => setSvcCategory(e.target.value)}
                  className={inputClass}
                />
                <datalist id="studio-categories">
                  <option value="Fisioterapia Estética" />
                  <option value="Uñas" />
                  <option value="Peluquería" />
                </datalist>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Duración (min)
                </label>
                <input
                  type="number"
                  min="5"
                  required
                  value={svcDuration}
                  onChange={(e) => setSvcDuration(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                Subcategoría (opcional)
              </label>
              <input
                type="text"
                value={svcSubcategory}
                onChange={(e) => setSvcSubcategory(e.target.value)}
                placeholder="Ej. Tratamientos Faciales, Corporales..."
                className={inputClass}
              />
            </div>

            <div className="space-y-2.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#f5efe6]">
                <input
                  type="checkbox"
                  checked={svcPriceVariable}
                  onChange={(e) => setSvcPriceVariable(e.target.checked)}
                  className="h-4 w-4 accent-[#d0ae72]"
                />
                <span>Precio variable (según material / diseño)</span>
              </label>

              {!svcPriceVariable && (
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Precio (Bs)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required={!svcPriceVariable}
                    value={svcPrice}
                    onChange={(e) => setSvcPrice(e.target.value)}
                    placeholder="150"
                    className={`${inputClass} font-bold text-[#e7ca92]`}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                Imagen (ruta o URL, opcional)
              </label>
              <input
                type="text"
                value={svcImageUrl}
                onChange={(e) => setSvcImageUrl(e.target.value)}
                placeholder="/images/services/unas-soft-gel.webp"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                Descripción (opcional)
              </label>
              <textarea
                rows={2}
                value={svcDesc}
                onChange={(e) => setSvcDesc(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={svcLoading}
              className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
            >
              {svcLoading
                ? 'Guardando...'
                : editingServiceId
                  ? 'Actualizar servicio'
                  : 'Guardar servicio'}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-8">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d0ae72]" />
              <input
                type="text"
                value={svcSearch}
                onChange={(e) => setSvcSearch(e.target.value)}
                placeholder="Filtrar servicios por nombre, categoría o subcategoría..."
                className={`${inputClass} pl-9 pr-9`}
              />
              {svcSearch && (
                <button
                  type="button"
                  onClick={() => setSvcSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a89e90] hover:text-[#f5efe6]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {services
                .filter((svc) => {
                  const q = svcSearch
                    .trim()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase();
                  if (!q) return true;
                  const hay = `${svc.name} ${svc.category} ${svc.subcategory ?? ''}`
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase();
                  return hay.includes(q);
                })
                .map((svc) => (
              <div
                key={svc.id}
                className="flex flex-col justify-between rounded-xl border border-[#d0ae72]/20 bg-[#141210] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d0ae72]">
                      {svc.category}
                      {svc.subcategory ? ` · ${svc.subcategory}` : ''}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Editar servicio"
                        onClick={() => startEditService(svc)}
                        className="rounded-sm p-1 text-[#a89e90] hover:bg-white/5 hover:text-[#e7ca92]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Desactivar servicio"
                        onClick={() => void handleDeleteService(svc.id)}
                        className="rounded-sm p-1 text-[#a89e90] hover:bg-rose-950/50 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {svc.imageUrl && (
                    <div className="mb-2.5 overflow-hidden rounded-lg border border-[#d0ae72]/20 bg-[#0b0a09]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={svc.imageUrl}
                        alt={svc.name}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  )}
                  <h4 className="font-serif-display mt-1.5 text-xl font-normal text-[#f5efe6]">
                    {svc.name}
                  </h4>
                  {svc.description && (
                    <p className="mt-1 text-xs text-[#a89e90]">
                      {svc.description}
                    </p>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                  <span className="text-[#a89e90]">{svc.durationMinutes} min</span>
                  <span className="font-serif-display text-lg font-medium text-[#e7ca92]">
                    {svc.priceVariable || svc.price <= 0
                      ? 'Según material'
                      : formatCurrency(svc.price)}
                  </span>
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CONFIGURAR TODO */}
      {activeTab === 'configurar' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setConfigSubTab('packs')}
              className={`rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                configSubTab === 'packs'
                  ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                  : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60'
              }`}
            >
              Packs &amp; Precios ({packs.length})
            </button>
            <button
              type="button"
              onClick={() => setConfigSubTab('rewards')}
              className={`rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                configSubTab === 'rewards'
                  ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                  : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60'
              }`}
            >
              Tienda de Puntos ({rewardItems.length})
            </button>
            <button
              type="button"
              onClick={() => setConfigSubTab('club')}
              className={`rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                configSubTab === 'club'
                  ? 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                  : 'border-[#d0ae72]/25 bg-[#141210] text-[#a89e90] hover:border-[#d0ae72]/60'
              }`}
            >
              Club &amp; Estudio
            </button>
          </div>

          {configSubTab === 'packs' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSavePack}
                className="space-y-4 rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5 lg:col-span-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                    {editingPackId ? 'Editar pack' : 'Nuevo pack'}
                  </h3>
                  {editingPackId && (
                    <button
                      type="button"
                      onClick={resetPackForm}
                      className="text-[11px] text-[#d0ae72] hover:underline"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                {packFeedback && (
                  <div className="rounded-sm border border-[#d0ae72]/40 bg-[#0b0a09] px-3 py-2 text-xs text-[#e7ca92]">
                    {packFeedback}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Nombre del pack
                  </label>
                  <input
                    type="text"
                    required
                    value={packTierName}
                    onChange={(e) => setPackTierName(e.target.value)}
                    placeholder="Ej. Pase Fisioterapia Estética"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Saldo en servicios (Bs)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={packFaceValue}
                      onChange={(e) => setPackFaceValue(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Precio venta (Bs)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={packSalePrice}
                      onChange={(e) => setPackSalePrice(e.target.value)}
                      className={`${inputClass} font-bold text-[#e7ca92]`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Estilo &amp; alcance
                  </label>
                  <select
                    value={packTheme}
                    onChange={(e) => setPackTheme(e.target.value as CardTheme)}
                    className={inputClass}
                  >
                    {BRAND_CONFIG.themes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} ({t.allowedCategory ? `Solo ${t.allowedCategory}` : 'General'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Etiqueta / Badge
                  </label>
                  <input
                    type="text"
                    value={packBadge}
                    onChange={(e) => setPackBadge(e.target.value)}
                    placeholder="Ej. Ahorra 60 Bs · Solo Fisioterapia"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Descripción
                  </label>
                  <textarea
                    rows={2}
                    value={packDesc}
                    onChange={(e) => setPackDesc(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={packLoading}
                  className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
                >
                  {packLoading
                    ? 'Guardando...'
                    : editingPackId
                      ? 'Actualizar pack'
                      : 'Crear pack'}
                </button>
              </form>

              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
                {packs.map((pack) => {
                  const dto = calculateDiscountPercent(
                    pack.faceValue,
                    pack.salePrice,
                  );
                  return (
                    <div
                      key={pack.id}
                      className="flex flex-col justify-between rounded-xl border border-[#d0ae72]/20 bg-[#141210] p-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-sm border border-[#d0ae72]/35 bg-[#0b0a09] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#e7ca92]">
                            {pack.allowedCategory
                              ? `Solo ${pack.allowedCategory}`
                              : 'General'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditPack(pack)}
                              className="rounded-sm p-1 text-[#a89e90] hover:bg-white/5 hover:text-[#e7ca92]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeletePack(pack.id)}
                              className="rounded-sm p-1 text-[#a89e90] hover:bg-rose-950/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <h4 className="font-serif-display mt-2 text-xl font-normal text-[#f5efe6]">
                          {pack.tierName}
                        </h4>
                        <p className="mt-1 text-xs text-[#a89e90]">
                          {pack.description}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                        <span className="text-emerald-400">{dto}% dto.</span>
                        <span className="font-medium text-[#e7ca92]">
                          Saldo {formatCurrency(pack.faceValue)} · Cobra{' '}
                          {formatCurrency(pack.salePrice)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {configSubTab === 'rewards' && (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveReward}
                  className="space-y-4 rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5 lg:col-span-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                      {editingRewardId ? 'Editar premio' : 'Nuevo premio'}
                    </h3>
                    {editingRewardId && (
                      <button
                        type="button"
                        onClick={resetRewardForm}
                        className="text-[11px] text-[#d0ae72] hover:underline"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>

                  {rewFeedback && (
                    <div className="rounded-sm border border-[#d0ae72]/40 bg-[#0b0a09] px-3 py-2 text-xs text-[#e7ca92]">
                      {rewFeedback}
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Nombre del premio
                    </label>
                    <input
                      type="text"
                      required
                      value={rewName}
                      onChange={(e) => setRewName(e.target.value)}
                      placeholder="Ej. Limpieza facial profunda"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                        Costo en puntos
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={rewPointsCost}
                        onChange={(e) => setRewPointsCost(e.target.value)}
                        className={`${inputClass} font-bold text-[#e7ca92]`}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                        Tipo
                      </label>
                      <select
                        value={rewType}
                        onChange={(e) =>
                          setRewType(e.target.value as RewardItemType)
                        }
                        className={inputClass}
                      >
                        <option value="SERVICE">Servicio</option>
                        <option value="CREDIT">Bono en Bs</option>
                        <option value="PERK">Beneficio</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                        Valor bono (Bs)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={rewCreditValue}
                        onChange={(e) => setRewCreditValue(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                        Área (opcional)
                      </label>
                      <input
                        type="text"
                        list="studio-categories"
                        value={rewCategory}
                        onChange={(e) => setRewCategory(e.target.value)}
                        placeholder="General"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                      Descripción
                    </label>
                    <textarea
                      rows={2}
                      value={rewDesc}
                      onChange={(e) => setRewDesc(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={rewLoading}
                    className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
                  >
                    {rewLoading
                      ? 'Guardando...'
                      : editingRewardId
                        ? 'Actualizar premio'
                        : 'Agregar a la tienda'}
                  </button>
                </form>

                <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
                  {rewardItems
                    .filter((i) => i.active)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between rounded-xl border border-[#d0ae72]/20 bg-[#141210] p-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="rounded-sm border border-[#d0ae72]/35 bg-[#0b0a09] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#e7ca92]">
                              {item.pointsCost} pts
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => startEditReward(item)}
                                className="rounded-sm p-1 text-[#a89e90] hover:bg-white/5 hover:text-[#e7ca92]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteReward(item.id)}
                                className="rounded-sm p-1 text-[#a89e90] hover:bg-rose-950/50 hover:text-rose-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <h4 className="font-serif-display mt-2 text-xl font-normal text-[#f5efe6]">
                            {item.name}
                          </h4>
                          {item.description && (
                            <p className="mt-1 text-xs text-[#a89e90]">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs text-[#a89e90]">
                          <span>{item.rewardType}</span>
                          <span>{item.category ?? 'General'}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Client Vouchers / Redemptions */}
              <div className="rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-5">
                <h3 className="font-serif-display mb-3 text-2xl font-normal text-[#f5efe6]">
                  Vales canjeados por clientas ({redemptions.length})
                </h3>
                {redemptions.length === 0 ? (
                  <p className="text-xs text-[#a89e90]">
                    Aún no hay premios canjeados con puntos.
                  </p>
                ) : (
                  <div className="divide-y divide-white/10">
                    {redemptions.map((red) => (
                      <div
                        key={red.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[#f5efe6]">
                            {red.userName ?? 'Clienta'}
                          </span>
                          {red.username && (
                            <span className="ml-1.5 text-[#a89e90]">
                              @{red.username}
                            </span>
                          )}
                          <span className="mx-2 text-[#d0ae72]">·</span>
                          <span className="text-[#f5efe6]">
                            {red.rewardName}
                          </span>
                          <span className="ml-2 font-mono text-[#e7ca92]">
                            {red.voucherCode}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[#a89e90]">
                            -{red.pointsSpent} pts
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleToggleRedemption(
                                red.id,
                                red.status === 'PENDING'
                                  ? 'DELIVERED'
                                  : 'PENDING',
                              )
                            }
                            className={`rounded-sm border px-3 py-1 text-[10px] font-semibold uppercase ${
                              red.status === 'DELIVERED'
                                ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                                : 'border-[#d0ae72] bg-[#d0ae72] text-[#0b0a09]'
                            }`}
                          >
                            {red.status === 'DELIVERED'
                              ? 'Entregado'
                              : 'Marcar entregado'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {configSubTab === 'club' && (
            <form
              onSubmit={handleSaveSettings}
              className="space-y-6 rounded-xl border border-[#d0ae72]/25 bg-[#141210] p-6"
            >
              <div>
                <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                  Reglas del Club Ceci &amp; Datos del Estudio
                </h3>
                <p className="text-xs text-[#a89e90]">
                  Controla cuántos Bolivianos equivalen a 1 punto, los niveles de
                  fidelidad y la información de contacto pública.
                </p>
              </div>

              {settingsFeedback && (
                <div
                  className={`rounded-sm border px-4 py-2.5 text-xs font-medium ${
                    settingsFeedback.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  {settingsFeedback.text}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Bs por cada 1 punto
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={bsPerPointInput}
                    onChange={(e) => setBsPerPointInput(e.target.value)}
                    className={`${inputClass} font-bold text-[#e7ca92]`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    WhatsApp del estudio
                  </label>
                  <input
                    type="text"
                    required
                    value={whatsappInput}
                    onChange={(e) => setWhatsappInput(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                    Dirección pública
                  </label>
                  <input
                    type="text"
                    required
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d0ae72]">
                    Niveles del Club de Puntos
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setTiersDraft((prev) => [
                        ...prev,
                        { name: 'Nuevo Nivel', minPoints: 500, perk: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-sm border border-[#d0ae72]/40 px-3 py-1 text-[10px] font-semibold uppercase text-[#e7ca92] hover:bg-[#d0ae72]/15"
                  >
                    <Plus className="h-3 w-3" />
                    Agregar nivel
                  </button>
                </div>

                <div className="space-y-2.5">
                  {tiersDraft.map((tier, idx) => (
                    <div
                      key={idx}
                      className="grid items-center gap-2.5 rounded-lg border border-white/10 bg-[#0b0a09]/60 p-3 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-3">
                        <input
                          type="text"
                          required
                          value={tier.name}
                          onChange={(e) =>
                            setTiersDraft((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, name: e.target.value } : t,
                              ),
                            )
                          }
                          placeholder="Nombre del nivel"
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="number"
                          min="0"
                          required
                          value={tier.minPoints}
                          onChange={(e) =>
                            setTiersDraft((prev) =>
                              prev.map((t, i) =>
                                i === idx
                                  ? { ...t, minPoints: Number(e.target.value) }
                                  : t,
                              ),
                            )
                          }
                          placeholder="Puntos mín."
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <input
                          type="text"
                          value={tier.perk}
                          onChange={(e) =>
                            setTiersDraft((prev) =>
                              prev.map((t, i) =>
                                i === idx ? { ...t, perk: e.target.value } : t,
                              ),
                            )
                          }
                          placeholder="Beneficio del nivel"
                          className={inputClass}
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1">
                        {tiersDraft.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setTiersDraft((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                            className="rounded-sm p-1.5 text-[#a89e90] hover:bg-rose-950/50 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={settingsSaving}
                className="rounded-sm border border-[#d0ae72] bg-[#d0ae72] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
              >
                {settingsSaving ? 'Guardando...' : 'Guardar configuración'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Card Preview Modal */}
      {previewCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewCard(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#d0ae72]/35 bg-[#141210] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-serif-display text-xl font-normal text-[#f5efe6]">
                {previewCard.owner.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewCard(null)}
                className="rounded-sm p-1.5 text-[#a89e90] hover:bg-white/5 hover:text-[#f5efe6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <GiftCardVisual
              cardNumber={previewCard.cardNumber}
              qrToken={previewCard.qrToken}
              tierName={previewCard.tierName}
              theme={previewCard.theme}
              allowedCategory={
                previewCard.allowedCategory ??
                getAllowedCategoryForTheme(previewCard.theme)
              }
              holderName={
                previewCard.recipientName || previewCard.owner.fullName
              }
              balance={previewCard.balance}
              faceValue={previewCard.faceValue}
              status={previewCard.status}
              giftMessage={previewCard.giftMessage}
              defaultFlipped
            />
          </div>
        </div>
      )}

      {/* Topup Modal */}
      {topupCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setTopupCard(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-[#d0ae72]/35 bg-[#141210] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-serif-display text-2xl font-normal text-[#f5efe6]">
                  Recargar saldo
                </h3>
                <p className="text-xs text-[#a89e90]">
                  {topupCard.owner.fullName} · {topupCard.qrToken}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTopupCard(null)}
                className="rounded-sm p-1.5 text-[#a89e90] hover:bg-white/5 hover:text-[#f5efe6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {topupError && (
              <div className="mb-3 rounded-sm border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                {topupError}
              </div>
            )}

            <form onSubmit={handleTopupSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Saldo a acreditar (Bs)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={topupFaceValue}
                  onChange={(e) => setTopupFaceValue(e.target.value)}
                  className={`${inputClass} font-bold`}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Monto cobrado (Bs)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={topupSalePrice}
                  onChange={(e) => setTopupSalePrice(e.target.value)}
                  className={`${inputClass} font-bold text-[#e7ca92]`}
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a89e90]">
                  Nota (opcional)
                </label>
                <input
                  type="text"
                  value={topupNotes}
                  onChange={(e) => setTopupNotes(e.target.value)}
                  placeholder="Ej. Recarga por QR bancario"
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={topupLoading}
                className="w-full rounded-sm border border-[#d0ae72] bg-[#d0ae72] py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0a09] hover:bg-[#e7ca92]"
              >
                {topupLoading ? 'Recargando...' : 'Confirmar recarga'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
