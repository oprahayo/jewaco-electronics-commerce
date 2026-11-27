import { useState } from 'react';
import { Link } from "react-router";
import { ArrowLeft, Loader2, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
interface ScrapedProduct {
  name: string;
  description: string;
  price?: number;
  images: string[];
  specs?: {
    label: string;
    value: string;
  }[];
  brand?: string;
  category?: string;
}
const DEMO_URLS = [{
  label: 'Samsung Galaxy A15 (Jumia)',
  url: 'https://www.jumia.com.ng/samsung-galaxy-a15-6.5-128gb-rom-4gb-ram-50mp-5000mah-blue-black-254186885.html',
  category: 'Smartphones'
}, {
  label: 'HP Laptop 15.6" (Jumia)',
  url: 'https://www.jumia.com.ng/hp-laptop-15.6-intel-core-i3-8gb-ram-1tb-hdd-windows-11-black-hp-mpg-254186885.html',
  category: 'Laptops'
}, {
  label: 'LG Refrigerator (Jumia)',
  url: 'https://www.jumia.com.ng/lg-refrigerator-double-door-475l-silver-lg-mpg-254186885.html',
  category: 'Refrigerators'
}];
export default function ScraperDemoPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScrapedProduct | null>(null);
  const [error, setError] = useState('');
  const handleScrape = async (testUrl?: string) => {
    const targetUrl = testUrl || url;
    if (!targetUrl.trim()) {
      setError('Please enter a URL');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/admin/scrape-product', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          url: targetUrl
        }),
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Scraping failed');
      }
      setResult(data.product);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scrape product');
    } finally {
      setLoading(false);
    }
  };
  return <AdminLayout title="Scraper Demo">
      <title>Scraper Demo — Jewaco Admin</title>
      
      <div className="p-4 md:p-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/admin/products">
            <Button variant="ghost" size="icon">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Product Scraper Demo</h1>
            <p className="text-sm text-muted-foreground">Test the intelligent product scraper</p>
          </div>
        </div>

        {/* Quick Test Buttons */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quick Test URLs</CardTitle>
            <CardDescription>Click any button to test the scraper with a real product</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {DEMO_URLS.map((demo, idx) => <Button key={idx} variant="outline" className="w-full justify-between" onClick={() => {
            setUrl(demo.url);
            handleScrape(demo.url);
          }} disabled={loading}>
                <span>{demo.label}</span>
                <Badge variant="secondary">{demo.category}</Badge>
              </Button>)}
          </CardContent>
        </Card>

        {/* Custom URL Input */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Test Custom URL</CardTitle>
            <CardDescription>Paste any product URL from Jumia, Konga, Amazon, etc.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input placeholder="https://www.jumia.com.ng/product-url" value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleScrape()} disabled={loading} />
              <Button onClick={() => handleScrape()} disabled={loading || !url.trim()}>
                {loading ? <>
                    <Loader2 size={16} className="animate-spin mr-2" />
                    Scraping...
                  </> : 'Test Scrape'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <XCircle size={20} className="text-red-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-900">Scraping Failed</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </CardContent>
          </Card>}

        {/* Success Result */}
        {result && <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <div className="flex items-start gap-3">
                <CheckCircle2 size={24} className="text-green-600 mt-0.5" />
                <div className="flex-1">
                  <CardTitle className="text-green-900">Scraping Successful!</CardTitle>
                  <CardDescription className="text-green-700">
                    Product data extracted and ready to use
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Product Name */}
              <div>
                <p className="text-xs font-semibold text-green-800 mb-1">PRODUCT NAME</p>
                <p className="text-lg font-bold text-green-900">{result.name}</p>
              </div>

              {/* Brand & Category */}
              <div className="grid grid-cols-2 gap-4">
                {result.brand && <div>
                    <p className="text-xs font-semibold text-green-800 mb-1">BRAND</p>
                    <Badge variant="secondary" className="text-sm">{result.brand}</Badge>
                  </div>}
                {result.category && <div>
                    <p className="text-xs font-semibold text-green-800 mb-1">CATEGORY</p>
                    <Badge variant="secondary" className="text-sm">{result.category}</Badge>
                  </div>}
              </div>

              {/* Price */}
              {result.price && <div>
                  <p className="text-xs font-semibold text-green-800 mb-1">PRICE</p>
                  <p className="text-2xl font-bold text-green-900">
                    ₦{result.price.toLocaleString()}
                  </p>
                </div>}

              {/* Description */}
              {result.description && <div>
                  <p className="text-xs font-semibold text-green-800 mb-1">DESCRIPTION</p>
                  <p className="text-sm text-green-900 leading-relaxed">{result.description}</p>
                </div>}

              {/* Images */}
              {result.images.length > 0 && <div>
                  <p className="text-xs font-semibold text-green-800 mb-2">
                    IMAGES ({result.images.length})
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {result.images.slice(0, 8).map((img, idx) => <a key={idx} href={img} target="_blank" rel="noopener noreferrer" className="relative aspect-square bg-white rounded-lg border-2 border-green-200 overflow-hidden hover:border-green-400 transition-colors group">
                        <img src={img} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                          <ExternalLink size={16} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </a>)}
                  </div>
                </div>}

              {/* Specifications */}
              {result.specs && result.specs.length > 0 && <div>
                  <p className="text-xs font-semibold text-green-800 mb-2">
                    SPECIFICATIONS ({result.specs.length})
                  </p>
                  <div className="bg-white rounded-lg border-2 border-green-200 overflow-hidden">
                    <table className="w-full text-sm">
                      <tbody>
                        {result.specs.map((spec, idx) => <tr key={idx} className="border-b border-green-100 last:border-0">
                            <td className="py-2 px-3 font-semibold text-green-900 bg-green-50">
                              {spec.label}
                            </td>
                            <td className="py-2 px-3 text-green-800">{spec.value}</td>
                          </tr>)}
                      </tbody>
                    </table>
                  </div>
                </div>}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t-2 border-green-200">
                <Link to="/admin/products" className="flex-1">
                  <Button className="w-full" variant="default">
                    Go to Products Page
                  </Button>
                </Link>
                <Button variant="outline" onClick={() => {
              setResult(null);
              setUrl('');
            }}>
                  Test Another
                </Button>
              </div>
            </CardContent>
          </Card>}

        {/* Info Card */}
        {!result && !error && !loading && <Card>
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div>
                <p className="font-semibold text-foreground mb-1">✅ What Gets Extracted</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Product name (cleaned, no site name)</li>
                  <li>Description (filtered, no promotional text)</li>
                  <li>Price (validated)</li>
                  <li>Images (up to 8, product images only)</li>
                  <li>Specifications (from product tables)</li>
                  <li>Brand (matched to database)</li>
                  <li>Category (matched to database)</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-1">❌ What Gets Filtered Out</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>"Download App" messages</li>
                  <li>"Related Products" sections</li>
                  <li>"Customers Also Bought" suggestions</li>
                  <li>Logos, icons, banners, ads</li>
                  <li>Newsletter and social media prompts</li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground mb-1">🎯 Supported Sites</p>
                <p>Works best with Jumia, Konga, Amazon, and most e-commerce sites with standard meta tags.</p>
              </div>
            </CardContent>
          </Card>}
      </div>
    </AdminLayout>;
}
