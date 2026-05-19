import { GlobalRole, Action } from '../types';

export const ROLE_PERMISSIONS: Record<GlobalRole, Action[]> = {
  'Super Admin': ['delete_jamaat', 'create_jamaat', 'manage_members', 'manage_finances', 'manage_masjids', 'delete_transaction', 'manage_routes'],
  'Amir': ['delete_jamaat', 'create_jamaat', 'manage_members', 'manage_finances', 'manage_masjids', 'delete_transaction', 'manage_routes'],
  'Mutakalim': ['create_jamaat', 'manage_members', 'manage_masjids', 'manage_routes'],
  'Rahbar': ['manage_masjids', 'manage_routes'],
  'Khidmat': ['manage_finances'],
  'Member': []
};

export function hasPermission(role: GlobalRole, action: Action) {
  return ROLE_PERMISSIONS[role]?.includes(action) ?? false;
}
