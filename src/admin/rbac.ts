import type {
  AdminRole,
  AdminRoleId,
  PermissionAction,
  PermissionMatrix,
  PermissionModule,
} from './types';

const allActions: PermissionAction[] = [
  'view',
  'create',
  'edit',
  'delete',
  'approve',
  'export',
  'manage_permissions',
];

const modules: PermissionModule[] = [
  'dashboard',
  'products',
  'categories',
  'labels',
  'companies',
  'requests',
  'tickets',
  'users',
  'verification',
  'admins',
  'roles',
  'activity_logs',
  'website',
  'media',
  'settings',
];

function fullMatrix(): PermissionMatrix {
  return modules.reduce((acc, m) => {
    acc[m] = [...allActions];
    return acc;
  }, {} as PermissionMatrix);
}

function matrixFrom(grants: Partial<Record<PermissionModule, PermissionAction[]>>): PermissionMatrix {
  return modules.reduce((acc, m) => {
    acc[m] = grants[m] ?? [];
    return acc;
  }, {} as PermissionMatrix);
}

export const adminRoles: AdminRole[] = [
  {
    id: 'owner',
    name: 'Owner',
    description: 'Full unrestricted access to every module and permission.',
    permissions: fullMatrix(),
    system: true,
  },
  {
    id: 'super_admin',
    name: 'Super Admin',
    description: 'Broad access across the dashboard with administrative controls.',
    permissions: matrixFrom({
      dashboard: ['view', 'export'],
      products: ['view', 'create', 'edit', 'delete', 'export'],
      categories: ['view', 'create', 'edit', 'delete'],
      labels: ['view', 'create', 'edit', 'delete'],
      companies: ['view', 'create', 'edit', 'delete'],
      requests: ['view', 'edit', 'approve', 'export'],
      tickets: ['view', 'edit', 'export'],
      users: ['view', 'edit', 'export'],
      verification: ['view', 'approve'],
      admins: ['view', 'create', 'edit'],
      roles: ['view'],
      activity_logs: ['view', 'export'],
      website: ['view', 'edit'],
      media: ['view', 'create', 'edit', 'delete'],
      settings: ['view', 'edit'],
    }),
  },
  {
    id: 'product_manager',
    name: 'Product Manager',
    description: 'Manages products, categories, labels, and companies.',
    permissions: matrixFrom({
      dashboard: ['view'],
      products: ['view', 'create', 'edit', 'delete', 'export'],
      categories: ['view', 'create', 'edit', 'delete'],
      labels: ['view', 'create', 'edit', 'delete'],
      companies: ['view', 'create', 'edit'],
      media: ['view', 'create', 'edit', 'delete'],
    }),
  },
  {
    id: 'support_manager',
    name: 'Support Manager',
    description: 'Handles quote requests and support tickets.',
    permissions: matrixFrom({
      dashboard: ['view'],
      requests: ['view', 'edit', 'approve', 'export'],
      tickets: ['view', 'create', 'edit', 'export'],
      users: ['view'],
      verification: ['view'],
    }),
  },
  {
    id: 'verification_manager',
    name: 'Verification Manager',
    description: 'Reviews identity and business verification submissions.',
    permissions: matrixFrom({
      dashboard: ['view'],
      users: ['view', 'edit'],
      verification: ['view', 'approve'],
    }),
  },
  {
    id: 'content_manager',
    name: 'Content Manager',
    description: 'Manages website content and media library.',
    permissions: matrixFrom({
      dashboard: ['view'],
      website: ['view', 'create', 'edit'],
      media: ['view', 'create', 'edit', 'delete'],
      products: ['view', 'edit'],
      categories: ['view'],
    }),
  },
  {
    id: 'analyst',
    name: 'Analyst',
    description: 'Read-only access to analytics and reports.',
    permissions: matrixFrom({
      dashboard: ['view', 'export'],
      products: ['view'],
      requests: ['view', 'export'],
      tickets: ['view'],
      users: ['view'],
    }),
  },
];

export const roleMap = new Map<AdminRoleId, AdminRole>(adminRoles.map((r) => [r.id, r]));

export function getRole(roleId: AdminRoleId): AdminRole {
  return roleMap.get(roleId) ?? adminRoles[0];
}

export function can(
  roleId: AdminRoleId,
  module: PermissionModule,
  action: PermissionAction
): boolean {
  const role = getRole(roleId);
  if (role.id === 'owner') return true;
  return role.permissions[module]?.includes(action) ?? false;
}

export function canViewVerificationDocuments(roleId: AdminRoleId): boolean {
  if (roleId === 'owner') return true;
  return can(roleId, 'verification', 'view');
}

export function isOwner(roleId: AdminRoleId): boolean {
  return roleId === 'owner';
}

export const permissionActions = allActions;
export const permissionModules = modules;