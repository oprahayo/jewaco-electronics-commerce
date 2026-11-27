import express, { type NextFunction, type Request, type Response } from "express";
import { fileURLToPath } from "node:url";
import { dirname, extname, join } from "node:path";
import { readFileSync } from "node:fs";

// <api-imports>
import healthGet from "./api/health/GET";
// Public
import categoriesGet from "./api/categories/GET";
import brandsGet from "./api/brands/GET";
import productsGet from "./api/products/GET";
import productSlugGet from "./api/products/[slug]/GET";
import heroSlidesGet from "./api/hero-slides/GET";
import settingsGet from "./api/settings/GET";
import settingsPut from "./api/settings/PUT";
// Auth
import authSignInEmail from "./api/auth/sign-in/email/POST";
import authSignUpEmail from "./api/auth/sign-up/email/POST";
import authSignOut from "./api/auth/sign-out/POST";
import authGetSession from "./api/auth/get-session/GET";
import authSignInSocial from "./api/auth/sign-in/social/POST";
// Cart
import cartGet from "./api/cart/GET";
import cartPost from "./api/cart/POST";
import cartItemDelete from "./api/cart/[itemId]/DELETE";
import cartItemPatch from "./api/cart/[itemId]/PATCH";
// Wishlist
import wishlistGet from "./api/wishlist/GET";
import wishlistPost from "./api/wishlist/POST";
import wishlistDelete from "./api/wishlist/[id]/DELETE";
// Offers
import offersGet from "./api/offers/GET";
import offersPost from "./api/offers/POST";
import offerActionPost from "./api/offers/[id]/action/POST";
// Orders
import ordersGet from "./api/orders/GET";
import ordersPost from "./api/orders/POST";
import orderStatusPatch from "./api/orders/[id]/status/PATCH";
// Addresses
import addressesGet from "./api/addresses/GET";
import addressesPost from "./api/addresses/POST";
import addressDelete from "./api/addresses/[id]/DELETE";
import addressPut from "./api/addresses/[id]/PUT";
// Notifications
import notificationsGet from "./api/notifications/GET";
import notificationsCreate from "./api/notifications/create/POST";
import notificationsMarkRead from "./api/notifications/mark-read/POST";
// Payments
import paystackInit from "./api/payments/paystack/initialize/POST";
import paystackVerify from "./api/payments/paystack/verify/[reference]/GET";
import paystackConfig from "./api/payments/paystack/config/GET";
import bankTransferSubmit from "./api/payments/bank-transfer/submit/POST";
import cryptoSubmit from "./api/payments/crypto/submit/POST";
// Admin
import adminCategoriesGet from "./api/admin/categories/GET";
import adminCategoriesPost from "./api/admin/categories/POST";
import adminCategoryDelete from "./api/admin/categories/[id]/DELETE";
import adminCategoryPut from "./api/admin/categories/[id]/PUT";
import adminBrandsGet from "./api/admin/brands/GET";
import adminBrandsPost from "./api/admin/brands/POST";
import adminBrandDelete from "./api/admin/brands/[id]/DELETE";
import adminBrandPut from "./api/admin/brands/[id]/PUT";
import adminProductsGet from "./api/admin/products/GET";
import adminProductsPost from "./api/admin/products/POST";
import adminProductDelete from "./api/admin/products/[id]/DELETE";
import adminProductPatch from "./api/admin/products/[id]/PATCH";
import adminProductPut from "./api/admin/products/[id]/PUT";
import adminProductImagesPost from "./api/admin/products/[id]/images/POST";
import adminHeroSlidesGet from "./api/admin/hero-slides/GET";
import adminHeroSlidesPost from "./api/admin/hero-slides/POST";
import adminHeroSlideDelete from "./api/admin/hero-slides/[slideId]/DELETE";
import adminHeroSlidePut from "./api/admin/hero-slides/[slideId]/PUT";
import adminHeroSlidesReorder from "./api/admin/hero-slides/reorder/POST";
import adminOrdersGet from "./api/admin/orders/GET";
import adminCustomersGet from "./api/admin/customers/GET";
import adminCustomerPatch from "./api/admin/customers/[id]/PATCH";
import adminBankTransfersGet from "./api/admin/bank-transfers/GET";
import adminBankTransferPatch from "./api/admin/bank-transfers/[id]/PATCH";
import adminCryptoGet from "./api/admin/crypto/GET";
import adminCryptoPatch from "./api/admin/crypto/[id]/PATCH";
import adminStatsOverview from "./api/admin/stats/overview/GET";
import adminStatsPending from "./api/admin/stats/pending/GET";
import adminUploadImage from "./api/admin/upload-image/POST";
import adminScrapeProduct from "./api/admin/scrape-product/POST";
// </api-imports>
import { seoRoutes } from "../lib/seo-routes";
import { ensureWishlistTable } from "../db/migrations/add-wishlist-table";
import { isSystemHost } from "./seo-host";

