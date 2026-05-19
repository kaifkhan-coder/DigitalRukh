import React, { useState } from 'react';
import { useAppStore } from '../lib/store';
import { hasPermission } from '../lib/permissions';
import { Plus, Wallet, TrendingUp, TrendingDown, Users } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { TransactionType, ExpenseCategory } from '../types';

export default function Finances() {
  const { transactions, addTransaction, addTransactions, deleteTransaction, jamaats, currentUserRole } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [isBulk, setIsBulk] = useState(false);
  const [newTx, setNewTx] = useState({
    amount: '',
    type: 'Expense' as TransactionType,
    category: 'Food' as ExpenseCategory,
    date: new Date().toISOString().split('T')[0],
    description: '',
    jamaatId: '',
    memberId: ''
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.amount || !newTx.description) return;
    const amountVal = parseFloat(newTx.amount);

    const selectedJamaat = jamaats.find(j => j.id === newTx.jamaatId);

    if (newTx.type === 'Contribution' && selectedJamaat && isBulk) {
      const bulkTxs = selectedJamaat.members.map(m => ({
        id: uuidv4(),
        amount: amountVal,
        type: 'Contribution' as TransactionType,
        category: 'Donation' as ExpenseCategory,
        date: newTx.date,
        description: newTx.description,
        jamaatId: selectedJamaat.id,
        memberId: m.id
      }));
      addTransactions(bulkTxs);
    } else {
      addTransaction({
        id: uuidv4(),
        amount: amountVal,
        type: newTx.type,
        category: newTx.type === 'Contribution' ? 'Donation' : newTx.category,
        date: newTx.date,
        description: newTx.description,
        jamaatId: newTx.jamaatId || undefined,
        memberId: newTx.type === 'Contribution' ? (newTx.memberId || undefined) : undefined
      });
    }
    
    setShowModal(false);
    setNewTx({ ...newTx, amount: '', description: '', memberId: '' });
    setIsBulk(false);
  };

  const contributions = transactions.filter(t => t.type === 'Contribution').reduce((a, b) => a + b.amount, 0);
  const expenses = transactions.filter(t => t.type === 'Expense').reduce((a, b) => a + b.amount, 0);
  const balance = contributions - expenses;

  // Derive selected jamaat for member dropdown
  const selectedJamaat = jamaats.find(j => j.id === newTx.jamaatId);

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-slate-800 sm:truncate sm:text-3xl sm:tracking-tight">
            Financial Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track jamaat contributions, expenses, and remaining balances.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          {hasPermission(currentUserRole, 'manage_finances') && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
            >
              <Plus className="-ml-0.5 mr-1.5 h-5 w-5" />
              Record Transaction
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="bg-emerald-50 overflow-hidden rounded-2xl px-6 py-5">
          <dt className="truncate text-[10px] font-bold uppercase tracking-wider text-emerald-700">Total Collected</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-emerald-800">₹{contributions}</dd>
        </div>
        <div className="bg-rose-50 overflow-hidden rounded-2xl px-6 py-5">
          <dt className="truncate text-[10px] font-bold uppercase tracking-wider text-rose-700">Total Spent</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-rose-800">₹{expenses}</dd>
        </div>
        <div className="bg-blue-50 overflow-hidden rounded-2xl px-6 py-5">
          <dt className="truncate text-[10px] font-bold uppercase tracking-wider text-blue-700">Remaining Balance</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight text-blue-800">₹{balance}</dd>
        </div>
      </div>

      {/* Jamaat Hisab (Per Person breakdown) */}
      {jamaats.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Per Jamaat Hisab (Calculations)</h3>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {jamaats.map(jamaat => {
              const jamaatTxs = transactions.filter(t => t.jamaatId === jamaat.id);
              const jCollected = jamaatTxs.filter(t => t.type === 'Contribution').reduce((a, b) => a + b.amount, 0);
              const jSpent = jamaatTxs.filter(t => t.type === 'Expense').reduce((a, b) => a + b.amount, 0);
              const membersCount = jamaat.members.length;
              const hisabPerPerson = membersCount > 0 ? (jSpent / membersCount) : 0;
              
              return (
                <div key={jamaat.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                  <div className="p-6">
                    <h4 className="text-lg font-bold text-slate-800 mb-2">{jamaat.name}</h4>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-emerald-50 p-3 rounded-xl">
                        <p className="text-[10px] font-bold text-emerald-700 uppercase">Collected</p>
                        <p className="text-sm font-bold text-emerald-800">₹{jCollected}</p>
                      </div>
                      <div className="bg-rose-50 p-3 rounded-xl">
                        <p className="text-[10px] font-bold text-rose-700 uppercase">Spent</p>
                        <p className="text-sm font-bold text-rose-800">₹{jSpent}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl mb-4 border border-slate-100">
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Cost Per Person</p>
                        <p className="text-base font-bold text-slate-800">₹{hisabPerPerson.toFixed(2)}</p>
                      </div>
                      <Users className="text-slate-400 w-5 h-5" />
                    </div>

                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Member Balances</p>
                      {jamaat.members.length === 0 ? (
                        <p className="text-xs text-slate-500">No members added.</p>
                      ) : (
                        jamaat.members.map(m => {
                          const memberContrib = jamaatTxs.filter(t => t.type === 'Contribution' && t.memberId === m.id).reduce((a, b) => a + b.amount, 0);
                          const balance = memberContrib - hisabPerPerson;
                          return (
                            <div key={m.id} className="flex justify-between items-center text-xs border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                              <div>
                                <p className="font-bold text-slate-700">{m.name}</p>
                                <p className="text-[10px] text-slate-400">Paid: ₹{memberContrib}</p>
                              </div>
                              <span className={`font-bold ${balance >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                                {balance >= 0 ? 'Refund' : 'Owes'}: ₹{Math.abs(balance).toFixed(2)}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1">
        {transactions.length === 0 ? (
          <div className="text-center py-16">
            <Wallet className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-2 text-sm font-bold text-slate-800">No Transactions</h3>
            <p className="mt-1 text-sm text-slate-500">Record an expense or contribution to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date/Desc</th>
                  <th scope="col" className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</th>
                  <th scope="col" className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jamaat / Member</th>
                  <th scope="col" className="px-6 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amount</th>
                  {hasPermission(currentUserRole, 'delete_transaction') && (
                    <th scope="col" className="px-6 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(tx => {
                  const tJamaat = tx.jamaatId ? jamaats.find(j => j.id === tx.jamaatId) : null;
                  const tMember = (tJamaat && tx.memberId) ? tJamaat.members.find(m => m.id === tx.memberId) : null;
                  
                  return (
                    <tr key={tx.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-700">{tx.description}</div>
                        <div className="text-xs text-slate-400 font-medium">{new Date(tx.date).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          {tx.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-medium">
                        {tJamaat ? (
                          <>
                            <div className="text-slate-700">{tJamaat.name}</div>
                            {tMember && <div className="text-xs text-slate-400">by {tMember.name}</div>}
                          </>
                        ) : 'Global'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold">
                        <div className={`flex items-center justify-end ${tx.type === 'Contribution' ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {tx.type === 'Contribution' ? <TrendingUp className="w-4 h-4 mr-1 stroke-2" /> : <TrendingDown className="w-4 h-4 mr-1 stroke-2" />}
                          ₹{tx.amount}
                        </div>
                      </td>
                      {hasPermission(currentUserRole, 'delete_transaction') && (
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => deleteTransaction(tx.id)} className="text-slate-400 hover:text-rose-600 transition-colors">Delete</button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="relative z-50">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setShowModal(false)} />
          <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                <form onSubmit={handleCreate}>
                  <div className="bg-white px-6 py-5">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Record Transaction</h3>
                    <div className="space-y-4">
                      <div className="flex space-x-4 bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <label className="flex-1 flex items-center justify-center py-2 px-3 bg-white rounded-lg shadow-sm border border-slate-200 cursor-pointer">
                          <input type="radio" value="Expense" checked={newTx.type === 'Expense'} onChange={() => setNewTx({...newTx, type: 'Expense'})} className="mr-2 text-emerald-600 focus:ring-emerald-600" />
                          <span className="text-sm font-bold text-slate-700">Expense</span>
                        </label>
                        <label className="flex-1 flex items-center justify-center py-2 px-3 bg-white rounded-lg shadow-sm border border-slate-200 cursor-pointer">
                          <input type="radio" value="Contribution" checked={newTx.type === 'Contribution'} onChange={() => setNewTx({...newTx, type: 'Contribution'})} className="mr-2 text-emerald-600 focus:ring-emerald-600" />
                          <span className="text-sm font-bold text-slate-700">Contribution</span>
                        </label>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">{isBulk ? 'Amount Per Person (₹)' : 'Amount (₹)'}</label>
                        <input type="number" required min="1" value={newTx.amount} onChange={e => setNewTx({...newTx, amount: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Description</label>
                        <input type="text" required value={newTx.description} onChange={e => setNewTx({...newTx, description: e.target.value})} placeholder="e.g. Train tickets, Dinner" className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                      </div>

                      {newTx.type === 'Expense' && (
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Category</label>
                          <select value={newTx.category} onChange={e => setNewTx({...newTx, category: e.target.value as ExpenseCategory})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm">
                            <option value="Food">Food</option>
                            <option value="Travel">Travel</option>
                            <option value="Emergency">Emergency</option>
                            <option value="Maintenance">Masjid Maintenance</option>
                            <option value="Medical">Medical</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className={newTx.type === 'Contribution' && selectedJamaat ? "col-span-1 sm:col-span-2" : ""}>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Linked Jamaat (Optional)</label>
                          <select value={newTx.jamaatId} onChange={e => setNewTx({...newTx, jamaatId: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm">
                            <option value="">None (Global)</option>
                            {jamaats.map(j => (
                              <option key={j.id} value={j.id}>{j.name}</option>
                            ))}
                          </select>
                        </div>
                        
                        {newTx.type === 'Contribution' && selectedJamaat && (
                          <div className="col-span-1 sm:col-span-2 space-y-4 pt-2 border-t border-slate-100">
                            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                              <input type="checkbox" checked={isBulk} onChange={e => setIsBulk(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-600 w-4 h-4" />
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-emerald-800">Collect equally from all {selectedJamaat.members.length} members</span>
                                <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">
                                  Total will be: ₹{isBulk && newTx.amount ? (parseFloat(newTx.amount) * selectedJamaat.members.length).toFixed(2) : (parseFloat(newTx.amount || '0').toFixed(2))}
                                </span>
                              </div>
                            </label>

                            {!isBulk && (
                              <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">From Specific Member (Optional)</label>
                                <select value={newTx.memberId} onChange={e => setNewTx({...newTx, memberId: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm">
                                  <option value="">Unknown / General Fund</option>
                                  {selectedJamaat.members.map(m => (
                                    <option key={m.id} value={m.id}>{m.name}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Date</label>
                        <input type="date" required value={newTx.date} onChange={e => setNewTx({...newTx, date: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-50 px-6 py-4 flex flex-row-reverse border-t border-slate-100">
                    <button type="submit" className="inline-flex w-full justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-500 sm:ml-3 sm:w-auto">Save Transaction</button>
                    <button type="button" onClick={() => setShowModal(false)} className="mt-3 inline-flex w-full justify-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 hover:bg-slate-50 sm:mt-0 sm:w-auto">Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
