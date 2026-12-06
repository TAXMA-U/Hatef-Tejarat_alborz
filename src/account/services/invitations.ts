import type { Invitation, InvitationStatus } from '@/admin/types';
import { newId } from '@/admin/store/AdminStore';

const INVITE_TTL_DAYS = 7;

export function generateMockInviteToken(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `mock-inv-${hex}`;
}

export function buildInvitationLink(token: string): string {
  const base = `${window.location.origin}${import.meta.env.BASE_URL}`;
  return `${base}#/invite/${token}`;
}

export function createInvitation(params: {
  requestId: string;
  brokerUserId: string;
  buyerEmail?: string;
  verificationSubmissionId?: string;
}): Invitation {
  const now = new Date();
  return {
    id: newId('inv'),
    token: generateMockInviteToken(),
    requestId: params.requestId,
    brokerUserId: params.brokerUserId,
    buyerEmail: params.buyerEmail?.trim().toLowerCase() || undefined,
    verificationSubmissionId: params.verificationSubmissionId,
    status: 'pending',
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + INVITE_TTL_DAYS * 86400000).toISOString(),
  };
}

export type InvitationResolution =
  | { state: 'valid'; invitation: Invitation }
  | { state: 'not_found' }
  | { state: 'expired' }
  | { state: 'revoked' }
  | { state: 'used' };

export function resolveInvitation(inv: Invitation | undefined): InvitationResolution {
  if (!inv) return { state: 'not_found' };
  if (inv.status === 'revoked') return { state: 'revoked' };
  if (inv.status === 'accepted') return { state: 'used' };
  if (inv.expiresAt && new Date(inv.expiresAt).getTime() < Date.now()) return { state: 'expired' };
  return { state: 'valid', invitation: inv };
}

export function invitationStatusLabel(status: InvitationStatus): string {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'accepted':
      return 'Accepted';
    case 'expired':
      return 'Expired';
    case 'revoked':
      return 'Revoked';
  }
}

export const INVITE_PATH_PREFIX = '/invite/';