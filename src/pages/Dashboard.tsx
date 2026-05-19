import React from 'react';
import { useAppStore } from '../lib/store';
import { ArrowRight, Map, Users, Wallet, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { jamaats, masjids, transactions } = useAppStore();

  const totalContributions = transactions
    .filter(t => t.type === 'Contribution')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalExpenses = transactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const activeJamaats = jamaats.filter(j => {
    const isCompleted = j.routes.length > 0 && j.routes[j.routes.length - 1].status === 'Completed';
    return !isCompleted; 
  });

  const stats = [
    { label: 'Active Jamaats', value: activeJamaats.length, icon: Users, color: 'bg-emerald-500' },
    { label: 'Total Collections', value: `₹${totalContributions}`, icon: Wallet, color: 'bg-blue-500' },
    { label: 'Total Expenses', value: `₹${totalExpenses}`, icon: Activity, color: 'bg-red-500' },
    { label: 'Masjids Listed', value: masjids.length, icon: Map, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold leading-7 text-slate-800 sm:truncate sm:text-3xl sm:tracking-tight">
          Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Summary of all active jamaats, finances, and routes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center">
              <div className={`p-3 rounded-xl shadow-sm ${stat.color} text-white`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dt className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">{stat.label}</dt>
                <dd className="text-2xl font-bold text-slate-800">{stat.value}</dd>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Active Jamaats Quick View */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="border-b border-slate-100 px-6 py-5 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Active Jamaats</h3>
            <Link to="/jamaats" className="text-sm font-bold text-emerald-600 hover:text-emerald-500 flex items-center">
              View all <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </div>
          <div className="px-4 py-5 sm:p-6">
            {activeJamaats.length === 0 ? (
              <div className="text-center py-6">
                <Users className="mx-auto h-12 w-12 text-slate-300" />
                <h3 className="mt-2 text-sm font-bold text-slate-800">No active jamaats</h3>
                <p className="mt-1 text-sm text-slate-500">Get started by creating a new jamaat route.</p>
                <div className="mt-6">
                  <Link to="/jamaats" className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-500">
                    Create Jamaat
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {activeJamaats.slice(0, 5).map((jamaat) => (
                  <li key={jamaat.id} className="py-4 flex justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">{jamaat.name}</p>
                      <p className="text-xs text-slate-500">{jamaat.type} • {jamaat.members.length} members</p>
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      Started: {new Date(jamaat.startDate).toLocaleDateString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="border-b border-slate-100 px-6 py-5 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Recent Finances</h3>
            <Link to="/finances" className="text-sm font-bold text-emerald-600 hover:text-emerald-500 flex items-center">
              View reports <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </div>
          <div className="px-6 py-5">
            {transactions.length === 0 ? (
              <div className="text-center py-6">
                <Wallet className="mx-auto h-12 w-12 text-slate-300" />
                <h3 className="mt-2 text-sm font-bold text-slate-800">No transactions</h3>
                <p className="mt-1 text-sm text-slate-500">Record expenses and contributions to see them here.</p>
                <div className="mt-6">
                  <Link to="/finances" className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-500">
                    Record Transaction
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {transactions.slice(0, 5).map((t) => (
                  <li key={t.id} className="py-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">{t.description}</p>
                      <p className="text-xs text-slate-400">{t.category}</p>
                    </div>
                    <div className={`text-sm font-bold ${t.type === 'Contribution' ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {t.type === 'Contribution' ? '+' : '-'}₹{t.amount}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
