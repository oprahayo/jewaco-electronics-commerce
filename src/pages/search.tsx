import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from "react-router";
import { ArrowLeft, Search, X, Clock, SlidersHorizontal } from 'lucide-react';
import ProductCard from '@/components/jewaco/ProductCard';
import FilterSheet, { type FilterState } from '@/components/jewaco/FilterSheet';
import BottomNav from '@/components/jewaco/BottomNav';
import { ProductCardSkeleton } from '@/components/jewaco/SkeletonLoader';
import { useCategoriesAndBrands } from '@/hooks/useCategoriesAndBrands';
import type { Product } from '@/lib/store';
const RECENT_KEY = 'jewaco_recent_searches';
function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
  } catch {
    return [];
  }
}
function saveRecent(q: string) {
  const prev = getRecent().filter(x => x !== q);
  localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 8)));
}
export default function SearchPage() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(getRecent);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    sortBy: 'newest',
    sortDir: 'desc',
    brands: [],
    categories: []
  });

  // Real API state
  const [results, setResults] = useState<Product[]>([]);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [total, setTotal] = useState(0);
  const {
    categories,
    brands
  } = useCategoriesAndBrands();

  // Auto-focus
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Live suggestions — debounced, fires when query >= 3 chars
  const suggestTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }
    if (suggestTimer.current) clearTimeout(suggestTimer.current);
    suggestTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(query)}&limit=5`);
        if (res.ok) {
          const data = (await res.json()) as {
            products: Product[];
          };
          setSuggestions(data.products ?? []);
        }
      } catch {/* ignore */}
    }, 250);
    return () => {
      if (suggestTimer.current) clearTimeout(suggestTimer.current);
    };
  }, [query]);
  const doSearch = useCallback(async (q: string, f: FilterState = filters) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    setSuggestions([]);
    try {
      const params = new URLSearchParams();
      params.set('q', q.trim());
      params.set('limit', '40');
      if (f.brands.length === 1) {
        const brand = brands.find(b => b.id === f.brands[0]);
        if (brand) params.set('brand', brand.name);
      }
      if (f.categories.length === 1) params.set('category', f.categories[0]);
      const sortParam = f.sortBy === 'price' && f.sortDir === 'asc' ? 'price_asc' : f.sortBy === 'price' && f.sortDir === 'desc' ? 'price_desc' : 'newest';
      params.set('sort', sortParam);
      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          products: Product[];
          total: number;
        };
        setResults(data.products ?? []);
        setTotal(data.total ?? 0);
      }
    } catch {/* ignore */} finally {
      setLoading(false);
    }
  }, [filters, brands]);
  const handleSearch = (q = query) => {
    if (!q.trim()) return;
    saveRecent(q.trim());
    setRecent(getRecent());
    setQuery(q);
    doSearch(q);
  };
  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY);
    setRecent([]);
  };
  const handleApplyFilters = (f: FilterState) => {
    setFilters(f);
    setFilterOpen(false);
    if (searched && query.trim()) doSearch(query, f);
  };
  return <>
      <title>Search — Jewaco</title>
      <div className="app-shell pb-safe">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-white border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted shrink-0">
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input ref={inputRef} type="search" value={query} onChange={e => {
              setQuery(e.target.value);
              setSearched(false);
              setResults([]);
            }} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="Search products, brands..." className="w-full h-10 pl-9 pr-9 bg-muted rounded-xl text-[14px] outline-none border border-transparent focus:border-primary transition-colors" />
              {query && <button onClick={() => {
              setQuery('');
              setSearched(false);
              setResults([]);
              setSuggestions([]);
            }} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X size={14} className="text-muted-foreground" />
                </button>}
            </div>
            <button onClick={() => setFilterOpen(true)} className="w-9 h-9 flex items-center justify-center rounded-full bg-muted">
              <SlidersHorizontal size={16} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-4 py-4">

          {/* Live suggestions dropdown */}
          {query.length >= 3 && !searched && suggestions.length > 0 && <div className="mb-4">
              <p className="text-[12px] text-muted-foreground mb-2">Suggestions</p>
              <div className="bg-white rounded-2xl border border-border overflow-hidden">
                {suggestions.map((p, i) => <button key={p.id} onClick={() => handleSearch(p.name)} className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted transition-colors ${i > 0 ? 'border-t border-border' : ''}`}>
                    {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-8 h-8 rounded-lg object-cover shrink-0" /> : <Search size={14} className="text-muted-foreground shrink-0" />}
                    <span className="text-[14px] text-foreground flex-1 line-clamp-1">{p.name}</span>
                    <span className="ml-auto text-[11px] text-muted-foreground capitalize shrink-0">{p.category}</span>
                  </button>)}
              </div>
            </div>}

          {/* Hint */}
          {query.length > 0 && query.length < 3 && <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-4">
              <p className="text-[12px] text-blue-700">Type at least 3 characters to see suggestions</p>
            </div>}

          {/* Loading */}
          {loading && <div className="grid grid-cols-2 gap-3 mb-4">
              {Array.from({
            length: 6
          }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>}

          {/* Search results */}
          {searched && !loading && <div className="mb-4">
              <p className="text-[13px] font-semibold text-foreground mb-3">
                {total} result{total !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
              </p>
              {results.length > 0 ? <div className="grid grid-cols-2 gap-3">
                  {results.map(p => <ProductCard key={p.id} product={p} />)}
                </div> : <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search size={24} className="text-muted-foreground" />
                  </div>
                  <p className="text-[15px] font-bold text-foreground mb-1">No results found</p>
                  <p className="text-[13px] text-muted-foreground">Try different keywords or browse categories</p>
                </div>}
            </div>}

          {/* Recent searches */}
          {!searched && !loading && recent.length > 0 && <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[13px] font-semibold text-foreground">Recent Searches</p>
                <button onClick={clearRecent} className="text-[12px] text-primary font-medium">Clear all</button>
              </div>
              <div className="space-y-1">
                {recent.map((r, i) => <button key={i} onClick={() => handleSearch(r)} className="w-full flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-muted transition-colors text-left">
                    <Clock size={14} className="text-muted-foreground shrink-0" />
                    <span className="text-[14px] text-foreground">{r}</span>
                  </button>)}
              </div>
            </div>}

          {/* Empty state */}
          {!searched && !loading && recent.length === 0 && query.length === 0 && <div className="text-center py-16">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={32} className="text-primary" />
              </div>
              <p className="text-[15px] font-bold text-foreground mb-1">Search Jewaco</p>
              <p className="text-[13px] text-muted-foreground mb-5">Find products, brands, and categories</p>
              <button onClick={() => setFilterOpen(true)} className="inline-flex items-center gap-2 border border-primary text-primary text-[13px] font-semibold px-4 py-2.5 rounded-xl">
                <SlidersHorizontal size={14} />
                Find with filters
              </button>
            </div>}
        </div>

        <BottomNav />
      </div>

      <FilterSheet isOpen={filterOpen} onClose={() => setFilterOpen(false)} onApply={handleApplyFilters} brands={brands} categories={categories} initialFilters={filters} />
    </>;
}
