/**
 * Delivery Addresses — /account/addresses
 *
 * Fully functional: add, edit, delete, set default.
 * Addresses are stored in the user_address DB table.
 */
import { useState } from 'react';
import { Link } from "react-router";
import { ArrowLeft, MapPin, Plus, Pencil, Trash2, Star, X, Loader2, CheckCircle, AlertCircle, Home, Briefcase } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import { useAddresses, type UserAddress, type AddressInput } from '@/hooks/useAddresses';
const NIGERIAN_STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'];
const LABEL_OPTIONS = [{
  value: 'Home',
  icon: Home,
  color: 'text-blue-500'
}, {
  value: 'Work',
  icon: Briefcase,
  color: 'text-purple-500'
}, {
  value: 'Other',
  icon: MapPin,
  color: 'text-gray-500'
}];
const EMPTY_FORM: AddressInput = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  isDefault: false
};
function AddressForm({
  initial,
  onSave,
  onCancel,
  saving,
  error
}: {
  initial: AddressInput;
  onSave: (data: AddressInput) => void;
  onCancel: () => void;
  saving: boolean;
  error: string;
}) {
  const [form, setForm] = useState<AddressInput>(initial);
  const set = (k: keyof AddressInput, v: string | boolean) => setForm(f => ({
    ...f,
    [k]: v
  }));
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(form);
  }
  return <form onSubmit={handleSubmit} className="space-y-4">
      {/* Label selector */}
      <div>
        <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wide mb-2">Address Label</label>
        <div className="flex gap-2">
          {LABEL_OPTIONS.map(opt => <button key={opt.value} type="button" onClick={() => set('label', opt.value)} className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 text-[12px] font-semibold transition-all ${form.label === opt.value ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-gray-300'}`}>
              <opt.icon size={14} className={form.label === opt.value ? 'text-primary' : opt.color} />
              {opt.value}
            </button>)}
        </div>
      </div>

      {/* Full name */}
      <div>
        <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Full Name *</label>
        <input required value={form.fullName} onChange={e => set('fullName', e.target.value)} placeholder="e.g. Adebayo Okonkwo" className="w-full h-11 px-3 rounded-xl border border-border text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
      </div>

      {/* Phone */}
      <div>
        <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Phone Number *</label>
        <input required type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="e.g. +234 801 234 5678" className="w-full h-11 px-3 rounded-xl border border-border text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
      </div>

      {/* Street */}
      <div>
        <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wide mb-1.5">Street Address *</label>
        <input required value={form.street} onChange={e => set('street', e.target.value)} placeholder="e.g. 15 Admiralty Way, Lekki Phase 1" className="w-full h-11 px-3 rounded-xl border border-border text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
      </div>

      {/* City + State */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wide mb-1.5">City *</label>
          <input required value={form.city} onChange={e => set('city', e.target.value)} placeholder="e.g. Lagos" className="w-full h-11 px-3 rounded-xl border border-border text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wide mb-1.5">State *</label>
          <select required value={form.state} onChange={e => set('state', e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white">
            <option value="">Select state</option>
            {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Set as default */}
      <label className="flex items-center gap-3 cursor-pointer py-1">
        <div onClick={() => set('isDefault', !form.isDefault)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${form.isDefault ? 'bg-primary border-primary' : 'border-gray-300'}`}>
          {form.isDefault && <CheckCircle size={12} className="text-white" />}
        </div>
        <span className="text-[13px] font-medium text-foreground">Set as default delivery address</span>
      </label>

      {error && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
          <AlertCircle size={13} className="text-red-500 shrink-0" />
          <p className="text-[12px] text-red-700">{error}</p>
        </div>}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel} className="flex-1 h-11 rounded-xl border-2 border-border text-[13px] font-bold text-muted-foreground hover:bg-muted transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="flex-1 h-11 rounded-xl bg-primary text-white text-[13px] font-bold hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
          {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : 'Save Address'}
        </button>
      </div>
    </form>;
}
function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault
}: {
  address: UserAddress;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
}) {
  const labelOpt = LABEL_OPTIONS.find(l => l.value === address.label) ?? LABEL_OPTIONS[2];
  const LabelIcon = labelOpt.icon;
  return <div className={`bg-white rounded-2xl border-2 p-4 transition-all ${address.isDefault ? 'border-primary shadow-md' : 'border-border'}`}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center ${labelOpt.color}`}>
            <LabelIcon size={15} />
          </div>
          <div>
            <span className="text-[13px] font-bold text-foreground">{address.label}</span>
            {address.isDefault && <span className="ml-2 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                Default
              </span>}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onEdit} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-blue-50 text-blue-500 transition-colors">
            <Pencil size={14} />
          </button>
          <button onClick={onDelete} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50 text-red-400 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-0.5">
        <p className="text-[13px] font-semibold text-foreground">{address.fullName}</p>
        <p className="text-[12px] text-muted-foreground">{address.street}</p>
        <p className="text-[12px] text-muted-foreground">{address.city}, {address.state}</p>
        <p className="text-[12px] text-muted-foreground">{address.phone}</p>
      </div>

      {!address.isDefault && <button onClick={onSetDefault} className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-primary hover:underline">
          <Star size={11} />
          Set as default
        </button>}
    </div>;
}
type Mode = 'list' | 'add' | 'edit';
export default function AddressesPage() {
  const {
    addresses,
    loading,
    error,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefault
  } = useAddresses();
  const [mode, setMode] = useState<Mode>('list');
  const [editTarget, setEditTarget] = useState<UserAddress | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  function showSuccess(msg: string) {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  }
  async function handleSave(data: AddressInput) {
    setSaving(true);
    setFormError('');
    try {
      if (mode === 'edit' && editTarget) {
        const result = await updateAddress(editTarget.id, data);
        if (!result) {
          setFormError('Failed to update address. Please try again.');
          return;
        }
        showSuccess('Address updated successfully');
      } else {
        const result = await createAddress(data);
        if (!result) {
          setFormError('Failed to save address. Please try again.');
          return;
        }
        showSuccess('Address added successfully');
      }
      setMode('list');
      setEditTarget(null);
    } finally {
      setSaving(false);
    }
  }
  async function handleDelete(id: string) {
    setDeleting(true);
    const ok = await deleteAddress(id);
    setDeleting(false);
    setDeleteId(null);
    if (ok) showSuccess('Address removed');
  }
  async function handleSetDefault(id: string) {
    await setDefault(id);
    showSuccess('Default address updated');
  }
  const formInitial: AddressInput = editTarget ? {
    label: editTarget.label,
    fullName: editTarget.fullName,
    phone: editTarget.phone,
    street: editTarget.street,
    city: editTarget.city,
    state: editTarget.state,
    isDefault: editTarget.isDefault
  } : EMPTY_FORM;
  return <>
      <title>Delivery Addresses — Jewaco</title>
      <div className="app-shell pb-safe">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-border h-14 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            {mode !== 'list' ? <button onClick={() => {
            setMode('list');
            setEditTarget(null);
            setFormError('');
          }} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
                <ArrowLeft size={20} />
              </button> : <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
                <ArrowLeft size={20} />
              </Link>}
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-blue-500" />
              <h1 className="text-[16px] font-bold">
                {mode === 'add' ? 'Add Address' : mode === 'edit' ? 'Edit Address' : 'Delivery Addresses'}
              </h1>
            </div>
          </div>
          {mode === 'list' && <button onClick={() => {
          setMode('add');
          setEditTarget(null);
          setFormError('');
        }} className="flex items-center gap-1.5 text-[13px] font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-xl hover:bg-primary/20 transition-colors">
              <Plus size={14} />
              Add
            </button>}
        </header>

        {/* Success toast */}
        {successMsg && <div className="mx-4 mt-3 flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2.5">
            <CheckCircle size={14} className="text-green-500 shrink-0" />
            <p className="text-[12px] text-green-700 font-medium">{successMsg}</p>
          </div>}

        <div className="px-4 py-4">
          {/* ── ADD / EDIT form ── */}
          {(mode === 'add' || mode === 'edit') && <AddressForm initial={formInitial} onSave={handleSave} onCancel={() => {
          setMode('list');
          setEditTarget(null);
          setFormError('');
        }} saving={saving} error={formError} />}

          {/* ── LIST ── */}
          {mode === 'list' && <>
              {loading ? <div className="py-16 text-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-[13px] text-muted-foreground mt-3">Loading addresses…</p>
                </div> : error ? <div className="py-12 text-center">
                  <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
                  <p className="text-[14px] font-bold">Failed to load addresses</p>
                </div> : addresses.length === 0 ? <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                    <MapPin size={28} className="text-blue-400" />
                  </div>
                  <p className="text-[15px] font-bold text-foreground">No saved addresses</p>
                  <p className="text-[13px] text-muted-foreground mt-1 max-w-xs">
                    Save your delivery addresses here for faster checkout.
                  </p>
                  <button onClick={() => setMode('add')} className="mt-5 flex items-center gap-2 bg-primary text-white text-[13px] font-bold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors">
                    <Plus size={16} />
                    Add Address
                  </button>
                </div> : <div className="space-y-3">
                  {addresses.map(addr => <AddressCard key={addr.id} address={addr} onEdit={() => {
              setEditTarget(addr);
              setMode('edit');
              setFormError('');
            }} onDelete={() => setDeleteId(addr.id)} onSetDefault={() => handleSetDefault(addr.id)} />)}
                  <button onClick={() => setMode('add')} className="w-full h-12 rounded-2xl border-2 border-dashed border-primary/40 text-primary text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors">
                    <Plus size={16} />
                    Add Another Address
                  </button>
                </div>}
            </>}
        </div>

        {/* Delete confirmation modal */}
        {deleteId && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-[480px] bg-white rounded-t-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-black">Remove Address?</h3>
                <button onClick={() => setDeleteId(null)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
                  <X size={18} />
                </button>
              </div>
              <p className="text-[13px] text-muted-foreground">This address will be permanently removed from your account.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="flex-1 h-11 rounded-xl border-2 border-border text-[13px] font-bold text-muted-foreground hover:bg-muted transition-colors">
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteId)} disabled={deleting} className="flex-1 h-11 rounded-xl bg-red-500 text-white text-[13px] font-bold hover:bg-red-600 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {deleting ? <><Loader2 size={14} className="animate-spin" /> Removing…</> : 'Remove'}
                </button>
              </div>
            </div>
          </div>}

        <BottomNav />
      </div>
    </>;
}
