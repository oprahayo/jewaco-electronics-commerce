/**
 * useCategoriesAndBrands — Fetch categories and brands from API.
 * Used for filters and product forms.
 */
import { useState, useEffect } from 'react';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  productCount?: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
}

export function useCategoriesAndBrands() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, brandRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/brands'),
        ]);

        if (catRes.ok) {
          const data = await catRes.json() as { categories: Category[] };
          setCategories(data.categories || []);
        }

        if (brandRes.ok) {
          const data = await brandRes.json() as { brands: Brand[] };
          setBrands(data.brands || []);
        }
      } catch (error) {
        console.error('Failed to fetch categories/brands:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { categories, brands, loading };
}
