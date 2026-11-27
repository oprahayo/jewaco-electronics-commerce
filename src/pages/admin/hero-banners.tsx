/**
 * Admin Hero Banners & Marquee — /admin/hero-banners
 * Manage homepage hero carousel slides and alert ticker messages.
 * Accessible by manager, super_admin.
 */
import { useState, useEffect, useRef } from 'react';
import {
  Plus, Edit2, Trash2, Loader2, AlertCircle, CheckCircle,
  Upload, X, Save, GripVertical, Image as ImageIcon, AlertTriangle,
} from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  bgColor: string;
  sortOrder: number;
}

export default function AdminHeroBanners() {
  // Hero slides state
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');

  // Marquee messages state
  const [marqueeMessages, setMarqueeMessages] = useState<string[]>([]);
  const [newMessage, setNewMessage] = useState('');

  // Slide form state
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<HeroSlide | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formCtaText, setFormCtaText] = useState('');
  const [formCtaLink, setFormCtaLink] = useState('');
  const [formBgColor, setFormBgColor] = useState('#1a1a2e');
  const [formError, setFormError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Drag state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [slidesRes, settingsRes] = await Promise.all([
        fetch('/api/admin/hero-slides'),
        fetch('/api/settings'),
      ]);

      if (slidesRes.ok) {
        const data = await slidesRes.json() as { slides: HeroSlide[] };
        setSlides(data.slides || []);
      }

      if (settingsRes.ok) {
        const settings = await settingsRes.json() as { alertTickerMessages?: string };
        const messages = settings.alertTickerMessages
          ? JSON.parse(settings.alertTickerMessages)
          : [];
        setMarqueeMessages(messages);
      }
    } catch (e) {
      console.error('Failed to fetch data:', e);
    } finally {
      setLoading(false);
    }
  }

  // Slide CRUD
  function openAdd() {
    setEditTarget(null);
    setFormTitle('');
    setFormSubtitle('');
    setFormImage('');
    setFormCtaText('Shop Now');
    setFormCtaLink('/products');
    setFormBgColor('#1a1a2e');
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(slide: HeroSlide) {
    setEditTarget(slide);
    setFormTitle(slide.title);
    setFormSubtitle(slide.subtitle);
    setFormImage(slide.image);
    setFormCtaText(slide.ctaText);
    setFormCtaLink(slide.ctaLink);
    setFormBgColor(slide.bgColor);
    setFormError('');
    setFormOpen(true);
  }

  async function handleImageUpload(file: File) {
    setUploadingImage(true);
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

      setFormImage(data.url!);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSlideSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim() || !formImage.trim()) {
      setFormError('Title and image are required');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const method = editTarget ? 'PUT' : 'POST';
      const url = editTarget ? `/api/admin/hero-slides/${editTarget.id}` : '/api/admin/hero-slides';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle.trim(),
          subtitle: formSubtitle.trim(),
          image: formImage.trim(),
          ctaText: formCtaText.trim(),
          ctaLink: formCtaLink.trim(),
          bgColor: formBgColor,
          sortOrder: editTarget?.sortOrder ?? slides.length,
        }),
      });

      const data = await res.json() as { slide?: HeroSlide; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to save slide');

      await fetchData();
      setFormOpen(false);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSlide(id: string) {
    if (!confirm('Delete this slide?')) return;

    try {
      const res = await fetch(`/api/admin/hero-slides/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');

      await fetchData();
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Failed to delete');
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  }

  // Drag and drop
  function handleDragStart(index: number) {
    setDraggedIndex(index);
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newSlides = [...slides];
    const draggedSlide = newSlides[draggedIndex];
    newSlides.splice(draggedIndex, 1);
    newSlides.splice(index, 0, draggedSlide);

    // Update sortOrder
    newSlides.forEach((s, i) => { s.sortOrder = i; });

    setSlides(newSlides);
    setDraggedIndex(index);
  }

  async function handleDragEnd() {
    setDraggedIndex(null);

    // Save new order
    try {
      await fetch('/api/admin/hero-slides/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slides: slides.map(s => ({ id: s.id, sortOrder: s.sortOrder })) }),
      });
    } catch (e) {
      console.error('Failed to save order:', e);
    }
  }

  // Marquee messages
  function addMessage() {
    if (!newMessage.trim()) return;
    setMarqueeMessages([...marqueeMessages, newMessage.trim()]);
    setNewMessage('');
  }

  function removeMessage(index: number) {
    setMarqueeMessages(marqueeMessages.filter((_, i) => i !== index));
  }

  async function saveMarqueeMessages() {
    setSaving(true);
    setSaveError('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertTickerMessages: JSON.stringify(marqueeMessages) }),
      });

      if (!res.ok) throw new Error('Failed to save');

      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Failed to save');
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout title="Hero Banners & Marquee">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="shrink-0 border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[20px] font-black text-foreground">Hero Banners & Marquee</h1>
              <p className="text-[13px] text-muted-foreground mt-0.5">
                Manage homepage carousel and alert ticker messages
              </p>
            </div>

            {saveStatus === 'success' && (
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2">
                <CheckCircle size={16} className="text-green-600" />
                <span className="text-[13px] font-semibold text-green-700">Saved successfully</span>
              </div>
            )}

            {saveStatus === 'error' && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
                <AlertCircle size={16} className="text-red-600" />
                <span className="text-[13px] font-semibold text-red-700">{saveError || 'Save failed'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={32} className="animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Hero Slides */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-[16px] font-bold">Hero Carousel Slides</h2>
                    <p className="text-[12px] text-muted-foreground mt-0.5">
                      Drag to reorder • First slide shows first
                    </p>
                  </div>
                  <button
                    onClick={openAdd}
                    className="flex items-center gap-2 bg-primary text-white text-[13px] font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    <Plus size={16} /> Add Slide
                  </button>
                </div>

                {slides.length === 0 ? (
                  <div className="text-center py-12 bg-muted/30 rounded-xl">
                    <ImageIcon size={32} className="mx-auto text-muted-foreground mb-2" />
                    <p className="text-[13px] text-muted-foreground">No slides yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {slides.map((slide, i) => (
                      <div
                        key={slide.id}
                        draggable
                        onDragStart={() => handleDragStart(i)}
                        onDragOver={(e) => handleDragOver(e, i)}
                        onDragEnd={handleDragEnd}
                        className={`flex items-center gap-4 bg-muted/30 rounded-xl p-4 cursor-move transition-all ${
                          draggedIndex === i ? 'opacity-50 scale-95' : ''
                        }`}
                      >
                        {/* Drag handle */}
                        <GripVertical size={20} className="text-muted-foreground shrink-0" />

                        {/* Preview — desktop ratio thumbnail */}
                        <div className="rounded-lg overflow-hidden bg-gray-100 shrink-0" style={{ width: 128, aspectRatio: '16/5' }}>
                          <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-bold text-foreground truncate">{slide.title}</p>
                          <p className="text-[12px] text-muted-foreground truncate">{slide.subtitle}</p>
                          <p className="text-[11px] text-muted-foreground mt-1">
                            CTA: {slide.ctaText} → {slide.ctaLink}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => openEdit(slide)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteSlide(slide.id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Marquee Messages */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle size={20} className="text-red-600" />
                  <h2 className="text-[16px] font-bold">Alert Ticker Messages</h2>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4">
                  <p className="text-[12px] text-yellow-800">
                    These messages scroll at the bottom of the homepage to alert customers about important information.
                  </p>
                </div>

                {/* Add message */}
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addMessage()}
                    placeholder="Enter alert message..."
                    className="flex-1 h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button
                    onClick={addMessage}
                    className="h-10 px-4 bg-primary text-white rounded-xl text-[13px] font-semibold hover:bg-blue-700 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {/* Messages list */}
                {marqueeMessages.length === 0 ? (
                  <div className="text-center py-8 bg-muted/30 rounded-xl">
                    <p className="text-[13px] text-muted-foreground">No messages yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 mb-4">
                    {marqueeMessages.map((msg, i) => (
                      <div key={i} className="flex items-center gap-3 bg-muted/30 rounded-lg px-3 py-2">
                        <span className="flex-1 text-[13px] text-foreground">{msg}</span>
                        <button
                          onClick={() => removeMessage(i)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Save button */}
                <button
                  onClick={saveMarqueeMessages}
                  disabled={saving}
                  className="w-full h-10 bg-primary text-white rounded-xl text-[13px] font-bold hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? 'Saving...' : 'Save Messages'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Slide Form Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-black">{editTarget ? 'Edit Slide' : 'Add Slide'}</h2>
              <button onClick={() => setFormOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSlideSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Title <span className="text-red-500">*</span></label>
                <input
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="e.g. Premium Electronics"
                  className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Subtitle</label>
                <input
                  value={formSubtitle}
                  onChange={e => setFormSubtitle(e.target.value)}
                  placeholder="e.g. Up to 40% off on selected items"
                  className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Banner Image <span className="text-red-500">*</span></label>

                {/* Size guide */}
                <div className="mb-3 rounded-xl border border-blue-200 bg-blue-50 p-3 space-y-2">
                  <p className="text-[11px] font-bold text-blue-800 uppercase tracking-wide">Recommended Image Sizes</p>
                  <div className="grid grid-cols-2 gap-2">
                    {/* Desktop guide */}
                    <div className="bg-white rounded-lg border border-blue-100 p-2">
                      <p className="text-[10px] font-bold text-blue-700 mb-1.5">🖥 Desktop</p>
                      <div
                        className="w-full bg-gradient-to-r from-blue-100 to-blue-200 rounded flex items-center justify-center text-blue-500"
                        style={{ aspectRatio: '16/5' }}
                      >
                        <span className="text-[9px] font-bold">16 : 5</span>
                      </div>
                      <p className="text-[10px] text-blue-700 mt-1 font-semibold text-center">1200 × 375 px</p>
                      <p className="text-[9px] text-blue-500 text-center">Wide banner, short height</p>
                    </div>
                    {/* Mobile guide */}
                    <div className="bg-white rounded-lg border border-blue-100 p-2 flex flex-col items-center">
                      <p className="text-[10px] font-bold text-blue-700 mb-1.5">📱 Mobile</p>
                      <div
                        className="bg-gradient-to-b from-blue-100 to-blue-200 rounded flex items-center justify-center text-blue-500"
                        style={{ aspectRatio: '4/3', width: '60%' }}
                      >
                        <span className="text-[9px] font-bold">4 : 3</span>
                      </div>
                      <p className="text-[10px] text-blue-700 mt-1 font-semibold text-center">800 × 600 px</p>
                      <p className="text-[9px] text-blue-500 text-center">Square-ish, portrait-friendly</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-blue-600">
                    💡 <strong>Best practice:</strong> Upload a <strong>1200 × 600 px</strong> image — it will crop cleanly on both desktop and mobile. Keep important content centred.
                  </p>
                </div>

                <div
                  className="border-2 border-dashed border-primary/40 rounded-xl p-5 text-center cursor-pointer hover:bg-primary/5 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                  />
                  <Upload size={24} className="mx-auto text-primary mb-2" />
                  <p className="text-[13px] font-semibold text-foreground">Click to upload banner</p>
                  <p className="text-[11px] text-muted-foreground mt-1">JPG, PNG, WebP • Max 5 MB</p>
                </div>

                {uploadingImage && (
                  <div className="mt-2 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    <Loader2 size={14} className="animate-spin text-primary" />
                    <span className="text-[12px] text-primary">Uploading...</span>
                  </div>
                )}

                {formImage && !uploadingImage && (
                  <div className="mt-3 space-y-2">
                    {/* Desktop preview */}
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground mb-1">🖥 Desktop preview (16:5)</p>
                      <div className="rounded-lg overflow-hidden border border-border w-full" style={{ aspectRatio: '16/5' }}>
                        <img src={formImage} alt="Desktop preview" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    {/* Mobile preview */}
                    <div className="flex gap-3 items-start">
                      <div>
                        <p className="text-[10px] font-semibold text-muted-foreground mb-1">📱 Mobile preview (4:3)</p>
                        <div className="rounded-lg overflow-hidden border border-border" style={{ aspectRatio: '4/3', width: 140 }}>
                          <img src={formImage} alt="Mobile preview" className="w-full h-full object-cover" />
                        </div>
                      </div>
                      <div className="flex-1 bg-muted/30 rounded-lg p-2 mt-5">
                        <p className="text-[10px] text-muted-foreground">The same image is used for both. It crops from the centre, so keep your key content in the middle of the image.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CTA Text */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Button Text</label>
                <input
                  value={formCtaText}
                  onChange={e => setFormCtaText(e.target.value)}
                  placeholder="e.g. Shop Now"
                  className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* CTA Link */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Button Link</label>
                <input
                  value={formCtaLink}
                  onChange={e => setFormCtaLink(e.target.value)}
                  placeholder="e.g. /products"
                  className="w-full h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Background Color */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Background Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formBgColor}
                    onChange={e => setFormBgColor(e.target.value)}
                    className="w-12 h-10 rounded-lg border border-border cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formBgColor}
                    onChange={e => setFormBgColor(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl border border-border bg-muted/30 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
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
                  className="flex-1 h-10 border border-border rounded-xl text-[13px] font-semibold hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 h-10 bg-primary text-white rounded-xl text-[13px] font-bold hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {saving ? 'Saving...' : 'Save Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
