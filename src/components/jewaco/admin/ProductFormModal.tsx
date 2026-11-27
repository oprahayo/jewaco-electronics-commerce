/**
 * ProductFormModal — Create / Edit product
 *
 * Sections:
 *  1. Basic info (name, subtitle, SKU, category, brand)
 *  2. Pricing (price, old price)
 *  3. Stock (qty, status, negotiation toggle, featured toggle)
 *  4. Images (URL list + add/remove)
 *  5. Description
 *  6. Specifications (dynamic key-value rows)
 *  7. Tags
 */
import { useState, useEffect, useRef } from 'react';
import {
  X, Plus, Trash2, Loader2, AlertCircle, ImagePlus, GripVertical,
  ChevronDown, Upload, CheckCircle, Link as LinkIcon,
} from 'lucide-react';
import type { Product } from '@/lib/store';

interface DBCategory { id: string; name: string; slug: string; icon: string }
interface DBBrand    { id: string; name: string; slug: string }

interface Props {
  isOpen: boolean;
  product?: Product | null;   // null = create mode
  onClose: () => void;
  onSaved: (product: Product) => void;
}

type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

const STOCK_OPTIONS: { value: StockStatus; label: string; color: string }[] = [
  { value: 'in_stock',      label: 'In Stock',      color: 'text-green-600' },
  { value: 'low_stock',     label: 'Low Stock',     color: 'text-amber-600' },
  { value: 'out_of_stock',  label: 'Out of Stock',  color: 'text-red-600'   },
];

interface SpecRow { label: string; value: string }

function emptyForm() {
  return {
    name: '',
    subtitle: '',
    sku: '',
    category: '',
    brand: '',
    price: '',
    oldPrice: '',
    stockQty: '0',
    stockStatus: 'in_stock' as StockStatus,
    negotiationEnabled: false,
    featured: false,
    description: '',
    tags: '',
    images: [] as string[],
    specs: [] as SpecRow[],
  };
}

