/**
 * Admin Products Page — /admin/products
 *
 * Features:
 *  - Full product table with image thumbnail, name, SKU, category, price, stock badge
 *  - Search (name / SKU)
 *  - Filter by category, brand, stock status
 *  - Pagination (20 per page)
 *  - Add product (opens ProductFormModal in create mode)
 *  - Edit product (opens ProductFormModal in edit mode)
 *  - Soft-delete product → moves to Trash tab
 *  - Trash tab: restore product or permanently delete
 *  - Stats bar (total, in stock, low stock, out of stock)
 */
import { useState, useEffect, useCallback } from 'react';
import { Link } from "react-router";
import { Package, X, ChevronRight, Plus, Search, Edit2, Trash2, ChevronLeft, ChevronDown, RefreshCw, AlertCircle, RotateCcw, AlertTriangle, TestTube2 } from 'lucide-react';
import ProductFormModal from '@/components/jewaco/admin/ProductFormModal';
import DeleteConfirmDialog from '@/components/jewaco/admin/DeleteConfirmDialog';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
import type { Product } from '@/lib/store';
import { DEMO_BRANDS, formatNGN } from '@/lib/store';
const STOCK_COLORS: Record<string, string> = {
  in_stock: 'bg-green-100 text-green-700',
  low_stock: 'bg-amber-100 text-amber-700',
  out_of_stock: 'bg-red-100 text-red-600'
};
const STOCK_LABELS: Record<string, string> = {
  in_stock: 'In Stock',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock'
};
interface ProductRow extends Product {
  deletedAt?: string | null;
}
interface ProductsResponse {
  products: ProductRow[];
  total: number;
  page: number;
  totalPages: number;
}
type TabMode = 'active' | 'trash';
export default function AdminProductsPage() {
  const [tab, setTab] = useState<TabMode>('active');

  // ── Filters ──
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [stockFilter, setStock] = useState('');
  const [page, setPage] = useState(1);
  const LIMIT = 20;

  // ── Data ──
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [trashData, setTrashData] = useState<ProductsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [trashLoading, setTrashLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // ── Live categories from DB (all, not filtered by product count) ──
  const [dbCategories, setDbCategories] = useState<{
    id: string;
    name: string;
    slug: string;
  }[]>([]);
  useEffect(() => {
    fetch('/api/admin/categories').then(r => r.ok ? r.json() as Promise<{
      categories: {
        id: string;
        name: string;
        slug: string;
      }[];
    }> : Promise.reject()).then(d => setDbCategories(d.categories ?? [])).catch(() => {/* silently fall back to empty */});
  }, []);

  // ── Modals ──
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [permDeleteTarget, setPermDeleteTarget] = useState<ProductRow | null>(null);
  const [permDeleteLoading, setPermDeleteLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState<string | null>(null);

  // ── Fetch active ──
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
        ...(search && {
          q: search
        }),
        ...(category && {
          category
        }),
        ...(brand && {
          brand
        }),
        ...(stockFilter && {
          status: stockFilter
        })
      });
      const res = await fetch(`/api/admin/products?${params}`);
      const json = (await res.json()) as ProductsResponse & {
        error?: string;
      };
      if (!res.ok) {
        setFetchError(json.error || 'Failed to load products');
        return;
      }
      setData(json);
    } catch {
      setFetchError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, category, brand, stockFilter, page]);

  // ── Fetch trash ──
  const fetchTrash = useCallback(async () => {
    setTrashLoading(true);
    try {
      const res = await fetch('/api/admin/products?trash=true&limit=100');
      const json = (await res.json()) as ProductsResponse & {
        error?: string;
      };
      if (res.ok) setTrashData(json);
    } catch {/* ignore */} finally {
      setTrashLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);
  useEffect(() => {
    if (tab === 'trash') fetchTrash();
  }, [tab, fetchTrash]);
  useEffect(() => {
    setPage(1);
  }, [search, category, brand, stockFilter]);

  // ── Handlers ──
  function openCreate() {
    setEditProduct(null);
    setFormOpen(true);
  }
  function openEdit(p: Product) {
    setEditProduct(p);
    setFormOpen(true);
  }
  function handleSaved(saved: Product) {
    setData(prev => {
      if (!prev) return prev;
      const exists = prev.products.findIndex(p => p.id === saved.id);
      if (exists >= 0) {
        const updated = [...prev.products];
        updated[exists] = saved;
        return {
          ...prev,
          products: updated
        };
      }
      return {
        ...prev,
        products: [saved, ...prev.products],
        total: prev.total + 1
      };
    });
  }

  // Soft-delete
  async function handleSoftDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: 'DELETE'
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
      };
      if (!res.ok || !json.success) {
        alert(json.error || 'Delete failed');
        return;
      }
      setData(prev => prev ? {
        ...prev,
        products: prev.products.filter(p => p.id !== deleteTarget.id),
        total: prev.total - 1
      } : prev);
      setDeleteTarget(null);
      // Refresh trash count
      fetchTrash();
    } catch {
      alert('Network error. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  }

  // Restore
  async function handleRestore(id: string) {
    setRestoreLoading(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          restore: true
        })
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
      };
      if (!res.ok || !json.success) {
        alert(json.error || 'Restore failed');
        return;
      }
      setTrashData(prev => prev ? {
        ...prev,
        products: prev.products.filter(p => p.id !== id),
        total: prev.total - 1
      } : prev);
      fetchProducts();
    } catch {
      alert('Network error. Please try again.');
    } finally {
      setRestoreLoading(null);
    }
  }

  // Permanent delete
  async function handlePermanentDelete() {
    if (!permDeleteTarget) return;
    setPermDeleteLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${permDeleteTarget.id}?permanent=true`, {
        method: 'DELETE'
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
      };
      if (!res.ok || !json.success) {
        alert(json.error || 'Permanent delete failed');
        return;
      }
      setTrashData(prev => prev ? {
        ...prev,
        products: prev.products.filter(p => p.id !== permDeleteTarget.id),
        total: prev.total - 1
      } : prev);
      setPermDeleteTarget(null);
    } catch {
      alert('Network error. Please try again.');
    } finally {
      setPermDeleteLoading(false);
    }
  }

  // ── Stats ──
  const products = data?.products || [];
  const inStock = products.filter(p => p.stockStatus === 'in_stock').length;
  const lowStock = products.filter(p => p.stockStatus === 'low_stock').length;
  const outOfStock = products.filter(p => p.stockStatus === 'out_of_stock').length;
  const trashCount = trashData?.total ?? 0;
  return <>
      <title>Products — Jewaco Admin</title>

      <AdminLayout title="Products" subtitle={data ? `${data.total} active products${trashCount > 0 ? ` · ${trashCount} in trash` : ''}` : 'Loading…'}>
        {/* ── Top action bar ── */}
        <div className="h-14 bg-white border-b border-gray-200 flex items-center gap-3 px-4 md:px-6 shrink-0">
          <div className="flex-1" />
          <button onClick={tab === 'active' ? fetchProducts : fetchTrash} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-500" title="Refresh">
            <RefreshCw size={16} className={loading || trashLoading ? 'animate-spin' : ''} />
          </button>
          <Link to="/admin/scraper-demo">
            <button className="flex items-center gap-2 h-9 px-4 bg-blue-50 text-blue-700 rounded-xl text-[13px] font-bold hover:bg-blue-100 transition-colors">
              <TestTube2 size={16} /> <span className="hidden sm:inline">Test Scraper</span>
            </button>
          </Link>
          <button onClick={openCreate} className="flex items-center gap-2 h-9 px-4 bg-primary text-white rounded-xl text-[13px] font-bold hover:bg-blue-700 transition-colors">
            <Plus size={16} /> Add Product
          </button>
        </div>

        <div className="p-4 md:p-6 space-y-5">

            {/* ── Stats bar ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[{
            label: 'Total Active',
            value: data?.total ?? '—',
            color: 'text-foreground',
            bg: 'bg-white'
          }, {
            label: 'In Stock',
            value: inStock,
            color: 'text-green-700',
            bg: 'bg-green-50'
          }, {
            label: 'Low Stock',
            value: lowStock,
            color: 'text-amber-700',
            bg: 'bg-amber-50'
          }, {
            label: 'Out of Stock',
            value: outOfStock,
            color: 'text-red-700',
            bg: 'bg-red-50'
          }].map(stat => <div key={stat.label} className={`${stat.bg} rounded-2xl border border-border p-4`}>
                  <p className="text-[12px] text-muted-foreground font-medium">{stat.label}</p>
                  <p className={`text-[26px] font-black mt-1 ${stat.color}`}>{stat.value}</p>
                </div>)}
            </div>

            {/* ── Tabs ── */}
            <div className="flex items-center gap-1 bg-white rounded-2xl border border-border p-1 w-fit">
              <button onClick={() => setTab('active')} className={`flex items-center gap-2 h-8 px-4 rounded-xl text-[13px] font-semibold transition-all ${tab === 'active' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                <Package size={14} />
                Active
                {data && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${tab === 'active' ? 'bg-white/20' : 'bg-muted'}`}>{data.total}</span>}
              </button>
              <button onClick={() => setTab('trash')} className={`flex items-center gap-2 h-8 px-4 rounded-xl text-[13px] font-semibold transition-all ${tab === 'trash' ? 'bg-red-500 text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                <Trash2 size={14} />
                Trash
                {trashCount > 0 && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${tab === 'trash' ? 'bg-white/20' : 'bg-red-100 text-red-600'}`}>
                    {trashCount}
                  </span>}
              </button>
            </div>

            {/* ── Active tab ── */}
            {tab === 'active' && <>
                {/* Filters */}
                <div className="bg-white rounded-2xl border border-border p-4">
                  <div className="flex flex-wrap gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or SKU…" className="w-full h-9 pl-9 pr-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
                    </div>
                    <div className="relative">
                      <select value={category} onChange={e => setCategory(e.target.value)} className="h-9 pl-3 pr-8 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none">
                        <option value="">All Categories</option>
                        {dbCategories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                    <div className="relative">
                      <select value={brand} onChange={e => setBrand(e.target.value)} className="h-9 pl-3 pr-8 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none">
                        <option value="">All Brands</option>
                        {DEMO_BRANDS.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                      </select>
                      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                    <div className="relative">
                      <select value={stockFilter} onChange={e => setStock(e.target.value)} className="h-9 pl-3 pr-8 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none">
                        <option value="">All Stock</option>
                        <option value="in_stock">In Stock</option>
                        <option value="low_stock">Low Stock</option>
                        <option value="out_of_stock">Out of Stock</option>
                      </select>
                      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                    {(search || category || brand || stockFilter) && <button onClick={() => {
                setSearch('');
                setCategory('');
                setBrand('');
                setStock('');
              }} className="h-9 px-3 rounded-xl border border-border text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground transition-colors flex items-center gap-1.5">
                        <X size={13} /> Clear
                      </button>}
                  </div>
                </div>

                {/* Table */}
                <ProductTable products={products} loading={loading} fetchError={fetchError} onRetry={fetchProducts} onEdit={openEdit} onDelete={setDeleteTarget} hasFilters={!!(search || category || brand || stockFilter)} onAddProduct={openCreate} page={page} totalPages={data?.totalPages ?? 1} total={data?.total ?? 0} limit={LIMIT} onPageChange={setPage} />
              </>}

            {/* ── Trash tab ── */}
            {tab === 'trash' && <TrashTable products={trashData?.products ?? []} loading={trashLoading} onRestore={handleRestore} onPermanentDelete={setPermDeleteTarget} restoreLoading={restoreLoading} />}
          </div>

        {/* ── Modals ── */}
        <ProductFormModal isOpen={formOpen} product={editProduct} onClose={() => setFormOpen(false)} onSaved={handleSaved} />

        {/* Soft-delete confirm */}
        <DeleteConfirmDialog isOpen={!!deleteTarget} title="Move to Trash" description={`"${deleteTarget?.name}" will be moved to the trash. You can restore it later.`} confirmLabel="Move to Trash" loading={deleteLoading} onConfirm={handleSoftDelete} onCancel={() => setDeleteTarget(null)} />

        {/* Permanent delete confirm */}
        <DeleteConfirmDialog isOpen={!!permDeleteTarget} title="Permanently Delete Product" description={`"${permDeleteTarget?.name}" will be permanently removed and cannot be recovered. This action is irreversible.`} confirmLabel="Delete Forever" loading={permDeleteLoading} onConfirm={handlePermanentDelete} onCancel={() => setPermDeleteTarget(null)} />
      </AdminLayout>
    </>;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ProductTable({
  products,
  loading,
  fetchError,
  onRetry,
  onEdit,
  onDelete,
  hasFilters,
  onAddProduct,
  page,
  totalPages,
  total,
  limit,
  onPageChange
}: {
  products: ProductRow[];
  loading: boolean;
  fetchError: string;
  onRetry: () => void;
  onEdit: (p: Product) => void;
  onDelete: (p: ProductRow) => void;
  hasFilters: boolean;
  onAddProduct: () => void;
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (p: number) => void;
}) {
  return <div className="bg-white rounded-2xl border border-border overflow-hidden">
      {fetchError && <div className="flex items-center gap-2 px-6 py-4 bg-red-50 border-b border-red-200">
          <AlertCircle size={16} className="text-red-500" />
          <p className="text-[13px] text-red-700">{fetchError}</p>
          <button onClick={onRetry} className="ml-auto text-[12px] text-primary font-semibold hover:underline">Retry</button>
        </div>}

      {loading && <div className="p-6 space-y-3">
          {Array.from({
        length: 6
      }).map((_, i) => <div key={i} className="flex items-center gap-4 animate-pulse">
              <div className="w-12 h-12 bg-gray-100 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-100 rounded w-1/3" />
                <div className="h-2.5 bg-gray-100 rounded w-1/4" />
              </div>
              <div className="h-3 bg-gray-100 rounded w-20" />
              <div className="h-6 bg-gray-100 rounded-full w-20" />
              <div className="h-8 bg-gray-100 rounded-xl w-20" />
            </div>)}
        </div>}

      {!loading && !fetchError && products.length === 0 && <div className="py-16 text-center">
          <Package size={40} className="text-muted-foreground mx-auto mb-3" />
          <p className="text-[15px] font-semibold text-foreground mb-1">No products found</p>
          <p className="text-[13px] text-muted-foreground mb-4">
            {hasFilters ? 'Try adjusting your filters' : 'Add your first product to get started'}
          </p>
          {!hasFilters && <button onClick={onAddProduct} className="flex items-center gap-2 h-9 px-4 bg-primary text-white rounded-xl text-[13px] font-bold hover:bg-blue-700 transition-colors mx-auto">
              <Plus size={15} /> Add Product
            </button>}
        </div>}

      {!loading && products.length > 0 && <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-gray-50/60">
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Product</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">SKU</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Category</th>
                  <th className="text-right px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Price</th>
                  <th className="text-center px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Stock</th>
                  <th className="text-center px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Qty</th>
                  <th className="text-right px-5 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map(product => <tr key={product.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 border border-border shrink-0">
                          {product.images[0] ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-300" /></div>}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-foreground line-clamp-1">{product.name}</p>
                          <p className="text-[11px] text-muted-foreground line-clamp-1">{product.subtitle}</p>
                          {product.featured && <span className="inline-block bg-blue-100 text-blue-700 text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5">FEATURED</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[12px] font-mono text-muted-foreground">{product.sku}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[12px] text-foreground capitalize">{product.category}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <p className="text-[13px] font-bold text-foreground">{formatNGN(product.price)}</p>
                      {product.oldPrice && <p className="text-[11px] text-muted-foreground line-through">{formatNGN(product.oldPrice)}</p>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full ${STOCK_COLORS[product.stockStatus]}`}>
                        {STOCK_LABELS[product.stockStatus]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-[13px] font-semibold text-foreground">{product.stockQty}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => onEdit(product)} className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border text-[12px] font-semibold text-foreground hover:bg-blue-50 hover:border-primary hover:text-primary transition-colors">
                          <Edit2 size={13} /> Edit
                        </button>
                        <button onClick={() => onDelete(product)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-border text-gray-400 hover:bg-red-50 hover:border-red-300 hover:text-red-500 transition-colors" title="Move to trash">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-border">
            {products.map(product => <div key={product.id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 border border-border shrink-0">
                  {product.images[0] ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-300" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-foreground line-clamp-1">{product.name}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">{product.sku}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[13px] font-bold text-foreground">{formatNGN(product.price)}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STOCK_COLORS[product.stockStatus]}`}>
                      {STOCK_LABELS[product.stockStatus]}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button onClick={() => onEdit(product)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-blue-50 hover:text-primary transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => onDelete(product)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-red-50 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>)}
          </div>

          {/* Pagination */}
          {totalPages > 1 && <div className="flex items-center justify-between px-5 py-3 border-t border-border">
              <p className="text-[12px] text-muted-foreground">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1} className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  <ChevronLeft size={15} />
                </button>
                {Array.from({
            length: Math.min(5, totalPages)
          }, (_, i) => {
            const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
            return <button key={p} onClick={() => onPageChange(p)} className={`w-8 h-8 flex items-center justify-center rounded-lg text-[13px] font-semibold transition-colors ${p === page ? 'bg-primary text-white' : 'border border-border hover:bg-muted text-foreground'}`}>
                      {p}
                    </button>;
          })}
                <button onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>}
        </>}
    </div>;
}
function TrashTable({
  products,
  loading,
  onRestore,
  onPermanentDelete,
  restoreLoading
}: {
  products: ProductRow[];
  loading: boolean;
  onRestore: (id: string) => void;
  onPermanentDelete: (p: ProductRow) => void;
  restoreLoading: string | null;
}) {
  if (loading) {
    return <div className="bg-white rounded-2xl border border-border p-6 space-y-3">
        {Array.from({
        length: 4
      }).map((_, i) => <div key={i} className="flex items-center gap-4 animate-pulse">
            <div className="w-12 h-12 bg-gray-100 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-gray-100 rounded w-1/3" />
              <div className="h-2.5 bg-gray-100 rounded w-1/4" />
            </div>
            <div className="h-8 bg-gray-100 rounded-xl w-24" />
          </div>)}
      </div>;
  }
  if (products.length === 0) {
    return <div className="bg-white rounded-2xl border border-border py-16 text-center">
        <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Trash2 size={24} className="text-gray-400" />
        </div>
        <p className="text-[15px] font-semibold text-foreground mb-1">Trash is empty</p>
        <p className="text-[13px] text-muted-foreground">Deleted products will appear here and can be restored.</p>
      </div>;
  }
  return <div className="bg-white rounded-2xl border border-border overflow-hidden">
      {/* Info banner */}
      <div className="flex items-center gap-2 px-5 py-3 bg-amber-50 border-b border-amber-200">
        <AlertTriangle size={14} className="text-amber-600 shrink-0" />
        <p className="text-[12px] text-amber-700">
          Products in trash are hidden from the store. Restore them to make them active again, or permanently delete them.
        </p>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-gray-50/60">
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Product</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">SKU</th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Price</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Deleted</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map(p => <tr key={p.id} className="hover:bg-gray-50/50 transition-colors opacity-75">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 border border-border shrink-0 grayscale">
                      {p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-300" /></div>}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-foreground line-clamp-1 line-through text-muted-foreground">{p.name}</p>
                      <p className="text-[11px] text-muted-foreground line-clamp-1">{p.subtitle}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-[12px] font-mono text-muted-foreground">{p.sku}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <p className="text-[13px] font-bold text-muted-foreground">{formatNGN(p.price)}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="text-[12px] text-muted-foreground">
                    {p.deletedAt ? new Date(p.deletedAt).toLocaleDateString('en-NG', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                }) : '—'}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => onRestore(p.id)} disabled={restoreLoading === p.id} className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-green-300 text-[12px] font-semibold text-green-700 bg-green-50 hover:bg-green-100 transition-colors disabled:opacity-60">
                      <RotateCcw size={13} className={restoreLoading === p.id ? 'animate-spin' : ''} />
                      {restoreLoading === p.id ? 'Restoring…' : 'Restore'}
                    </button>
                    <button onClick={() => onPermanentDelete(p)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-border text-gray-400 hover:bg-red-50 hover:border-red-300 hover:text-red-500 transition-colors" title="Delete permanently">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-border">
        {products.map(p => <div key={p.id} className="flex items-center gap-3 px-4 py-3 opacity-75">
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 border border-border shrink-0 grayscale">
              {p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-300" /></div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-muted-foreground line-clamp-1 line-through">{p.name}</p>
              <p className="text-[11px] text-muted-foreground font-mono">{p.sku}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Deleted {p.deletedAt ? new Date(p.deletedAt).toLocaleDateString('en-NG', {
              day: 'numeric',
              month: 'short'
            }) : ''}
              </p>
            </div>
            <div className="flex flex-col gap-1.5 shrink-0">
              <button onClick={() => onRestore(p.id)} disabled={restoreLoading === p.id} className="w-8 h-8 flex items-center justify-center rounded-lg border border-green-300 bg-green-50 text-green-600 hover:bg-green-100 transition-colors disabled:opacity-60">
                <RotateCcw size={14} className={restoreLoading === p.id ? 'animate-spin' : ''} />
              </button>
              <button onClick={() => onPermanentDelete(p)} className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-red-50 hover:text-red-500 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          </div>)}
      </div>
    </div>;
}
