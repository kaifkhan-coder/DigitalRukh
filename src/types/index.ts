export type Role = 'Amir' | 'Mutakalim' | 'Rahbar' | 'Khidmat' | 'Member';
export type GlobalRole = 'Super Admin' | Role;
export type Action = 'delete_jamaat' | 'create_jamaat' | 'manage_members' | 'manage_finances' | 'manage_masjids' | 'delete_transaction' | 'manage_routes';

export type JamaatType = '3-day' | '40-day' | '4-month' | 'Other';
export type TransactionType = 'Contribution' | 'Expense';
export type ExpenseCategory = 'Food' | 'Travel' | 'Emergency' | 'Maintenance' | 'Medical' | 'Donation' | 'Other';

export interface Member {
  id: string;
  name: string;
  role: Role;
  phone: string;
  emergencyContact: string;
}

export interface Masjid {
  id: string;
  name: string;
  address: string;
  capacity: number;
  contactPerson: string;
  phone: string;
  gpsLocation?: { lat: number; lng: number };
}

export interface Transaction {
  id: string;
  jamaatId?: string; // Optional if global
  amount: number;
  type: TransactionType;
  category: ExpenseCategory;
  date: string;
  description: string;
  memberId?: string; // Who contributed
}

export interface RouteActivity {
  id: string;
  masjidId: string;
  arrivalDate: string;
  departureDate: string;
  status: 'Planned' | 'Active' | 'Completed';
  notes?: string;
}

export interface Jamaat {
  id: string;
  name: string; // e.g., "Delhi Jamaat"
  type: JamaatType;
  startDate: string;
  members: Member[];
  routes: RouteActivity[];
}
