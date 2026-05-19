import React, { useState } from 'react';
import { useAppStore } from '../lib/store';
import { hasPermission } from '../lib/permissions';
import { Plus, Building2, MapPin } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function Masjids() {
  const { masjids, addMasjid, deleteMasjid, currentUserRole } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [newMasjid, setNewMasjid] = useState({
    name: '',
    address: '',
    capacity: '',
    contactPerson: '',
    phone: ''
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMasjid.name) return;

    addMasjid({
      id: uuidv4(),
      name: newMasjid.name,
      address: newMasjid.address,
      capacity: parseInt(newMasjid.capacity) || 0,
      contactPerson: newMasjid.contactPerson,
      phone: newMasjid.phone
    });
    
    setShowModal(false);
    setNewMasjid({ name: '', address: '', capacity: '', contactPerson: '', phone: '' });
  };

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-slate-800 sm:truncate sm:text-3xl sm:tracking-tight">
            Masjids Directory
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Database of available masjids, capacities, and contact information.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          {hasPermission(currentUserRole, 'manage_masjids') && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
            >
              <Plus className="-ml-0.5 mr-1.5 h-5 w-5" />
              Add Masjid
            </button>
          )}
        </div>
      </div>

      {masjids.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <Building2 className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-2 text-sm font-bold text-slate-800">No Masjids</h3>
          <p className="mt-1 text-sm text-slate-500">Add masjids to build your directory for easier route planning.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {masjids.map((masjid) => (
            <div key={masjid.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 flex items-center">
                      <Building2 className="w-5 h-5 mr-2 text-emerald-600" />
                      {masjid.name}
                    </h3>
                  </div>
                </div>
                
                <div className="mt-5 space-y-3 text-sm text-slate-600">
                  <div className="flex items-start">
                    <MapPin className="mr-3 w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                    <span className="font-medium">{masjid.address || 'No address provided'}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">Capacity</span>
                    <span className="font-medium">{masjid.capacity ? `${masjid.capacity} persons` : 'Unknown'}</span>
                  </div>
                  {(masjid.contactPerson || masjid.phone) && (
                    <div className="pt-4 mt-4 border-t border-slate-50">
                      <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">Contact Person</span>
                      <p>{masjid.contactPerson || 'N/A'}</p>
                      <p>{masjid.phone}</p>
                    </div>
                  )}
                </div>
              </div>
              {hasPermission(currentUserRole, 'manage_masjids') && (
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end">
                  <button 
                    onClick={() => deleteMasjid(masjid.id)}
                    className="text-sm font-bold text-rose-600 hover:text-rose-500 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="relative z-50">
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowModal(false)} />
          <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                <form onSubmit={handleCreate}>
                  <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                    <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Add a Masjid</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-900">Masjid Name</label>
                        <input type="text" required value={newMasjid.name} onChange={e => setNewMasjid({...newMasjid, name: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-emerald-600 sm:text-sm" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900">Address</label>
                        <textarea rows={2} value={newMasjid.address} onChange={e => setNewMasjid({...newMasjid, address: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-emerald-600 sm:text-sm" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900">Hosting Capacity (Persons)</label>
                        <input type="number" value={newMasjid.capacity} onChange={e => setNewMasjid({...newMasjid, capacity: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-emerald-600 sm:text-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-900">Contact Name</label>
                          <input type="text" value={newMasjid.contactPerson} onChange={e => setNewMasjid({...newMasjid, contactPerson: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-emerald-600 sm:text-sm" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-900">Phone</label>
                          <input type="tel" value={newMasjid.phone} onChange={e => setNewMasjid({...newMasjid, phone: e.target.value})} className="mt-2 block w-full rounded-md border-0 py-1.5 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-emerald-600 sm:text-sm" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                    <button type="submit" className="inline-flex w-full justify-center rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 sm:ml-3 sm:w-auto">Save Masjid</button>
                    <button type="button" onClick={() => setShowModal(false)} className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto">Cancel</button>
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