function normalizeCommerceApiBaseUrlEnv() {
	if (process.env.GODADDY_API_BASE_URL) return;
	const hostOnly = process.env.VITE_GODADDY_API_HOST;
	if (!hostOnly) return;
	const normalizedHost = hostOnly.replace(/^https?:\/\//, "").trim();
	if (!normalizedHost) return;
	process.env.GODADDY_API_BASE_URL = `https://${normalizedHost}`;
}

normalizeCommerceApiBaseUrlEnv();

const app = express();

// Honour x-forwarded-* from the load balancer so req.protocol/req.hostname
// reflect the public-facing values. Express-maintained parsing respects the
// existing trust-proxy config; direct header reads would let a client spoof
// the sitemap origin in robots.txt.
app.set("trust proxy", true);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// <api-registrations>
app.get("/api/health", healthGet);
// Public
app.get("/api/categories", categoriesGet);
app.get("/api/brands", brandsGet);
app.get("/api/products", productsGet);
app.get("/api/products/:slug", productSlugGet);
app.get("/api/hero-slides", heroSlidesGet);
app.get("/api/settings", settingsGet);
app.put("/api/settings", settingsPut);
// Auth
app.post("/api/auth/sign-in/email", authSignInEmail);
app.post("/api/auth/sign-up/email", authSignUpEmail);
app.post("/api/auth/sign-out", authSignOut);
app.get("/api/auth/get-session", authGetSession);
app.post("/api/auth/sign-in/social", authSignInSocial);
// Cart
app.get("/api/cart", cartGet);
app.post("/api/cart", cartPost);
app.delete("/api/cart/:itemId", cartItemDelete);
app.patch("/api/cart/:itemId", cartItemPatch);
// Wishlist
app.get("/api/wishlist", wishlistGet);
app.post("/api/wishlist", wishlistPost);
app.delete("/api/wishlist/:id", wishlistDelete);
// Offers
app.get("/api/offers", offersGet);
app.post("/api/offers", offersPost);
app.post("/api/offers/:id/action", offerActionPost);
// Orders
app.get("/api/orders", ordersGet);
app.post("/api/orders", ordersPost);
app.patch("/api/orders/:id/status", orderStatusPatch);
// Addresses
app.get("/api/addresses", addressesGet);
app.post("/api/addresses", addressesPost);
app.delete("/api/addresses/:id", addressDelete);
app.put("/api/addresses/:id", addressPut);
// Notifications
app.get("/api/notifications", notificationsGet);
app.post("/api/notifications/create", notificationsCreate);
app.post("/api/notifications/mark-read", notificationsMarkRead);
// Payments
app.post("/api/payments/paystack/initialize", paystackInit);
app.get("/api/payments/paystack/verify/:reference", paystackVerify);
app.get("/api/payments/paystack/config", paystackConfig);
app.post("/api/payments/bank-transfer/submit", bankTransferSubmit);
app.post("/api/payments/crypto/submit", cryptoSubmit);
// Admin — categories
app.get("/api/admin/categories", adminCategoriesGet);
app.post("/api/admin/categories", adminCategoriesPost);
app.delete("/api/admin/categories/:id", adminCategoryDelete);
app.put("/api/admin/categories/:id", adminCategoryPut);
// Admin — brands
app.get("/api/admin/brands", adminBrandsGet);
app.post("/api/admin/brands", adminBrandsPost);
app.delete("/api/admin/brands/:id", adminBrandDelete);
app.put("/api/admin/brands/:id", adminBrandPut);
// Admin — products
app.get("/api/admin/products", adminProductsGet);
app.post("/api/admin/products", adminProductsPost);
app.delete("/api/admin/products/:id", adminProductDelete);
app.patch("/api/admin/products/:id", adminProductPatch);
app.put("/api/admin/products/:id", adminProductPut);
app.post("/api/admin/products/:id/images", adminProductImagesPost);
// Admin — hero slides
app.get("/api/admin/hero-slides", adminHeroSlidesGet);
app.post("/api/admin/hero-slides", adminHeroSlidesPost);
app.post("/api/admin/hero-slides/reorder", adminHeroSlidesReorder);
app.delete("/api/admin/hero-slides/:slideId", adminHeroSlideDelete);
app.put("/api/admin/hero-slides/:slideId", adminHeroSlidePut);
// Admin — orders, customers, payments
app.get("/api/admin/orders", adminOrdersGet);
app.get("/api/admin/customers", adminCustomersGet);
app.patch("/api/admin/customers/:id", adminCustomerPatch);
app.get("/api/admin/bank-transfers", adminBankTransfersGet);
app.patch("/api/admin/bank-transfers/:id", adminBankTransferPatch);
app.get("/api/admin/crypto", adminCryptoGet);
app.patch("/api/admin/crypto/:id", adminCryptoPatch);
// Admin — stats & tools
app.get("/api/admin/stats/overview", adminStatsOverview);
app.get("/api/admin/stats/pending", adminStatsPending);
app.post("/api/admin/upload-image", adminUploadImage);
app.post("/api/admin/scrape-product", adminScrapeProduct);
// </api-registrations>

// Error middleware must be registered AFTER the routes it protects; Express
// only passes errors to middleware defined later in the stack.
app.use("/api", (err: unknown, req: Request, res: Response, _next: NextFunction) => {
	// Always respond JSON on /api so clients parsing response.json() don't
	// receive Express's default HTML error page for non-Error throws.
	console.error("ssr.api.error", {
		url: req.url,
		error: err instanceof Error ? err.stack : String(err),
	});
	res.status(500).json({ error: "Internal server error" });
});

function baseUrl(req: Request): string {
	const env = process.env.PUBLIC_URL || process.env.SITE_URL;
	if (env) return env.replace(/\/+$/, "");
	return `${req.protocol}://${req.hostname}`;
}

function escapeXml(s: string): string {
	return s.replace(/[&<>"']/g, (c) =>
		({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!,
	);
}

app.get("/robots.txt", (req, res) => {
  if (isSystemHost(req)) {
    res.type("text/plain").set("Cache-Control", "public, max-age=60, must-revalidate").set("Vary", "Host").send("User-agent: *\nDisallow: /\n");
    return;
  }
  const base = baseUrl(req);
  const body = ["User-agent: *", "Allow: /", "", `Sitemap: ${base}/sitemap.xml`, ""].join("\n");
  res.type("text/plain").set("Cache-Control", "public, max-age=60, must-revalidate").set("Vary", "Host").send(body);
});

app.get("/sitemap.xml", (req, res) => {
	const base = baseUrl(req);
	const urls = seoRoutes
		.filter((r) => typeof r.path === "string" && r.path.startsWith("/"))
		.map((r) => {
			const loc = `${base}${r.path}`;
			const parts = [`    <loc>${escapeXml(loc)}</loc>`];
			if (r.lastmod) parts.push(`    <lastmod>${escapeXml(r.lastmod)}</lastmod>`);
			if (r.changefreq) parts.push(`    <changefreq>${r.changefreq}</changefreq>`);
			if (r.priority !== undefined)
				parts.push(`    <priority>${r.priority.toFixed(1)}</priority>`);
			return `  <url>\n${parts.join("\n")}\n  </url>`;
		})
		.join("\n");
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	res.type("application/xml").set("Cache-Control", "public, max-age=3600").send(body);
});

if (import.meta.env.PROD) {
	const __dirname = dirname(fileURLToPath(import.meta.url));
	const clientDir = join(__dirname, "client");

	app.use(
		express.static(clientDir, {
			index: false,
			setHeaders(res, filePath) {
				res.set(
					"Cache-Control",
					filePath.includes("/assets/")
						? "public, max-age=31536000, immutable"
						: "no-cache",
				);
			},
		}),
	);

	app.use((_req, res, next) => {
		res.set("Cache-Control", "no-cache");
		next();
	});

	let template: string;
	try {
		template = readFileSync(join(clientDir, "index.html"), "utf-8");
	} catch (err) {
		console.error("ssr.template.load-failed", {
			path: join(clientDir, "index.html"),
			error: err instanceof Error ? err.message : String(err),
		});
		process.exit(1);
	}
	if (!template.includes("<!--app-head-->") || !template.includes("<!--app-html-->")) {
		// Fail fast at boot, same as a template load failure above: without
		// markers, every .replace() call on the render path is a no-op and we
		// would serve a shell with no <head> content and no rendered body on
		// every request. Preferring process.exit over a degraded mode ensures
		// an operator notices and fixes the build rather than serving broken
		// SEO-invisible pages indefinitely.
		console.error("ssr.template.markers-missing", {
			hasHead: template.includes("<!--app-head-->"),
			hasHtml: template.includes("<!--app-html-->"),
		});
		process.exit(1);
	}
	const fallbackShell = template
		.replace("<!--app-head-->", "")
		.replace("<!--app-html-->", "");

	// Resolve the SSR module once into a stable render function. A failed
	// load is unrecoverable at runtime - exiting lets the container
	// scheduler restart with a clean slate rather than leaving the server
	// to serve silent 503s indefinitely against a single startup log.
	type RenderResult = {
		html: string;
		head: string;
		status: number;
		redirect?: string;
	};
	let renderFn: ((url: string) => Promise<RenderResult>) | null = null;
	const SSR_MODULE_LOAD_TIMEOUT_MS = 30_000;
	const loadTimeout = setTimeout(() => {
		if (renderFn !== null) return;
		console.error("ssr.module.load-timeout", {
			timeoutMs: SSR_MODULE_LOAD_TIMEOUT_MS,
		});
		process.exit(1);
	}, SSR_MODULE_LOAD_TIMEOUT_MS);
	loadTimeout.unref();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const ssrModulePath = "../entry-server";
	(import(/* @vite-ignore */ ssrModulePath) as Promise<any>).then(
		(mod) => {
			clearTimeout(loadTimeout);
			renderFn = mod.render;
		},
		(err) => {
			clearTimeout(loadTimeout);
			console.error("ssr.module.load-failed", {
				error: err instanceof Error ? err.stack : String(err),
			});
			process.exit(1);
		},
	);

	app.get(/.*/, async (req, res, next) => {
		if (req.method !== "GET") return next();
		if (req.path.startsWith("/api")) return next();
		if (extname(req.path)) return next();
		const sendFallback = () =>
			res
				.status(503)
				.set("Content-Type", "text/html; charset=utf-8")
				.set("Cache-Control", "no-store")
				.send(fallbackShell);
		if (renderFn === null) {
			// Module not yet resolved; fall back without logging to avoid startup
			// noise before the first render is even possible. A terminal load
			// failure (import reject or 30s timeout) process.exit(1)s from the
			// loader above, so this branch is only the brief warmup window.
			return sendFallback();
		}
		try {
			const result = await renderFn(req.url);
			if (result.redirect) {
				// Redirect thrown from a loader/action surfaces as a Response.
				// Forward it so the browser actually navigates to the new URL
				// instead of seeing an empty shell with a stale status.
				res.redirect(result.status, result.redirect);
				return;
			}
			if (!result.html) {
				// A non-redirect Response was thrown from a loader (e.g.
				// `throw new Response(null, { status: 404 })`). renderToString
				// produced no markup, so we have a real status but no body.
				// Log so the case is observable in ops dashboards, and mark
				// no-store so CDNs don't cache an empty page as a valid hit.
				// User-visible 404 / error pages should come from a route
				// errorElement, not from this fallback path.
				console.error("ssr.render.error-response", {
					url: req.url,
					status: result.status,
				});
				res
					.status(result.status)
					.set("Content-Type", "text/html; charset=utf-8")
					.set("Cache-Control", "no-store")
					.send(fallbackShell);
				return;
			}
			// Function replacements disable String.replace's $-special sequences
			// ($&, $', $`, $$) so user-authored titles / JSON-LD like
			// "Save $& today" insert literally instead of being interpolated.
			const out = template
				.replace("<!--app-head-->", () => result.head)
				.replace("<!--app-html-->", () => result.html);
			res
				.status(result.status)
				.set("Content-Type", "text/html; charset=utf-8")
				.set("Cache-Control", "no-cache")
				.send(out);
		} catch (err) {
			// 503 surfaces the failure in CDN/monitoring without caching a broken
			// page as success. console.error (not warn) puts it at the right log
			// level for the observability pipeline to alert on.
			console.error("ssr.render.failed", {
				url: req.url,
				// Log the full stack — React's renderToString annotates it with
				// the failing component's call tree, which the message alone
				// discards.
				error: err instanceof Error ? err.stack : String(err),
			});
			sendFallback();
		}
	});

	const shutdown = async (signal: string) => {
		console.log(`Got ${signal}, shutting down gracefully...`);
		// Scope the ERR_MODULE_NOT_FOUND suppression to the import() only.
		// A closeConnection() failure that happens to carry the same code
		// (unlikely but possible for wrapped errors) must not be silently
		// swallowed - it indicates a real db-close failure worth logging.
		let mod: { closeConnection?: () => Promise<void> | void } | null = null;
		try {
			const dbClient = "./db/client" + ".js";
			// Source-literal optional module path; no request, environment, or user input reaches import().
			// eslint-disable-next-line no-unsanitized/method
			mod = await import(/* @vite-ignore */ dbClient);
		} catch (error: unknown) {
			const code = (error as { code?: string } | null)?.code;
			if (code !== "ERR_MODULE_NOT_FOUND") {
				console.error("ssr.shutdown.db-import-failed", {
					error: error instanceof Error ? error.message : String(error),
				});
			}
		}
		if (mod && typeof mod.closeConnection === "function") {
			try {
				await mod.closeConnection();
				console.log("Database connections closed");
			} catch (error: unknown) {
				console.error("ssr.shutdown.db-close-failed", {
					error: error instanceof Error ? error.message : String(error),
				});
			}
		}
		process.exit(0);
	};

	(["SIGTERM", "SIGINT"] as const).forEach((signal) => {
		process.once(signal, () => {
			void shutdown(signal);
		});
	});

	const rawPort = process.env.PORT || "3000";
	const port = parseInt(rawPort, 10);
	if (!Number.isInteger(port) || port <= 0 || port > 65535) {
		// parseInt("abc") returns NaN; passing that to app.listen throws
		// synchronously before the server.on("error") handler below can catch
		// it. Fail fast with an actionable log rather than a cryptic crash.
		console.error("ssr.server.invalid-port", { rawPort });
		process.exit(1);
	}
	const host = process.env.HOST || "0.0.0.0";
	// Run DB migrations before accepting traffic
	await ensureWishlistTable();
	const server = app.listen(port, host, () => {
		console.log(`Server listening on http://${host}:${port}`);
	});
	server.on("error", (err: NodeJS.ErrnoException) => {
		console.error("ssr.server.listen-failed", {
			port,
			host,
			code: err.code,
			error: err.message,
		});
		process.exit(1);
	});
}

export default app;
