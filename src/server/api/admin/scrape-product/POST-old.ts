/**
 * POST /api/admin/scrape-product
 * Scrapes product information from a URL.
 * Body: { url: string }
 * Returns: { name, description, price, images[], specs[], brand?, category? }
 */
import type { Request, Response } from 'express';
import { auth } from '../../../../lib/auth/auth.js';

const STAFF_ROLES = ['store_keeper', 'manager', 'super_admin'];

interface ScrapedProduct {
  name: string;
  description: string;
  price?: number;
  images: string[];
  specs?: { label: string; value: string }[];
  brand?: string;
  category?: string;
}

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!STAFF_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { url } = req.body as { url?: string };
    if (!url?.trim()) return res.status(400).json({ error: 'URL is required' });

    // Validate URL
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url.trim());
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Fetch the page
    const response = await fetch(parsedUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      return res.status(400).json({ error: `Failed to fetch page: ${response.statusText}` });
    }

    const html = await response.text();

    // Extract product data using meta tags and common patterns
    const product: ScrapedProduct = {
      name: '',
      description: '',
      images: [],
    };

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i);
    const h1Match = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    product.name = (ogTitleMatch?.[1] || titleMatch?.[1] || h1Match?.[1] || '').trim();

    // Extract description
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
    product.description = (ogDescMatch?.[1] || descMatch?.[1] || '').trim();

    // Extract price
    const pricePatterns = [
      /₦\s*([\d,]+(?:\.\d{2})?)/g,
      /NGN\s*([\d,]+(?:\.\d{2})?)/g,
      /<meta[^>]*property=["']product:price:amount["'][^>]*content=["']([\d.]+)["']/i,
    ];
    for (const pattern of pricePatterns) {
      const match = html.match(pattern);
      if (match) {
        const priceStr = match[1]?.replace(/,/g, '');
        const price = parseFloat(priceStr);
        if (!isNaN(price)) {
          product.price = price;
          break;
        }
      }
    }

    // Extract images
    const imagePatterns = [
      /<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/gi,
      /<img[^>]*src=["']([^"']+)["'][^>]*>/gi,
    ];
    const foundImages = new Set<string>();
    for (const pattern of imagePatterns) {
      let match;
      while ((match = pattern.exec(html)) !== null) {
        const imgUrl = match[1];
        if (imgUrl && !imgUrl.includes('logo') && !imgUrl.includes('icon')) {
          try {
            const fullUrl = new URL(imgUrl, parsedUrl.origin).toString();
            if (fullUrl.match(/\.(jpg|jpeg|png|webp|gif)(\?|$)/i)) {
              foundImages.add(fullUrl);
            }
          } catch { /* skip invalid URLs */ }
        }
      }
      if (foundImages.size >= 5) break;
    }
    product.images = Array.from(foundImages).slice(0, 8);

    // Extract brand
    const brandMatch = html.match(/<meta[^>]*property=["']product:brand["'][^>]*content=["']([^"']+)["']/i);
    if (brandMatch) product.brand = brandMatch[1].trim();

    // Extract category
    const categoryMatch = html.match(/<meta[^>]*property=["']product:category["'][^>]*content=["']([^"']+)["']/i);
    if (categoryMatch) product.category = categoryMatch[1].trim();

    // Basic validation
    if (!product.name) {
      return res.status(400).json({ error: 'Could not extract product name from URL' });
    }

    return res.json({ product });
  } catch (error) {
    console.error('[admin/scrape-product POST]', error);
    return res.status(500).json({ error: 'Scraping failed', detail: String(error) });
  }
}
