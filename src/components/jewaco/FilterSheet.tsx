import { useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type Brand, type Category } from '@/hooks/useCategoriesAndBrands';

export interface FilterState {
  sortBy: string;
  sortDir: 'asc' | 'desc';
  brands: string[];
  categories: string[];
}

interface FilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  brands: Brand[];
  categories: Category[];
  initialFilters?: FilterState;
}

const SORT_OPTIONS = [
  { value: 'price', label: 'Price' },
  { value: 'name', label: 'Name' },
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
];

export default function FilterSheet({ isOpen, onClose, onApply, brands, categories, initialFilters }: FilterSheetProps) {
  const [activeTab, setActiveTab] = useState<'brands' | 'categories'>('brands');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<FilterState>(initialFilters ?? {
    sortBy: 'newest',
    sortDir: 'desc',
    brands: [],
    categories: [],
  });

  const filteredBrands = brands.filter(b => b.name.toLowerCase().includes(search.toLowerCase()));
  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const toggleBrand = (id: string) => {
    setFilters(f => ({
      ...f,
      brands: f.brands.includes(id) ? f.brands.filter(b => b !== id) : [...f.brands, id],
    }));
  };

  const toggleCategory = (id: string) => {
    setFilters(f => ({
      ...f,
      categories: f.categories.includes(id) ? f.categories.filter(c => c !== id) : [...f.categories, id],
    }));
  };

  const clearAll = () => {
    setFilters({ sortBy: 'newest', sortDir: 'desc', brands: [], categories: [] });
    setSearch('');
  };

  const activeCount = filters.brands.length + filters.categories.length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center">
      <div className="absolute inset-0 sheet-overlay" onClick={onClose} />
      <div className="relative w-full max-w-[480px] bg-white rounded-t-3xl shadow-2xl slide-up flex flex-col max-h-[85vh]">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border shrink-0">
          <h2 className="text-[17px] font-bold">Filter Products</h2>
          <button onClick={clearAll} className="text-[13px] text-primary font-semibold">
            Clear all {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Sort */}
          <div>
            <p className="text-[13px] font-semibold text-foreground mb-2">Sort by</p>
            <div className="grid grid-cols-2 gap-2">
              {SORT_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilters(f => ({ ...f, sortBy: opt.value }))}
                  className={`py-2.5 px-3 rounded-xl border text-[13px] font-medium transition-all ${
                    filters.sortBy === opt.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-foreground border-border'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort direction */}
          <div>
            <p className="text-[13px] font-semibold text-foreground mb-2">Direction</p>
            <div className="flex gap-2">
              {(['asc', 'desc'] as const).map(dir => (
                <button
                  key={dir}
                  onClick={() => setFilters(f => ({ ...f, sortDir: dir }))}
                  className={`flex-1 py-2.5 rounded-xl border text-[13px] font-medium transition-all ${
                    filters.sortDir === dir
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-foreground border-border'
                  }`}
                >
                  {dir === 'asc' ? '↑ Low to High' : '↓ High to Low'}
                </button>
              ))}
            </div>
          </div>

          {/* Brands / Categories tabs */}
          <div>
            <div className="flex bg-muted rounded-xl p-1 mb-3">
              {(['brands', 'categories'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setSearch(''); }}
                  className={`flex-1 py-2 rounded-lg text-[13px] font-semibold transition-all capitalize ${
                    activeTab === tab ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                className="pl-8 h-10 rounded-xl text-[13px]"
              />
            </div>

            {/* List */}
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {activeTab === 'brands' && filteredBrands.map(brand => (
                <label key={brand.id} className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-muted cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={filters.brands.includes(brand.id)}
                    onChange={() => toggleBrand(brand.id)}
                    className="w-4 h-4 accent-orange-500 rounded"
                  />
                  <span className="text-[14px] font-medium text-foreground">{brand.name}</span>
                </label>
              ))}
              {activeTab === 'categories' && filteredCategories.map(cat => (
                <label key={cat.id} className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-muted cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(cat.id)}
                    onChange={() => toggleCategory(cat.id)}
                    className="w-4 h-4 accent-orange-500 rounded"
                  />
                  <span className="text-[14px] font-medium text-foreground">{cat.name}</span>
                  <span className="ml-auto text-[11px] text-muted-foreground">{cat.productCount}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border flex gap-3 shrink-0" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}>
          <Button variant="outline" onClick={onClose} className="flex-1 h-12 rounded-xl text-[14px] font-semibold">
            Close
          </Button>
          <Button onClick={() => { onApply(filters); onClose(); }} className="flex-1 h-12 rounded-xl text-[14px] font-bold bg-primary hover:bg-orange-600">
            Apply Filters {activeCount > 0 && `(${activeCount})`}
          </Button>
        </div>
      </div>
    </div>
  );
}
