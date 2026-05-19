import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Jamaat, Masjid, Transaction, GlobalRole } from '../types';

interface AppState {
  jamaats: Jamaat[];
  masjids: Masjid[];
  transactions: Transaction[];
  
  currentUserRole: GlobalRole;
  setCurrentUserRole: (role: GlobalRole) => void;
  
  // Actions
  addJamaat: (jamaat: Jamaat) => void;
  updateJamaat: (id: string, jamaat: Partial<Jamaat>) => void;
  deleteJamaat: (id: string) => void;
  
  addMasjid: (masjid: Masjid) => void;
  updateMasjid: (id: string, masjid: Partial<Masjid>) => void;
  deleteMasjid: (id: string) => void;
  
  addTransaction: (transaction: Transaction) => void;
  addTransactions: (transactions: Transaction[]) => void;
  deleteTransaction: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      jamaats: [],
      masjids: [],
      transactions: [],
      
      currentUserRole: 'Super Admin',
      setCurrentUserRole: (role) => set({ currentUserRole: role }),
      
      addJamaat: (jamaat) => 
        set((state) => ({ jamaats: [...state.jamaats, jamaat] })),
      updateJamaat: (id, updatedJamaat) => 
        set((state) => ({
          jamaats: state.jamaats.map((j) => (j.id === id ? { ...j, ...updatedJamaat } : j)),
        })),
      deleteJamaat: (id) =>
        set((state) => ({ jamaats: state.jamaats.filter((j) => j.id !== id) })),
        
      addMasjid: (masjid) => 
        set((state) => ({ masjids: [...state.masjids, masjid] })),
      updateMasjid: (id, updatedMasjid) =>
        set((state) => ({
          masjids: state.masjids.map((m) => (m.id === id ? { ...m, ...updatedMasjid } : m)),
        })),
      deleteMasjid: (id) =>
        set((state) => ({ masjids: state.masjids.filter((m) => m.id !== id) })),
        
      addTransaction: (transaction) =>
        set((state) => ({ transactions: [...state.transactions, transaction] })),
      addTransactions: (newTransactions) =>
        set((state) => ({ transactions: [...state.transactions, ...newTransactions] })),
      deleteTransaction: (id) =>
        set((state) => ({ transactions: state.transactions.filter((t) => t.id !== id) })),
    }),
    {
      name: 'digital-rukh-storage',
    }
  )
);
