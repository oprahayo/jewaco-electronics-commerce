import { useState } from 'react';
import { X, PackageSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AskProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AskProductModal({ isOpen, onClose }: AskProductModalProps) {
  const [link, setLink] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!link.trim()) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setLink('');
      onClose();
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      <div className="absolute inset-0 sheet-overlay" onClick={onClose} />
      <div className="relative w-full max-w-[480px] bg-white rounded-t-3xl shadow-2xl slide-up">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-50 rounded-full flex items-center justify-center">
              <PackageSearch size={16} className="text-primary" />
            </div>
            <h2 className="text-[17px] font-bold">Ask for a Product</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Note */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
            <p className="text-[12px] text-blue-700 leading-relaxed">
              📌 Found a product elsewhere and want us to source it for you? Paste the product link below and our team will review it. We'll notify you once it's available or if we can't source it.
            </p>
          </div>

          {/* Input */}
          <div>
            <label className="text-[13px] font-medium text-foreground block mb-1.5">
              Product Link
            </label>
            <Input
              type="url"
              value={link}
              onChange={e => setLink(e.target.value)}
              placeholder="https://example.com/product..."
              className="h-12 rounded-xl text-[14px]"
            />
          </div>

          {submitted ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
              <p className="text-[14px] font-semibold text-green-700">✅ Request submitted!</p>
              <p className="text-[12px] text-green-600 mt-1">We'll review and get back to you.</p>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1 h-12 rounded-xl font-semibold">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!link.trim()}
                className="flex-1 h-12 rounded-xl font-bold bg-primary hover:bg-orange-600 disabled:opacity-40"
              >
                Continue
              </Button>
            </div>
          )}
        </div>
        <div style={{ height: 'env(safe-area-inset-bottom, 16px)' }} />
      </div>
    </div>
  );
}
