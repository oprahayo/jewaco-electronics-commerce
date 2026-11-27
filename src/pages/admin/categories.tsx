/**
 * Admin Categories Page — /admin/categories
 * Full CRUD: list, add, edit, delete categories.
 * Accessible by store_keeper, manager, super_admin.
 */
import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Edit2, Trash2, Loader2, AlertCircle, CheckCircle,
  Tag, Search, X, Save,
} from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
  createdAt: string;
}

const EMOJI_SUGGESTIONS = ['📱', '💻', '🎧', '📺', '🎮', '📷', '⌚', '🖨️', '🔋', '💡', '🖥️', '⌨️', '🖱️', '📦', '🔌', '📡'];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');

  // Form state
  const [formOpen, setFormOpen]     = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [formName, setFormName]     = useState('');
  const [formIcon, setFormIcon]     = useState('📦');
  const [formSort, setFormSort]     = useState('0');
  const [formError, setFormError]   = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError]     = useState('');

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res  = await fetch('/api/admin/categories');
      const data = await res.json() as { categories?: Category[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to load');
      setCategories(data.categories ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  function openAdd() {
    setEditTarget(null);
    setFormName('');
    setFormIcon('📦');
    setFormSort('0');
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(cat: Category) {
    setEditTarget(cat);
    setFormName(cat.name);
    setFormIcon(cat.icon);
    setFormSort(String(cat.sortOrder));
    setFormError('');
    setFormOpen(true);
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) { setFormError('Name is required'); return; }
    setFormLoading(true);
    setFormError('');
    try {
      const url    = editTarget ? `/api/admin/categories/${editTarget.id}` : '/api/admin/categories';
      const method = editTarget ? 'PUT' : 'POST';
      const res    = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formName.trim(), icon: formIcon, sortOrder: Number(formSort) }),
      });
      const data = await res.json() as { category?: Category; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setFormOpen(false);
      setSuccessMsg(editTarget ? 'Category updated!' : 'Category created!');
      setTimeout(() => setSuccessMsg(''), 3000);
      await fetchCategories();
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
      const res  = await fetch(`/api/admin/categories/${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Delete failed');
      setDeleteTarget(null);
      setSuccessMsg('Category deleted!');
      setTimeout(() => setSuccessMsg(''), 3000);
      await fetchCategories();
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeleteLoading(false);
    }
  }

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Categories" subtitle="Manage product categories">
      <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-black text-foreground">Categories</h1>
            <p className="text-[13px] text-muted-foreground">{categories.length} total</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-[13px] font-bold hover:bg-blue-700 transition-colors"
          >
            <Plus size={15} /> Add Category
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
            placeholder="Search categories…"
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
              <Tag size={32} className="mx-auto text-muted-foreground mb-3" />
              <p className="text-[14px] font-semibold text-foreground">No categories yet</p>
              <p className="text-[12px] text-muted-foreground mt-1">Add your first category to get started</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">Category</th>
                  <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Slug</th>
                  <th className="text-center px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Order</th>
                  <th className="px-4 py-3 w-24"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cat, i) => (
                  <tr key={cat.id} className={`border-b border-border last:border-0 ${i % 2 === 0 ? '' : 'bg-muted/10'}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-[22px]">{cat.icon}</span>
                        <span className="text-[14px] font-semibold text-foreground">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-[12px] font-mono text-muted-foreground">{cat.slug}</span>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className="text-[13px] text-muted-foreground">{cat.sortOrder}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(cat)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => { setDeleteTarget(cat); setDeleteError(''); }}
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
              <h2 className="text-[17px] font-black">{editTarget ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={() => setFormOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Name <span className="text-red-500">*</span></label>
                <input
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Smartphones"
                  className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Icon */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Icon (emoji)</label>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-[32px]">{formIcon}</span>
                  <input
                    value={formIcon}
                    onChange={e => setFormIcon(e.target.value)}
                    maxLength={2}
                    placeholder="📦"
                    className="w-20 h-10 px-3 rounded-xl border border-border bg-muted/30 text-[18px] text-center focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {EMOJI_SUGGESTIONS.map(e => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setFormIcon(e)}
                      className={`w-9 h-9 rounded-lg text-[18px] flex items-center justify-center transition-colors ${
                        formIcon === e ? 'bg-primary/10 ring-2 ring-primary' : 'hover:bg-muted'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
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
                <p className="text-[11px] text-muted-foreground mt-1">Lower numbers appear first. 0 = default.</p>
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
                  {editTarget ? 'Save Changes' : 'Create Category'}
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
                This cannot be undone. Products using this category must be reassigned first.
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
