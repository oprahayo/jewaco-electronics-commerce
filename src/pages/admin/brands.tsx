/**
 * Admin Brands Page — /admin/brands
 * Full CRUD: list, add, edit, delete brands.
 * Accessible by store_keeper, manager, super_admin.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus, Edit2, Trash2, Loader2, AlertCircle, CheckCircle,
  Zap, Search, X, Save, ImageIcon, Upload,
} from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';

interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  sortOrder: number;
  createdAt: string;
}

export default function AdminBrandsPage() {
  const [brands, setBrands]     = useState<Brand[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [search, setSearch]     = useState('');

  // Form state
  const [formOpen, setFormOpen]     = useState(false);
  const [editTarget, setEditTarget] = useState<Brand | null>(null);
  const [formName, setFormName]     = useState('');
  const [formLogo, setFormLogo]     = useState('');
  const [formSort, setFormSort]     = useState('0');
  const [formError, setFormError]   = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError]     = useState('');

  // File upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const fetchBrands = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res  = await fetch('/api/admin/brands');
      const data = await res.json() as { brands?: Brand[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to load');
      setBrands(data.brands ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load brands');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBrands(); }, [fetchBrands]);

  function openAdd() {
    setEditTarget(null);
    setFormName('');
    setFormLogo('');
    setFormSort('0');
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(b: Brand) {
    setEditTarget(b);
    setFormName(b.name);
    setFormLogo(b.logo ?? '');
    setFormSort(String(b.sortOrder));
    setFormError('');
    setFormOpen(true);
  }

  async function handleLogoUpload(file: File) {
    setUploading(true);
    setFormError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json() as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      
      setFormLogo(data.url!);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) { setFormError('Name is required'); return; }
    setFormLoading(true);
    setFormError('');
    try {
      const url    = editTarget ? `/api/admin/brands/${editTarget.id}` : '/api/admin/brands';
      const method = editTarget ? 'PUT' : 'POST';
      const res    = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formName.trim(), logo: formLogo.trim() || null, sortOrder: Number(formSort) }),
      });
      const data = await res.json() as { brand?: Brand; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setFormOpen(false);
      setSuccessMsg(editTarget ? 'Brand updated!' : 'Brand created!');
      setTimeout(() => setSuccessMsg(''), 3000);
      await fetchBrands();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      const res  = await fetch(`/api/admin/brands/${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Delete failed');
      setDeleteTarget(null);
      setSuccessMsg('Brand deleted!');
      setTimeout(() => setSuccessMsg(''), 3000);
      await fetchBrands();
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  }

  const filtered = brands.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Brands" subtitle="Manage product brands">
      <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-black text-foreground">Brands</h1>
            <p className="text-[13px] text-muted-foreground">{brands.length} total</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-[13px] font-bold hover:bg-blue-700 transition-colors"
          >
            <Plus size={15} /> Add Brand
          </button>
        </div>

        {/* Success toast */}
        {successMsg && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            <CheckCircle size={16} className="text-green-600 shrink-0" />
            <p className="text-[13px] text-green-800 font-medium">{successMsg}</p>
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search brands…"
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-border bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={24} className="animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="flex items-center gap-2 p-6 text-red-600">
              <AlertCircle size={16} /> <span className="text-[13px]">{error}</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Zap size={32} className="mx-auto text-muted-foreground mb-3" />
              <p className="text-[14px] font-semibold text-foreground">No brands yet</p>
              <p className="text-[12px] text-muted-foreground mt-1">Add your first brand to get started</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">Brand</th>
                  <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Slug</th>
                  <th className="text-center px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Order</th>
                  <th className="px-4 py-3 w-24"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr key={b.id} className={`border-b border-border last:border-0 ${i % 2 === 0 ? '' : 'bg-muted/10'}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {b.logo ? (
                          <img src={b.logo} alt={b.name} className="w-8 h-8 object-contain rounded" />
                        ) : (
                          <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                            <ImageIcon size={14} className="text-muted-foreground" />
                          </div>
                        )}
                        <span className="text-[14px] font-semibold text-foreground">{b.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-[12px] font-mono text-muted-foreground">{b.slug}</span>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className="text-[13px] text-muted-foreground">{b.sortOrder}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(b)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => { setDeleteTarget(b); setDeleteError(''); }}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Add / Edit Modal ── */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-black">{editTarget ? 'Edit Brand' : 'Add Brand'}</h2>
              <button onClick={() => setFormOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Brand Name <span className="text-red-500">*</span></label>
                <input
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Apple"
                  className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Logo Upload */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Brand Logo (optional)</label>
                
                {/* Upload button */}
                <div
                  className="border-2 border-dashed border-primary/40 rounded-xl p-4 text-center cursor-pointer hover:bg-primary/5 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => e.target.files?.[0] && handleLogoUpload(e.target.files[0])}
                  />
                  <Upload size={20} className="mx-auto text-primary mb-1" />
                  <p className="text-[12px] font-semibold text-foreground">Click to upload logo</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">PNG, JPG, SVG recommended</p>
                </div>

                {/* Loading state */}
                {uploading && (
                  <div className="mt-2 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    <Loader2 size={14} className="animate-spin text-primary" />
                    <span className="text-[12px] text-primary">Uploading...</span>
                  </div>
                )}

                {/* Preview */}
                {formLogo && !uploading && (
                  <div className="mt-3 flex items-center gap-3 bg-muted/30 rounded-lg p-3">
                    <img
                      src={formLogo}
                      alt="Logo preview"
                      className="w-12 h-12 object-contain rounded border border-border bg-white"
                      onError={e => (e.currentTarget.style.display = 'none')}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold text-foreground truncate">Logo uploaded</p>
                      <p className="text-[10px] text-muted-foreground truncate">{formLogo}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormLogo('')}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Sort order */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Sort Order</label>
                <input
                  type="number"
                  value={formSort}
                  onChange={e => setFormSort(e.target.value)}
                  min="0"
                  className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <p className="text-[11px] text-muted-foreground mt-1">Lower numbers appear first.</p>
              </div>

              {formError && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  <AlertCircle size={14} className="text-red-500 shrink-0" />
                  <p className="text-[12px] text-red-700">{formError}</p>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 h-11 rounded-xl border border-border text-[13px] font-semibold hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 h-11 rounded-xl bg-primary text-white text-[13px] font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {formLoading ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  {editTarget ? 'Save Changes' : 'Create Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
                <Trash2 size={22} className="text-red-500" />
              </div>
              <h3 className="text-[16px] font-black">Delete "{deleteTarget.name}"?</h3>
              <p className="text-[13px] text-muted-foreground mt-1">
                This cannot be undone. Products using this brand must be reassigned first.
              </p>
            </div>
            {deleteError && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-[12px] text-red-700">{deleteError}</p>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 h-11 rounded-xl border border-border text-[13px] font-semibold hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="flex-1 h-11 rounded-xl bg-red-500 text-white text-[13px] font-bold hover:bg-red-600 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {deleteLoading ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