export default function ProductFormModal({ isOpen, product, onClose, onSaved }: Props) {
  const isEdit = !!product;
  const [form, setForm] = useState(emptyForm());
  const [newImageUrl, setNewImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState<string>('basic');

  // DB-driven categories & brands
  const [categories, setCategories] = useState<DBCategory[]>([]);
  const [brands, setBrands]         = useState<DBBrand[]>([]);

  // Multi-image upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress]   = useState<{ name: string; done: boolean }[]>([]);

  // Product scraper state
  const [scraperUrl, setScraperUrl]       = useState('');
  const [scraping, setScraping]           = useState(false);
  const [scraperError, setScraperError]   = useState('');
  const [scraperSuccess, setScraperSuccess] = useState(false);

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Fetch categories & brands when modal opens
  useEffect(() => {
    if (!isOpen) return;
    Promise.all([
      fetch('/api/admin/categories').then(r => r.json()) as Promise<{ categories: DBCategory[] }>,
      fetch('/api/brands').then(r => r.json())     as Promise<{ brands: DBBrand[] }>,
    ]).then(([catData, brandData]) => {
      setCategories(catData.categories ?? []);
      setBrands(brandData.brands ?? []);
    }).catch(() => { /* silently fall back to empty */ });
  }, [isOpen]);

  // Populate form when editing
  useEffect(() => {
    if (product) {
      setForm({
        name:               product.name,
        subtitle:           product.subtitle,
        sku:                product.sku,
        category:           product.category,
        brand:              product.brand,
        price:              String(product.price),
        oldPrice:           product.oldPrice ? String(product.oldPrice) : '',
        stockQty:           String(product.stockQty),
        stockStatus:        product.stockStatus,
        negotiationEnabled: product.negotiationEnabled,
        featured:           product.featured,
        description:        product.description,
        tags:               product.tags.join(', '),
        images:             [...product.images],
        specs:              product.specifications.map(s => ({ label: s.label, value: s.value })),
      });
    } else {
      setForm(emptyForm());
    }
    setError('');
    setActiveSection('basic');
  }, [product, isOpen]);

  if (!isOpen) return null;

  function set(field: string, value: unknown) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function addImage() {
    const url = newImageUrl.trim();
    if (!url) return;
    setForm(prev => ({ ...prev, images: [...prev.images, url] }));
    setNewImageUrl('');
  }

  function removeImage(i: number) {
    setForm(prev => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }));
  }

  // Drag and drop handlers
  function handleDragStart(index: number) {
    setDraggedIndex(index);
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newImages = [...form.images];
    const draggedImage = newImages[draggedIndex];
    newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedImage);
    
    setForm(prev => ({ ...prev, images: newImages }));
    setDraggedIndex(index);
  }

  function handleDragEnd() {
    setDraggedIndex(null);
  }

  function setMainImage(index: number) {
    if (index === 0) return; // Already main
    const newImages = [...form.images];
    const mainImage = newImages[index];
    newImages.splice(index, 1);
    newImages.unshift(mainImage);
    setForm(prev => ({ ...prev, images: newImages }));
  }

  function addSpec() {
    setForm(prev => ({ ...prev, specs: [...prev.specs, { label: '', value: '' }] }));
  }

  function updateSpec(i: number, field: 'label' | 'value', val: string) {
    setForm(prev => {
      const specs = [...prev.specs];
      specs[i] = { ...specs[i], [field]: val };
      return { ...prev, specs };
    });
  }

  function removeSpec(i: number) {
    setForm(prev => ({ ...prev, specs: prev.specs.filter((_, idx) => idx !== i) }));
  }

  // Upload multiple image files → /shared-storage/public/assets/uploads/products/
  async function handleFileUpload(files: FileList) {
    if (!files.length) return;
    const fileArr = Array.from(files);
    setUploadProgress(fileArr.map(f => ({ name: f.name, done: false })));
    const uploaded: string[] = [];
    for (let i = 0; i < fileArr.length; i++) {
      const file = fileArr[i];
      const fd   = new FormData();
      fd.append('file', file);
      try {
        const res  = await fetch('/api/admin/upload-image', { method: 'POST', body: fd });
        const data = await res.json() as { url?: string; error?: string };
        if (res.ok && data.url) {
          uploaded.push(data.url);
          setUploadProgress(prev => prev.map((p, idx) => idx === i ? { ...p, done: true } : p));
        }
      } catch { /* skip failed file */ }
    }

    setForm(prev => ({ ...prev, images: [...prev.images, ...uploaded] }));
    setTimeout(() => setUploadProgress([]), 2000);
  }

  // Scrape product from URL
  async function handleScrapeProduct() {
    if (!scraperUrl.trim()) {
      setScraperError('Please enter a product URL');
      return;
    }
    setScraping(true);
    setScraperError('');
    setScraperSuccess(false);
    try {
      const res = await fetch('/api/admin/scrape-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: scraperUrl.trim() }),
      });
      const data = await res.json() as {
        product?: {
          name: string;
          description: string;
          price?: number;
          images: string[];
          specs?: { label: string; value: string }[];
          brand?: string;
          category?: string;
        };
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? 'Scraping failed');

      const p = data.product!;
      
      // Match category to DB (case-insensitive), fallback to "Other"
      let matchedCategory = '';
      if (p.category) {
        const cat = categories.find(c => 
          c.name.toLowerCase() === p.category!.toLowerCase() ||
          c.name.toLowerCase().includes(p.category!.toLowerCase()) ||
          p.category!.toLowerCase().includes(c.name.toLowerCase())
        );
        if (cat) {
          matchedCategory = cat.name;
        } else {
          // No match found - select "Other" if it exists
          const otherCat = categories.find(c => c.name.toLowerCase() === 'other');
          matchedCategory = otherCat ? otherCat.name : '';
        }
      }

      // Match brand to DB (case-insensitive), fallback to "Other"
      let matchedBrand = '';
      if (p.brand) {
        const brand = brands.find(b => 
          b.name.toLowerCase() === p.brand!.toLowerCase() ||
          b.name.toLowerCase().includes(p.brand!.toLowerCase()) ||
          p.brand!.toLowerCase().includes(b.name.toLowerCase())
        );
        if (brand) {
          matchedBrand = brand.name;
        } else {
          // No match found - select "Other" if it exists
          const otherBrand = brands.find(b => b.name.toLowerCase() === 'other');
          matchedBrand = otherBrand ? otherBrand.name : '';
        }
      }

      setForm(prev => ({
        ...prev,
        name:        p.name || prev.name,
        description: p.description || prev.description,
        price:       p.price ? String(p.price) : prev.price,
        images:      p.images.length ? p.images : prev.images,
        specs:       p.specs?.length ? p.specs : prev.specs,
        brand:       matchedBrand || prev.brand,
        category:    matchedCategory || prev.category,
      }));
      setScraperSuccess(true);
      setTimeout(() => setScraperSuccess(false), 3000);
      setScraperUrl('');
    } catch (e) {
      setScraperError(e instanceof Error ? e.message : 'Scraping failed');
    } finally {
      setScraping(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.name.trim())     { setError('Product name is required'); return; }
    if (!form.sku.trim())      { setError('SKU is required'); return; }
    if (!form.category)        { setError('Category is required'); return; }
    if (!form.brand)           { setError('Brand is required'); return; }
    if (!form.price || isNaN(Number(form.price))) { setError('Valid price is required'); return; }

    setLoading(true);
    try {
      const payload = {
        name:               form.name.trim(),
        subtitle:           form.subtitle.trim(),
        sku:                form.sku.trim(),
        category:           form.category,
        brand:              form.brand,
        price:              Number(form.price),
        oldPrice:           form.oldPrice ? Number(form.oldPrice) : undefined,
        stockQty:           Number(form.stockQty),
        stockStatus:        form.stockStatus,
        negotiationEnabled: form.negotiationEnabled,
        featured:           form.featured,
        description:        form.description.trim(),
        tags:               form.tags.split(',').map(t => t.trim()).filter(Boolean),
        images:             form.images,
        specifications:     form.specs.filter(s => s.label && s.value),
      };

      const url    = isEdit ? `/api/admin/products/${product!.id}` : '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res  = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json() as { product?: Product; error?: string };

      if (!res.ok || !data.product) {
        setError(data.error || 'Save failed. Please try again.');
        return;
      }

      onSaved(data.product);
      onClose();
    } catch {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  const sections = [
    { id: 'basic',   label: 'Basic Info' },
    { id: 'pricing', label: 'Pricing & Stock' },
    { id: 'images',  label: 'Images' },
    { id: 'desc',    label: 'Description' },
    { id: 'specs',   label: 'Specifications' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[680px] max-h-[92vh] flex flex-col mx-4">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="text-[17px] font-black text-foreground">
              {isEdit ? 'Edit Product' : 'Add New Product'}
            </h2>
            {isEdit && <p className="text-[12px] text-muted-foreground font-mono">{product!.sku}</p>}
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
            <X size={18} />
          </button>
        </div>

        {/* Section tabs */}
        <div className="flex gap-1 px-6 py-2 border-b border-border overflow-x-auto shrink-0">
          {sections.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSection(s.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${
                activeSection === s.id
                  ? 'bg-primary text-white'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Product Scraper (only in create mode) */}
        {!isEdit && (
          <div className="px-6 py-4 bg-blue-50 border-b border-blue-200">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <label className="block text-[11px] font-bold text-blue-900 mb-1.5 uppercase tracking-wide">
                  Quick Import from URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={scraperUrl}
                    onChange={e => setScraperUrl(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleScrapeProduct())}
                    placeholder="Paste product link (Jumia, Konga, Amazon, etc.)"
                    className="flex-1 h-9 px-3 rounded-lg border border-blue-300 bg-white text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button
                    type="button"
                    onClick={handleScrapeProduct}
                    disabled={scraping}
                    className="h-9 px-4 bg-primary text-white rounded-lg text-[12px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-1.5"
                  >
                    {scraping ? <Loader2 size={14} className="animate-spin" /> : <LinkIcon size={14} />}
                    {scraping ? 'Importing…' : 'Import'}
                  </button>
                </div>
                {scraperError && (
                  <div className="flex items-center gap-1.5 mt-2 text-red-600">
                    <AlertCircle size={12} />
                    <p className="text-[11px]">{scraperError}</p>
                  </div>
                )}
                {scraperSuccess && (
                  <div className="flex items-center gap-1.5 mt-2 text-green-700">
                    <CheckCircle size={12} />
                    <p className="text-[11px] font-medium">Product imported! Review and edit below.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Form body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-6 py-5 space-y-4">

            {/* ── Basic Info ── */}
            {activeSection === 'basic' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={e => set('name', e.target.value)}
                      placeholder="e.g. iPhone 15 Pro Max"
                      className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">Subtitle / Variant</label>
                    <input
                      type="text"
                      value={form.subtitle}
                      onChange={e => set('subtitle', e.target.value)}
                      placeholder="e.g. 256GB • Natural Titanium"
                      className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">
                      SKU <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={e => set('sku', e.target.value.toUpperCase())}
                      placeholder="e.g. APL-IP15PM-256"
                      className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={form.category}
                        onChange={e => set('category', e.target.value)}
                        className="w-full h-10 px-3 pr-8 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none"
                      >
                        <option value="">Select category…</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.name}>{c.icon} {c.name}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">
                      Brand <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={form.brand}
                        onChange={e => set('brand', e.target.value)}
                        className="w-full h-10 px-3 pr-8 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none"
                      >
                        <option value="">Select brand…</option>
                        {brands.map(b => (
                          <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={e => set('tags', e.target.value)}
                      placeholder="e.g. smartphone, apple, 5g, flagship"
                      className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                </div>
              </>
            )}

            {/* ── Pricing & Stock ── */}
            {activeSection === 'pricing' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">
                      Selling Price (₦) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={e => set('price', e.target.value)}
                      placeholder="e.g. 1250000"
                      className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">Old / Crossed Price (₦)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.oldPrice}
                      onChange={e => set('oldPrice', e.target.value)}
                      placeholder="e.g. 1450000"
                      className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">Stock Quantity</label>
                    <input
                      type="number"
                      min="0"
                      value={form.stockQty}
                      onChange={e => set('stockQty', e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-foreground mb-1.5">Stock Status</label>
                    <div className="relative">
                      <select
                        value={form.stockStatus}
                        onChange={e => set('stockStatus', e.target.value as StockStatus)}
                        className="w-full h-10 px-3 pr-8 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary appearance-none"
                      >
                        {STOCK_OPTIONS.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-3 pt-2">
                  {[
                    { field: 'negotiationEnabled', label: 'Allow Price Negotiation', desc: 'Customers can submit offers on this product' },
                    { field: 'featured',           label: 'Featured Product',        desc: 'Show in featured sections on the homepage' },
                  ].map(toggle => (
                    <div key={toggle.field} className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/20">
                      <div>
                        <p className="text-[13px] font-semibold text-foreground">{toggle.label}</p>
                        <p className="text-[11px] text-muted-foreground">{toggle.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => set(toggle.field, !form[toggle.field as keyof typeof form])}
                        className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                          form[toggle.field as keyof typeof form] ? 'bg-primary' : 'bg-gray-200'
                        }`}
                      >
                        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                          form[toggle.field as keyof typeof form] ? 'translate-x-5' : 'translate-x-0.5'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Images ── */}
            {activeSection === 'images' && (
              <div className="space-y-4">
                <p className="text-[12px] text-muted-foreground">The first image is used as the main product photo.</p>

                {/* Upload area */}
                <div
                  className="border-2 border-dashed border-primary/40 rounded-2xl p-5 text-center cursor-pointer hover:bg-primary/5 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); if (e.dataTransfer.files.length) handleFileUpload(e.dataTransfer.files); }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={e => e.target.files && handleFileUpload(e.target.files)}
                  />
                  <Upload size={24} className="mx-auto text-primary mb-2" />
                  <p className="text-[13px] font-semibold text-foreground">Click or drag to upload images</p>
                  <p className="text-[11px] text-muted-foreground mt-1">Select multiple files at once — JPG, PNG, WebP</p>
                </div>

                {/* Upload progress */}
                {uploadProgress.length > 0 && (
                  <div className="space-y-1.5">
                    {uploadProgress.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 bg-muted/30 rounded-lg px-3 py-2">
                        {p.done
                          ? <CheckCircle size={14} className="text-green-500 shrink-0" />
                          : <Loader2 size={14} className="animate-spin text-primary shrink-0" />
                        }
                        <span className="text-[12px] text-foreground truncate flex-1">{p.name}</span>
                        <span className="text-[11px] text-muted-foreground">{p.done ? 'Done' : 'Uploading…'}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Existing images grid */}
                {form.images.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                      Drag to reorder • First image is main
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {form.images.map((url, i) => (
                        <div
                          key={i}
                          draggable
                          onDragStart={() => handleDragStart(i)}
                          onDragOver={(e) => handleDragOver(e, i)}
                          onDragEnd={handleDragEnd}
                          className={`relative group rounded-xl overflow-hidden border-2 aspect-square bg-gray-50 cursor-move transition-all ${
                            draggedIndex === i ? 'border-primary opacity-50 scale-95' : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <img
                            src={url}
                            alt={`Image ${i + 1}`}
                            className="w-full h-full object-cover pointer-events-none"
                            onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/200x200?text=Error'; }}
                          />
                          
                          {/* Main badge */}
                          {i === 0 && (
                            <span className="absolute top-2 left-2 bg-primary text-white text-[9px] font-bold px-2 py-1 rounded-md shadow-sm">
                              MAIN
                            </span>
                          )}
                          
                          {/* Drag handle */}
                          <div className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                            <GripVertical size={14} className="text-gray-600" />
                          </div>
                          
                          {/* Set as main button (only for non-main images) */}
                          {i !== 0 && (
                            <button
                              type="button"
                              onClick={() => setMainImage(i)}
                              className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
                            >
                              Set as Main
                            </button>
                          )}
                          
                          {/* Delete button */}
                          <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="absolute bottom-2 right-2 w-7 h-7 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-600"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add by URL */}
                <div>
                  <p className="text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Or add by URL</p>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={e => setNewImageUrl(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImage())}
                      placeholder="https://example.com/image.jpg"
                      className="flex-1 h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={addImage}
                      className="h-10 px-4 bg-primary text-white rounded-xl text-[13px] font-semibold hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                    >
                      <ImagePlus size={15} /> Add
                    </button>
                  </div>
                </div>

                {form.images.length === 0 && uploadProgress.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-[12px] text-muted-foreground">No images added yet</p>
                  </div>
                )}
              </div>
            )}

            {/* ── Description ── */}
            {activeSection === 'desc' && (
              <div>
                <label className="block text-[12px] font-semibold text-foreground mb-1.5">Product Description</label>
                <textarea
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                  placeholder="Describe the product — features, what's in the box, warranty info…"
                  rows={10}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                />
                <p className="text-[11px] text-muted-foreground mt-1">{form.description.length} characters</p>
              </div>
            )}

            {/* ── Specifications ── */}
            {activeSection === 'specs' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[12px] text-muted-foreground">Add technical specifications shown on the product page.</p>
                  <button
                    type="button"
                    onClick={addSpec}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-[12px] font-semibold hover:bg-blue-700 transition-colors"
                  >
                    <Plus size={13} /> Add Row
                  </button>
                </div>

                {form.specs.length === 0 ? (
                  <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center">
                    <GripVertical size={28} className="text-muted-foreground mx-auto mb-2" />
                    <p className="text-[13px] text-muted-foreground">No specifications yet</p>
                    <p className="text-[11px] text-muted-foreground mt-1">Click "Add Row" to add spec entries</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {/* Header */}
                    <div className="grid grid-cols-[1fr_1fr_32px] gap-2 px-1">
                      <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Label</span>
                      <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Value</span>
                    </div>
                    {form.specs.map((spec, i) => (
                      <div key={i} className="grid grid-cols-[1fr_1fr_32px] gap-2 items-center">
                        <input
                          type="text"
                          value={spec.label}
                          onChange={e => updateSpec(i, 'label', e.target.value)}
                          placeholder="e.g. RAM"
                          className="h-9 px-3 rounded-lg border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={e => updateSpec(i, 'value', e.target.value)}
                          placeholder="e.g. 8GB"
                          className="h-9 px-3 rounded-lg border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpec(i)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-white border-t border-border px-6 py-4 flex items-center gap-3 shrink-0">
            {error && (
              <div className="flex-1 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                <AlertCircle size={14} className="text-red-500 shrink-0" />
                <p className="text-[12px] text-red-700">{error}</p>
              </div>
            )}
            {!error && <div className="flex-1" />}
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-10 px-5 rounded-xl border-2 border-border text-foreground font-semibold text-[13px] hover:bg-muted transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-6 rounded-xl bg-primary text-white font-bold text-[13px] hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {loading
                ? <><Loader2 size={15} className="animate-spin" /> Saving…</>
                : isEdit ? 'Save Changes' : 'Create Product'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
