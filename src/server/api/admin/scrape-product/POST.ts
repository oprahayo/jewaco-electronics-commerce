/**
 * POST /api/admin/scrape-product
 * Intelligently scrapes product information from a URL.
 * Body: { url: string }
 * Returns: { name, description, price, images[], specs[], brand?, category?, features? }
 */
import type { Request, Response } from 'express';
import { auth } from '../../../../lib/auth/auth.js';
import { db } from '../../../db/client.js';
import { category as categoryTable, brand as brandTable } from '../../../db/schema.js';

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

// Common noise patterns to exclude from product data
const NOISE_PATTERNS = [
  /download.*app/i,
  /get.*app/i,
  /install.*app/i,
  /related.*product/i,
  /you.*may.*like/i,
  /customers.*also/i,
  /similar.*item/i,
  /recommended/i,
  /suggestion/i,
  /advertisement/i,
  /sponsored/i,
  /newsletter/i,
  /subscribe/i,
  /follow.*us/i,
  /social.*media/i,
  /share.*this/i,
];

function isNoise(text: string): boolean {
  return NOISE_PATTERNS.some(pattern => pattern.test(text));
}

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .trim();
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
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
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

    // ── EXTRACT TITLE (prioritize product-specific meta tags) ──
    const productTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i);
    const twitterTitleMatch = html.match(/<meta[^>]*name=["']twitter:title["'][^>]*content=["']([^"']+)["']/i);
    const h1Match = html.match(/<h1[^>]*class=["'][^"']*product[^"']*["'][^>]*>([^<]+)<\/h1>/i) || 
                    html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    
    let rawTitle = productTitleMatch?.[1] || twitterTitleMatch?.[1] || h1Match?.[1] || titleMatch?.[1] || '';
    // Clean title: remove site name, "buy online", etc.
    rawTitle = rawTitle
      .replace(/\s*[-|]\s*(Jumia|Konga|Amazon|Buy Online|Shop Now|Nigeria).*$/i, '')
      .replace(/\s*\(.*?\)\s*$/g, '')
      .trim();
    product.name = cleanText(rawTitle);

    // ── EXTRACT DESCRIPTION (prioritize product description, avoid noise) ──
    const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    const productDescMatch = html.match(/<div[^>]*class=["'][^"']*description[^"']*["'][^>]*>(.*?)<\/div>/is);
    
    let rawDesc = ogDescMatch?.[1] || descMatch?.[1] || '';
    if (productDescMatch) {
      const descHtml = productDescMatch[1];
      rawDesc = descHtml.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
    }
    
    // Filter out noise from description
    const descLines = rawDesc.split(/[.!?]\s+/).filter(line => {
      const cleaned = cleanText(line);
      return cleaned.length > 20 && !isNoise(cleaned);
    });
    product.description = cleanText(descLines.slice(0, 5).join('. '));

    // ── EXTRACT PRICE (multiple patterns, prioritize structured data) ──
    const pricePatterns = [
      /<meta[^>]*property=["']product:price:amount["'][^>]*content=["']([\d,.]+)["']/i,
      /<meta[^>]*property=["']og:price:amount["'][^>]*content=["']([\d,.]+)["']/i,
      /<span[^>]*class=["'][^"']*price[^"']*["'][^>]*>.*?₦\s*([\d,]+(?:\.\d{2})?)/i,
      /<div[^>]*class=["'][^"']*price[^"']*["'][^>]*>.*?₦\s*([\d,]+(?:\.\d{2})?)/i,
      /₦\s*([\d,]+(?:\.\d{2})?)/,
    ];
    
    for (const pattern of pricePatterns) {
      const match = html.match(pattern);
      if (match) {
        const priceStr = match[1].replace(/,/g, '');
        const price = parseFloat(priceStr);
        if (!isNaN(price) && price > 0 && price < 100000000) { // sanity check
          product.price = price;
          break;
        }
      }
    }

    // ── EXTRACT IMAGES (prioritize product images, avoid logos/icons) ──
    const imagePatterns = [
      /<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/gi,
      /<img[^>]*class=["'][^"']*product[^"']*["'][^>]*src=["']([^"']+)["']/gi,
      /<img[^>]*data-src=["']([^"']+)["'][^>]*class=["'][^"']*product[^"']*["']/gi,
      /<img[^>]*src=["']([^"']+)["'][^>]*>/gi,
    ];
    
    const foundImages = new Set<string>();
    const excludePatterns = [/logo/i, /icon/i, /banner/i, /ad/i, /sprite/i, /placeholder/i, /avatar/i];
    
    for (const pattern of imagePatterns) {
      let match;
      while ((match = pattern.exec(html)) !== null) {
        const imgUrl = match[1];
        if (!imgUrl || excludePatterns.some(p => p.test(imgUrl))) continue;
        
        try {
          const fullUrl = new URL(imgUrl, parsedUrl.origin).toString();
          if (fullUrl.match(/\.(jpg|jpeg|png|webp|gif)(\?|$)/i) && fullUrl.length < 500) {
            foundImages.add(fullUrl);
          }
        } catch { /* skip invalid URLs */ }
        
        if (foundImages.size >= 8) break;
      }
      if (foundImages.size >= 8) break;
    }
    product.images = Array.from(foundImages).slice(0, 8);

    // ── EXTRACT BRAND ──
    const brandPatterns = [
      /<meta[^>]*property=["']product:brand["'][^>]*content=["']([^"']+)["']/i,
      /<meta[^>]*name=["']brand["'][^>]*content=["']([^"']+)["']/i,
      /<span[^>]*class=["'][^"']*brand[^"']*["'][^>]*>([^<]+)<\/span>/i,
      /<a[^>]*class=["'][^"']*brand[^"']*["'][^>]*>([^<]+)<\/a>/i,
      /<div[^>]*class=["'][^"']*brand[^"']*["'][^>]*>([^<]+)<\/div>/i,
      /"brand":\s*"([^"]+)"/i, // JSON-LD
    ];
    
    for (const pattern of brandPatterns) {
      const match = html.match(pattern);
      if (match) {
        const brand = cleanText(match[1]);
        if (brand && !isNoise(brand) && brand.length < 50 && brand.length > 1) {
          product.brand = brand;
          console.log(`[scrape-product] Extracted brand: ${brand}`);
          break;
        }
      }
    }
    
    if (!product.brand) {
      console.log('[scrape-product] No brand found');
    }

    // ── EXTRACT CATEGORY ──
    const categoryMetaMatch = html.match(/<meta[^>]*property=["']product:category["'][^>]*content=["']([^"']+)["']/i);
    if (categoryMetaMatch) {
      const cat = cleanText(categoryMetaMatch[1]);
      if (cat && !isNoise(cat) && cat.length < 50) {
        product.category = cat;
        console.log(`[scrape-product] Extracted category from meta: ${cat}`);
      }
    }
    
    // Try JSON-LD schema
    if (!product.category) {
      const jsonLdMatch = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/is);
      if (jsonLdMatch) {
        try {
          const jsonData = JSON.parse(jsonLdMatch[1]);
          if (jsonData.category) {
            product.category = cleanText(jsonData.category);
            console.log(`[scrape-product] Extracted category from JSON-LD: ${product.category}`);
          }
        } catch (e) {
          // Ignore JSON parse errors
        }
      }
    }
    
    // Try breadcrumbs if meta tag didn't work
    if (!product.category) {
      const breadcrumbPattern = /<a[^>]*class=["'][^"']*breadcrumb[^"']*["'][^>]*>([^<]+)<\/a>/gi;
      const breadcrumbMatches = [...html.matchAll(breadcrumbPattern)];
      for (const match of breadcrumbMatches) {
        const cat = cleanText(match[1]);
        if (cat && !isNoise(cat) && cat.length < 50 && cat.length > 2 && 
            cat.toLowerCase() !== 'home' && cat.toLowerCase() !== 'shop') {
          product.category = cat;
          console.log(`[scrape-product] Extracted category from breadcrumb: ${cat}`);
          break;
        }
      }
    }
    
    // Try category span if still not found
    if (!product.category) {
      const categorySpanMatch = html.match(/<span[^>]*class=["'][^"']*category[^"']*["'][^>]*>([^<]+)<\/span>/i);
      if (categorySpanMatch) {
        const cat = cleanText(categorySpanMatch[1]);
        if (cat && !isNoise(cat) && cat.length < 50) {
          product.category = cat;
          console.log(`[scrape-product] Extracted category from span: ${cat}`);
        }
      }
    }
    
    if (!product.category) {
      console.log('[scrape-product] No category found');
    }

    // ── EXTRACT SPECIFICATIONS ──
    const specs: { label: string; value: string }[] = [];
    
    // Pattern 1: Table with class containing "spec"
    const specsTablePattern = /<table[^>]*class=["'][^"']*spec[^"']*["'][^>]*>(.*?)<\/table>/is;
    const specsTableMatch = html.match(specsTablePattern);
    
    if (specsTableMatch) {
      const specsHtml = specsTableMatch[1];
      const rowPattern = /<tr[^>]*>(.*?)<\/tr>/gis;
      
      let rowMatch;
      while ((rowMatch = rowPattern.exec(specsHtml)) !== null && specs.length < 20) {
        const row = rowMatch[1];
        const cells = row.match(/<t[dh][^>]*>(.*?)<\/t[dh]>/gis);
        if (cells && cells.length >= 2) {
          const label = cleanText(cells[0].replace(/<[^>]+>/g, ''));
          const value = cleanText(cells[1].replace(/<[^>]+>/g, ''));
          if (label && value && !isNoise(label) && !isNoise(value) && label.length < 100 && value.length < 200) {
            specs.push({ label, value });
          }
        }
      }
    }
    
    // Pattern 2: Any table if no specs found yet (more aggressive)
    if (specs.length === 0) {
      const anyTablePattern = /<table[^>]*>(.*?)<\/table>/gis;
      const tables = [...html.matchAll(anyTablePattern)];
      
      for (const tableMatch of tables) {
        if (specs.length >= 20) break;
        const tableHtml = tableMatch[1];
        
        // Try to extract rows
        const rowPattern = /<tr[^>]*>(.*?)<\/tr>/gis;
        const rows = [...tableHtml.matchAll(rowPattern)];
        
        for (const rowMatch of rows) {
          if (specs.length >= 20) break;
          const row = rowMatch[1];
          const cells = row.match(/<t[dh][^>]*>(.*?)<\/t[dh]>/gis);
          
          if (cells && cells.length >= 2) {
            const label = cleanText(cells[0].replace(/<[^>]+>/g, ''));
            const value = cleanText(cells[1].replace(/<[^>]+>/g, ''));
            
            if (label && value && !isNoise(label) && !isNoise(value) && label.length < 100 && value.length < 200) {
              // Check if it looks like a spec (not navigation, not pricing)
              const looksLikeSpec = !label.toLowerCase().includes('price') && 
                                   !label.toLowerCase().includes('cart') &&
                                   !label.toLowerCase().includes('buy') &&
                                   !label.toLowerCase().includes('shipping') &&
                                   !label.toLowerCase().includes('delivery') &&
                                   !value.toLowerCase().includes('add to cart') &&
                                   !value.toLowerCase().includes('buy now');
              if (looksLikeSpec) {
                specs.push({ label, value });
              }
            }
          }
        }
        
        if (specs.length > 0) break; // Found specs in this table
      }
    }
    
    // Pattern 3: Div-based specifications (common in modern sites)
    if (specs.length === 0) {
      const divSpecPatterns = [
        /<div[^>]*class=["'][^"']*specification[^"']*["'][^>]*>(.*?)<\/div>/gis,
        /<div[^>]*class=["'][^"']*product-detail[^"']*["'][^>]*>(.*?)<\/div>/gis,
        /<div[^>]*class=["'][^"']*product-info[^"']*["'][^>]*>(.*?)<\/div>/gis,
        /<ul[^>]*class=["'][^"']*spec[^"']*["'][^>]*>(.*?)<\/ul>/gis,
        /<dl[^>]*class=["'][^"']*spec[^"']*["'][^>]*>(.*?)<\/dl>/gis,
      ];
      
      for (const pattern of divSpecPatterns) {
        if (specs.length >= 20) break;
        const matches = [...html.matchAll(pattern)];
        
        for (const match of matches) {
          if (specs.length >= 20) break;
          const content = match[1];
          
          // Look for label-value pairs in various formats
          const pairPatterns = [
            /<(?:dt|strong|b)[^>]*>([^<]+)<\/(?:dt|strong|b)>\s*<(?:dd|span|p)[^>]*>([^<]+)<\/(?:dd|span|p)>/gi,
            /<li[^>]*>([^:]+):\s*([^<]+)<\/li>/gi,
            /<p[^>]*><strong>([^<]+)<\/strong>:\s*([^<]+)<\/p>/gi,
            /<div[^>]*><strong>([^<]+)<\/strong>\s*<span>([^<]+)<\/span><\/div>/gi,
          ];
          
          for (const pairPattern of pairPatterns) {
            const pairMatches = [...content.matchAll(pairPattern)];
            for (const pairMatch of pairMatches) {
              if (specs.length >= 20) break;
              const label = cleanText(pairMatch[1]);
              const value = cleanText(pairMatch[2]);
              if (label && value && !isNoise(label) && !isNoise(value) && label.length < 100 && value.length < 200) {
                specs.push({ label, value });
              }
            }
          }
        }
      }
    }
    
    // Pattern 4: Simple key-value pairs anywhere in the HTML (last resort)
    if (specs.length === 0) {
      const simplePattern = /<(?:p|div|li)[^>]*>(?:<strong>|<b>)?([^<:]+):(?:<\/strong>|<\/b>)?\s*([^<]+)<\/(?:p|div|li)>/gi;
      const simpleMatches = [...html.matchAll(simplePattern)];
      
      for (const match of simpleMatches) {
        if (specs.length >= 20) break;
        const label = cleanText(match[1]);
        const value = cleanText(match[2]);
        
        if (label && value && !isNoise(label) && !isNoise(value) && 
            label.length > 2 && label.length < 100 && 
            value.length > 1 && value.length < 200) {
          // Only add if it looks like a product spec
          const looksLikeSpec = !label.toLowerCase().includes('price') && 
                               !label.toLowerCase().includes('cart') &&
                               !label.toLowerCase().includes('buy') &&
                               !label.toLowerCase().includes('click') &&
                               !label.toLowerCase().includes('shop') &&
                               !value.toLowerCase().includes('add to') &&
                               !value.toLowerCase().includes('buy now');
          if (looksLikeSpec) {
            specs.push({ label, value });
          }
        }
      }
    }
    
    if (specs.length > 0) {
      product.specs = specs;
      console.log(`[scrape-product] Extracted ${specs.length} specifications`);
    } else {
      console.log('[scrape-product] No specifications found');
    }

    // Basic validation
    if (!product.name || product.name.length < 3) {
      return res.status(400).json({ error: 'Could not extract product name from URL. Please check the link and try again.' });
    }

    // ── MATCH CATEGORY & BRAND TO DATABASE ──
    try {
      const [dbCategories, dbBrands] = await Promise.all([
        db.select().from(categoryTable),
        db.select().from(brandTable),
      ]);

      // Match category (case-insensitive, partial match)
      if (product.category) {
        const matchedCat = dbCategories.find(cat => 
          cat.name.toLowerCase().includes(product.category!.toLowerCase()) ||
          product.category!.toLowerCase().includes(cat.name.toLowerCase())
        );
        product.category = matchedCat ? matchedCat.name : 'Other';
      }

      // Match brand (case-insensitive, exact or partial match)
      if (product.brand) {
        const matchedBrand = dbBrands.find(brand => 
          brand.name.toLowerCase() === product.brand!.toLowerCase() ||
          brand.name.toLowerCase().includes(product.brand!.toLowerCase()) ||
          product.brand!.toLowerCase().includes(brand.name.toLowerCase())
        );
        product.brand = matchedBrand ? matchedBrand.name : 'Other';
      }
    } catch (dbError) {
      console.error('[scrape-product] DB match error:', dbError);
      // Continue without matching - user can select manually
    }

    // ── CLEAN DESCRIPTION (remove AI-sounding phrases) ──
    if (product.description) {
      // Remove common AI/marketing phrases
      const aiPhrases = [
        /introducing\s+/gi,
        /discover\s+/gi,
        /experience\s+the\s+/gi,
        /elevate\s+your\s+/gi,
        /revolutionize\s+/gi,
        /cutting-edge\s+/gi,
        /state-of-the-art\s+/gi,
        /seamlessly\s+/gi,
        /effortlessly\s+/gi,
        /unlock\s+/gi,
        /harness\s+/gi,
        /empower\s+/gi,
      ];
      
      let cleaned = product.description;
      for (const phrase of aiPhrases) {
        cleaned = cleaned.replace(phrase, '');
      }
      
      // If description is too short after cleaning, keep original
      if (cleaned.trim().length > 50) {
        product.description = cleaned.trim();
      }
    }

    return res.json({ product });
  } catch (error) {
    console.error('[admin/scrape-product POST]', error);
    return res.status(500).json({ error: 'Scraping failed', detail: String(error) });
  }
}
