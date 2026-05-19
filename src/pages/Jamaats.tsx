import React, { useState } from 'react';
import { useAppStore } from '../lib/store';
import { hasPermission } from '../lib/permissions';
import { Plus, Users, MapPin, Calendar, X, Edit, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { JamaatType, Member, Role, Jamaat, RouteActivity } from '../types';

function ManageMembersModal({ jamaat, onClose }: { jamaat: Jamaat, onClose: () => void }) {
  const { updateJamaat } = useAppStore();
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState<Partial<Member>>({
    name: '',
    role: 'Member',
    phone: '',
    emergencyContact: ''
  });

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    let updatedMembers;
    if (editingMember) {
      updatedMembers = jamaat.members.map(m => 
        m.id === editingMember.id ? { ...m, ...formData } as Member : m
      );
    } else {
      updatedMembers = [...jamaat.members, { id: uuidv4(), ...formData } as Member];
    }

    updateJamaat(jamaat.id, { members: updatedMembers });
    setEditingMember(null);
    setFormData({ name: '', role: 'Member', phone: '', emergencyContact: '' });
  };

  const handleDeleteMember = (memberId: string) => {
    updateJamaat(jamaat.id, { members: jamaat.members.filter(m => m.id !== memberId) });
  };

  const startEdit = (m: Member) => {
    setEditingMember(m);
    setFormData({ name: m.name, role: m.role, phone: m.phone, emergencyContact: m.emergencyContact });
  };

  return (
    <div className="relative z-50">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
          <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Members: {jamaat.name}</h3>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="flex flex-col md:flex-row overflow-hidden flex-1">
              {/* Form Section */}
              {hasPermission(useAppStore.getState().currentUserRole, 'manage_members') && (
                <div className="p-6 md:w-1/2 border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50 overflow-y-auto">
                  <h4 className="text-sm font-bold text-slate-800 mb-4">{editingMember ? 'Edit Member' : 'Add New Member'}</h4>
                  <form onSubmit={handleSaveMember} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Name</label>
                      <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Role</label>
                      <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm">
                        <option value="Amir">Amir</option>
                        <option value="Mutakalim">Mutakalim</option>
                        <option value="Rahbar">Rahbar</option>
                        <option value="Khidmat">Khidmat</option>
                        <option value="Member">Member</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Phone</label>
                      <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Emergency Contact</label>
                      <input type="tel" value={formData.emergencyContact} onChange={e => setFormData({...formData, emergencyContact: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                    </div>
                    <div className="pt-2 flex space-x-3">
                      <button type="submit" className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-500">
                        {editingMember ? 'Update' : 'Add Member'}
                      </button>
                      {editingMember && (
                        <button type="button" onClick={() => { setEditingMember(null); setFormData({ name: '', role: 'Member', phone: '', emergencyContact: '' }); }} className="flex-1 rounded-lg bg-white px-3 py-2 text-sm font-bold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* Members List */}
              <div className={`p-6 overflow-y-auto ${hasPermission(useAppStore.getState().currentUserRole, 'manage_members') ? 'md:w-1/2' : 'w-full'}`}>
                <h4 className="text-sm font-bold text-slate-800 mb-4">Current Members ({jamaat.members.length})</h4>
                <div className="space-y-3">
                  {jamaat.members.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-white shadow-sm">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-bold text-slate-800 truncate">{m.name}</p>
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            {m.role}
                          </span>
                        </div>
                        {(m.phone || m.emergencyContact) && (
                          <div className="mt-1 text-xs text-slate-500">
                            {m.phone && <span>📞 {m.phone}</span>}
                            {m.phone && m.emergencyContact && <span className="mx-2">•</span>}
                            {m.emergencyContact && <span>🆘 {m.emergencyContact}</span>}
                          </div>
                        )}
                      </div>
                      {hasPermission(useAppStore.getState().currentUserRole, 'manage_members') && (
                        <div className="flex items-center space-x-2 ml-4">
                          <button onClick={() => startEdit(m)} className="text-slate-400 hover:text-emerald-600"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteMember(m.id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      )}
                    </div>
                  ))}
                  {jamaat.members.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">No members added yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ManageRoutesModal({ jamaat, onClose }: { jamaat: Jamaat, onClose: () => void }) {
  const { updateJamaat, masjids, currentUserRole } = useAppStore();
  const [editingRoute, setEditingRoute] = useState<RouteActivity | null>(null);
  const [formData, setFormData] = useState<Partial<RouteActivity>>({
    masjidId: '',
    arrivalDate: new Date().toISOString().split('T')[0],
    departureDate: new Date().toISOString().split('T')[0],
    status: 'Planned',
    notes: ''
  });

  const handleSaveRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.masjidId) return;

    let updatedRoutes;
    if (editingRoute) {
      updatedRoutes = jamaat.routes.map(r => 
        r.id === editingRoute.id ? { ...r, ...formData } as RouteActivity : r
      );
    } else {
      updatedRoutes = [...jamaat.routes, { id: uuidv4(), ...formData } as RouteActivity];
    }

    updateJamaat(jamaat.id, { routes: updatedRoutes });
    setEditingRoute(null);
    setFormData({ masjidId: '', arrivalDate: new Date().toISOString().split('T')[0], departureDate: new Date().toISOString().split('T')[0], status: 'Planned', notes: '' });
  };

  const handleDeleteRoute = (routeId: string) => {
    updateJamaat(jamaat.id, { routes: jamaat.routes.filter(r => r.id !== routeId) });
  };

  const startEdit = (r: RouteActivity) => {
    setEditingRoute(r);
    setFormData({ masjidId: r.masjidId, arrivalDate: r.arrivalDate, departureDate: r.departureDate, status: r.status, notes: r.notes });
  };

  return (
    <div className="relative z-50">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
          <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-3xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Routes: {jamaat.name}</h3>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="flex flex-col md:flex-row overflow-hidden flex-1">
              {/* Form Section */}
              {hasPermission(currentUserRole, 'manage_routes') && (
                <div className="p-6 md:w-5/12 border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50 overflow-y-auto">
                  <h4 className="text-sm font-bold text-slate-800 mb-4">{editingRoute ? 'Edit Route' : 'Add New Route'}</h4>
                  <form onSubmit={handleSaveRoute} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Masjid</label>
                      <select required value={formData.masjidId} onChange={e => setFormData({...formData, masjidId: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm">
                        <option value="" disabled>Select Masjid</option>
                        {masjids.map(m => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Arrival</label>
                        <input type="date" required value={formData.arrivalDate} onChange={e => setFormData({...formData, arrivalDate: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Departure</label>
                        <input type="date" required value={formData.departureDate} onChange={e => setFormData({...formData, departureDate: e.target.value})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Status</label>
                      <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as 'Planned' | 'Active' | 'Completed'})} className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm">
                        <option value="Planned">Planned</option>
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Notes</label>
                      <input type="text" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Optional remarks" className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm" />
                    </div>
                    <div className="pt-2 flex space-x-3">
                      <button type="submit" className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-500">
                        {editingRoute ? 'Update' : 'Add Route'}
                      </button>
                      {editingRoute && (
                        <button type="button" onClick={() => { setEditingRoute(null); setFormData({ masjidId: '', arrivalDate: new Date().toISOString().split('T')[0], departureDate: new Date().toISOString().split('T')[0], status: 'Planned', notes: '' }); }} className="flex-1 rounded-lg bg-white px-3 py-2 text-sm font-bold text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* Routes List */}
              <div className={`p-6 overflow-y-auto ${hasPermission(currentUserRole, 'manage_routes') ? 'md:w-7/12' : 'w-full'}`}>
                <h4 className="text-sm font-bold text-slate-800 mb-4">Itinerary ({jamaat.routes.length})</h4>
                <div className="space-y-3">
                  {jamaat.routes.sort((a,b) => new Date(a.arrivalDate).getTime() - new Date(b.arrivalDate).getTime()).map(r => {
                    const masjid = masjids.find(m => m.id === r.masjidId);
                    return (
                      <div key={r.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-white shadow-sm">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-bold text-slate-800 truncate">{masjid?.name || 'Unknown Masjid'}</p>
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider
                              ${r.status === 'Active' ? 'bg-amber-100 text-amber-700' :
                                r.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                'bg-slate-100 text-slate-600'}`}>
                              {r.status}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-slate-500 font-medium">
                            {new Date(r.arrivalDate).toLocaleDateString()} - {new Date(r.departureDate).toLocaleDateString()}
                          </div>
                          {r.notes && (
                            <p className="mt-1 text-xs text-slate-400 italic">{r.notes}</p>
                          )}
                        </div>
                        {hasPermission(currentUserRole, 'manage_routes') && (
                          <div className="flex items-center space-x-2 ml-4">
                            <button onClick={() => startEdit(r)} className="text-slate-400 hover:text-emerald-600"><Edit className="w-4 h-4" /></button>
                            <button onClick={() => handleDeleteRoute(r.id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {jamaat.routes.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">No routes added yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Jamaats() {
  const { jamaats, addJamaat, deleteJamaat, currentUserRole } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [managingMembersFor, setManagingMembersFor] = useState<Jamaat | null>(null);
  const [managingRoutesFor, setManagingRoutesFor] = useState<Jamaat | null>(null);
  const [newJamaat, setNewJamaat] = useState({
    name: '',
    type: '3-day' as JamaatType,
    startDate: new Date().toISOString().split('T')[0],
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJamaat.name) return;
    
    // Add amir by default
    const defaultAmir: Member = {
      id: uuidv4(),
      name: 'Amir Name',
      role: 'Amir',
      phone: '',
      emergencyContact: ''
    };

    addJamaat({
      id: uuidv4(),
      name: newJamaat.name,
      type: newJamaat.type,
      startDate: newJamaat.startDate,
      members: [defaultAmir],
      routes: []
    });
    
    setShowModal(false);
    setNewJamaat({ name: '', type: '3-day', startDate: new Date().toISOString().split('T')[0] });
  };

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-slate-800 sm:truncate sm:text-3xl sm:tracking-tight">
            Jamaats & Routes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage active jamaats, their members, and travel routes.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          {hasPermission(currentUserRole, 'create_jamaat') && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
            >
              <Plus className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
              New Jamaat
            </button>
          )}
        </div>
      </div>

      {jamaats.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <Users className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-2 text-sm font-bold text-slate-800">No Jamaats</h3>
          <p className="mt-1 text-sm text-slate-500">Get started by creating a new jamaat.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {jamaats.map((jamaat) => (
            <div key={jamaat.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-slate-800">{jamaat.name}</h3>
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                    {jamaat.type}
                  </span>
                </div>
                
                <div className="mt-5 space-y-3">
                  <div className="flex items-center text-sm text-slate-600 font-medium">
                    <Calendar className="mr-3 w-4 h-4 text-slate-400" />
                    Started: {new Date(jamaat.startDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center text-sm text-slate-600 font-medium cursor-pointer hover:text-emerald-600 transition-colors" onClick={() => setManagingMembersFor(jamaat)}>
                    <Users className="mr-3 w-4 h-4 text-slate-400" />
                    {jamaat.members.length} Members
                    {jamaat.members.length > 0 && ` (${jamaat.members.find(m => m.role === 'Amir')?.name || 'No Amir'})`}
                  </div>
                  <div className="flex items-center text-sm text-slate-600 font-medium">
                    <MapPin className="mr-3 w-4 h-4 text-slate-400" />
                    {jamaat.routes.length} Route stops planned
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-between items-center">
                <div className="flex space-x-4">
                  <button onClick={() => setManagingRoutesFor(jamaat)} className="text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-emerald-600 transition-colors">
                    Route
                  </button>
                  <button onClick={() => setManagingMembersFor(jamaat)} className="text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-emerald-600 transition-colors">
                    Members
                  </button>
                </div>
                {hasPermission(currentUserRole, 'delete_jamaat') && (
                  <button 
                    onClick={() => deleteJamaat(jamaat.id)}
                    className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Creation Modal */}
      {showModal && (
        <div className="relative z-50">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setShowModal(false)} />
          <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md">
                <form onSubmit={handleCreate}>
                  <div className="bg-white px-6 py-5">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Create New Jamaat</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Name / Origin</label>
                        <input
                          type="text"
                          required
                          value={newJamaat.name}
                          onChange={(e) => setNewJamaat({ ...newJamaat, name: e.target.value })}
                          className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm"
                          placeholder="e.g. Mumbai Jamaat"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Type</label>
                        <select
                          value={newJamaat.type}
                          onChange={(e) => setNewJamaat({ ...newJamaat, type: e.target.value as JamaatType })}
                          className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm"
                        >
                          <option value="3-day">3-Day</option>
                          <option value="40-day">40-Day</option>
                          <option value="4-month">4-Month</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Start Date</label>
                        <input
                          type="date"
                          required
                          value={newJamaat.startDate}
                          onChange={(e) => setNewJamaat({ ...newJamaat, startDate: e.target.value })}
                          className="block w-full rounded-lg border-0 py-2 px-3 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-50 px-6 py-4 flex flex-row-reverse border-t border-slate-100">
                    <button type="submit" className="inline-flex w-full justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-500 sm:ml-3 sm:w-auto">
                      Create Jamaat
                    </button>
                    <button type="button" onClick={() => setShowModal(false)} className="mt-3 inline-flex w-full justify-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 hover:bg-slate-50 sm:mt-0 sm:w-auto">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {managingMembersFor && (
        <ManageMembersModal 
          jamaat={jamaats.find(j => j.id === managingMembersFor.id) || managingMembersFor} 
          onClose={() => setManagingMembersFor(null)} 
        />
      )}

      {managingRoutesFor && (
        <ManageRoutesModal 
          jamaat={jamaats.find(j => j.id === managingRoutesFor.id) || managingRoutesFor} 
          onClose={() => setManagingRoutesFor(null)} 
        />
      )}
    </div>
  );
}
