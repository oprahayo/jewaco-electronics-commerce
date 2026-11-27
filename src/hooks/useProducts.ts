/**
 * useProducts — fetches products from /api/products with infinite scroll support.
 *
 * Usage:
 *   const { products, loading, hasMore, loadMore, reset } = useProducts({ category, brand, q, sort });
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import type { Product } from '@/lib/store';

interface UseProductsOptions {
  category?: string;
  brand?: string;
  q?: string;
  sort?: string;
  featured?: boolean;
  limit?: number;
}

export function useProducts(opts: UseProductsOptions = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);
  const [hasMore, setHasMore]   = useState(false);
  const [error, setError]       = useState('');
  const pageRef = useRef(1);
  const totalRef = useRef(0);

  const buildUrl = useCallback((page: number) => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(opts.limit ?? 12));
    if (opts.q)        params.set('q', opts.q);
    if (opts.category) params.set('category', opts.category);
    if (opts.brand)    params.set('brand', opts.brand);
    if (opts.sort)     params.set('sort', opts.sort);
    if (opts.featured) params.set('featured', '1');
    return `/api/products?${params.toString()}`;
  }, [opts.q, opts.category, opts.brand, opts.sort, opts.featured, opts.limit]);

  const load = useCallback(async (page: number, replace: boolean) => {
    setLoading(true);
    setError('');
    try {
      const res  = await fetch(buildUrl(page));
      if (!res.ok) throw new Error('Failed to load products');
      const data = await res.json() as { products: Product[]; total: number; totalPages: number };
      totalRef.current = data.total;
      setProducts(prev => replace ? data.products : [...prev, ...data.products]);
      setHasMore(page < data.totalPages);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [buildUrl]);

  // Reset when filters change
  useEffect(() => {
    pageRef.current = 1;
    load(1, true);
  }, [load]);

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    pageRef.current += 1;
    load(pageRef.current, false);
  }, [loading, hasMore, load]);

  return { products, loading, hasMore, loadMore, error, total: totalRef.current };
}

/** Fetch a single product by slug */
export async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`/api/products/${slug}`);
    if (!res.ok) return null;
    return await res.json() as Product;
  } catch {
    return null;
  }
}
