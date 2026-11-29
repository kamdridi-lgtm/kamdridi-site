"use client";

import Image from "next/image";
import Link from "next/link";
import { Package, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/components/providers";
import { getVisibleCommerceProducts, CommerceProduct } from "@/data/commerce-products";

const REMOTE_CATALOG_URL =
  "https://retoydsgsuvznlpsguts.supabase.co/functions/v1/commerce-catalog";

const EXCAVATION_TEE: CommerceProduct = {
  id: "echoes-unearthed-excavation-tee",
  slug: "echoes-unearthed-excavation-tee",
  name: "ECHOES UNEARTHED / EXCAVATION TEE",
  subtitle: "ECHOES UNEARTHED",
  project: "ECHOES UNEARTHED",
  projectSlug: "echoes-unearthed",
  category: "Apparel",
  description: "Official ECHOES UNEARTHED Excavation T-Shirt. Made to order with the excavation artwork and KAM DRIDI identity.",
  images: ["/store/merch/official-tee-picture.png"],
  priceCents: 5200,
  currency: "CAD",
  saleMode: "buy_now",
  visible: true,
  checkoutEnabled: true,
  fulfillmentMode: "printful",
  requiresShipping: true,
  productPath: "/store/echoes-unearthed-excavation-tee",
  releasePath: "/store",
  badge: "Echoes Capsule",
  fulfillmentNote: "Made to order after payment. Please allow several weeks for production and delivery.",
  colors: ["Black", "White"],
  sizes: ["S", "M", "L", "XL", "XXL"]
};

const PRODUCT_IMAGE_OVERRIDES: Record<string, string> = {
  "printify-6a9f4be42198071f540cee93": "/store/merch/signal-target-tee-front-back.webp",
  "printify-6a9f2da33162b7d8e80b754a": "/store/merch/salieris-hands-printify-tee.jpg",
  "printify-6a9cbd18b94889af9e090807": "/store/merch/catalog/printify-6a9cbd18b94889af9e090807.webp",
  "printify-6a9d6702623fad2d7907246f": "/store/merch/catalog/printify-6a9d6702623fad2d7907246f.webp",
  "printify-6a9ea890809f36822405c13c": "/store/merch/catalog/printify-6a9ea890809f36822405c13c.webp",
  "printify-6a9f26d0f7e35632ab03cadb": "/store/merch/catalog/printify-6a9f26d0f7e35632ab03cadb.webp",
  "printify-6a9f3ee720baf6334b00cedd": "/store/merch/catalog/printify-6a9f3ee720baf6334b00cedd.webp",
  "printify-6a9f422cd40fdb1591080353": "/store/merch/catalog/printify-6a9f422cd40fdb1591080353.webp",
  "printify-6a9f46a825527eb794014cbd": "/store/merch/catalog/printify-6a9f46a825527eb794014cbd.webp",
  "printify-6a9f48ea93c507e7bf0282cd": "/store/merch/catalog/printify-6a9f48ea93c507e7bf0282cd.webp",
  "printify-6a9f61cb25527eb7940167f9": "/store/merch/catalog/printify-6a9f61cb25527eb7940167f9.webp",
  "printify-6a9ffa256ea49a878c01d83c": "/store/merch/catalog/printify-6a9f422cd40fdb1591080353.webp",
  "printify-6aa1c4cac89596b7df0c6085": "/store/merch/catalog/printify-6aa1c4cac89596b7df0c6085.webp",
  "printify-6aac9eaa3b171a63e70524ce": "/store/merch/catalog/printify-6aac9eaa3b171a63e70524ce.webp"
};

type RemoteProduct = {
  id: string;
  slug: string;
  name: string;
  subtitle?: string | null;
  project: string;
  project_slug: string;
  category: string;
  description: string;
  images?: string[] | null;
  price_cents: number;
  currency: "CAD" | "JPY";
  sale_mode: CommerceProduct["saleMode"];
  visible: boolean;
  checkout_enabled: boolean;
  fulfillment_mode: CommerceProduct["fulfillmentMode"];
  requires_shipping: boolean;
  quantity_limit?: number | null;
  product_path?: string | null;
  release_path?: string | null;
  badge?: string | null;
  fulfillment_note?: string | null;
  colors?: string[] | null;
  sizes?: string[] | null;
  formats?: string[] | null;
  production_components?: CommerceProduct["productionComponents"] | null;
};

function normalizeRemoteProduct(product: RemoteProduct): CommerceProduct {
  const imageOverride = PRODUCT_IMAGE_OVERRIDES[product.id];

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    subtitle: product.subtitle || "",
    project: product.project,
    projectSlug: product.project_slug,
    category: product.category,
    description: product.description,
    images: imageOverride
      ? [imageOverride]
      : Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : ["/assets/images/releases/war-machines-cover.png"],
    priceCents: product.price_cents,
    currency: product.currency,
    saleMode: product.sale_mode,
    visible: product.visible,
    checkoutEnabled: product.checkout_enabled,
    fulfillmentMode: product.fulfillment_mode,
    requiresShipping: product.requires_shipping,
    quantityLimit: product.quantity_limit ?? undefined,
    productPath: product.product_path || `/store#${product.id}`,
    releasePath: product.release_path || "/store",
    badge: product.badge || undefined,
    fulfillmentNote: product.fulfillment_note || undefined,
    colors: product.colors || undefined,
    sizes: product.sizes || undefined,
    formats: product.formats || undefined,
    productionComponents: product.production_components || undefined
  };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "CAD"
  }).format(value);
}

function RecommendationThumbnail({ src }: { src?: string }) {
  const [loadMode, setLoadMode] = useState<"optimized" | "original" | "placeholder">(
    !src ? "placeholder" : src.startsWith("/") ? "optimized" : "original"
  );

  return (
    <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded bg-black/60">
      {src && loadMode !== "placeholder" ? (
        <Image
          key={loadMode}
          src={src}
          alt=""
          width={44}
          height={44}
          unoptimized={loadMode === "original"}
          onError={() => setLoadMode(loadMode === "optimized" ? "original" : "placeholder")}
          className="h-full w-full object-cover"
        />
      ) : (
        <Package className="h-5 w-5 text-stone-400" strokeWidth={1.5} />
      )}
    </span>
  );
}

export function Storefront({ checkoutEnabled }: { checkoutEnabled: boolean }) {
  const searchParams = useSearchParams();
  const { addToCart, clearCart, setCartOpen } = useApp();
  const [status, setStatus] = useState<{
    message: string;
    tone: "success" | "warning" | "error";
  } | null>(null);
  const [allProducts, setAllProducts] = useState<CommerceProduct[]>([]);
  const [catalogState, setCatalogState] = useState<"loading" | "ready" | "error">("loading");
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string | undefined>>({});
  const [selectedColors, setSelectedColors] = useState<Record<string, string | undefined>>({});
  const purchaseState = searchParams.get("purchase") || searchParams.get("checkout");
  const checkoutSessionId = searchParams.get("session_id");
  const requestedFilter = searchParams.get("filter");

  useEffect(() => {
    let cancelled = false;

    void fetch(REMOTE_CATALOG_URL, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Remote catalog unavailable");
        const payload = await response.json();
        if (!Array.isArray(payload?.products)) throw new Error("Invalid remote catalog");
        const normalized = (payload.products as RemoteProduct[])
          .filter((product) => product.visible && product.currency === "CAD")
          .map(normalizeRemoteProduct);
        if (!cancelled) {
          // Supabase is the only authority for storefront visibility, price,
          // sale mode and checkout eligibility. Fail closed rather than
          // exposing stale checked-in merchandise when the catalog is down.
          setAllProducts(normalized);
          setCatalogState("ready");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAllProducts([]);
          setCatalogState("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (purchaseState === "success") {
      if (!checkoutSessionId) {
        setStatus({
          message: "We could not verify this checkout. Your cart has been kept.",
          tone: "error"
        });
      } else {
        setStatus({ message: "Verifying your secure payment…", tone: "warning" });
        void fetch(`/api/checkout/session?session_id=${encodeURIComponent(checkoutSessionId)}`, {
          cache: "no-store"
        })
          .then(async (response) => {
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.paid !== true) {
              throw new Error(payload.error || "Payment has not been confirmed.");
            }

            if (!cancelled) {
              clearCart();
              window.localStorage.removeItem("kamdridi-pending-checkout");
              setStatus({ message: "Payment confirmed. Your order has been received.", tone: "success" });
            }
          })
          .catch((error: unknown) => {
            if (!cancelled) {
              setStatus({
                message: error instanceof Error ? error.message : "Payment verification failed. Your cart has been kept.",
                tone: "error"
              });
            }
          });
      }
    } else if (purchaseState === "cancelled") {
      setStatus({ message: "Checkout cancelled. Your cart is still available.", tone: "warning" });
    }

    if (requestedFilter) {
      setActiveFilter(requestedFilter);
    }

    const hash = window.location.hash;
    if (hash) {
      setTimeout(() => {
        const elementId = decodeURIComponent(hash.slice(1));
        const el = document.getElementById(elementId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("ring-2", "ring-[#f4c66a]", "ring-offset-4", "ring-offset-black", "transition-all", "duration-1000");
          setTimeout(() => {
            el.classList.remove("ring-2", "ring-[#f4c66a]", "ring-offset-4", "ring-offset-black");
          }, 3000);
        }
      }, 300);
    }
    return () => {
      cancelled = true;
    };
  }, [checkoutSessionId, clearCart, purchaseState, requestedFilter]);

  const getButtonLabel = (product: CommerceProduct) => {
    if (product.saleMode === "sold_out") return "SOLD OUT";
    if (product.saleMode === "coming_soon") return "PRE-ORDERS OPEN SOON";
    if (!checkoutEnabled || !product.checkoutEnabled) return "NOT AVAILABLE YET";
    if (product.saleMode === "preorder") return "PRE-ORDER";
    if (product.saleMode === "digital") return "ORDER DIGITAL";
    return "ADD TO CART";
  };

  const handleAddToCart = (product: CommerceProduct) => {
    if (
      product.saleMode === "sold_out" ||
      product.saleMode === "coming_soon" ||
      !checkoutEnabled || !product.checkoutEnabled
    ) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.priceCents / 100,
      image: product.images[0],
      color: selectedColors[product.id] || product.colors?.[0],
      size: selectedSizes[product.id] || product.sizes?.[0]
    });
    setCartOpen(true);
  };

  const renderProductCard = (product: CommerceProduct) => {
    const isSoldOut = product.saleMode === "sold_out";
    const isComingSoon = product.saleMode === "coming_soon";
    const isUnavailable = isSoldOut || isComingSoon || !checkoutEnabled || !product.checkoutEnabled;
    const productCategory = product.category.toLowerCase();
    const suggestedProducts = availableRecommendations
      .filter((other) => other.id !== product.id && (
        other.projectSlug === product.projectSlug || other.category.toLowerCase() === productCategory
      ))
      .sort((a, b) => recommendationScore(b) - recommendationScore(a))
      .slice(0, 2);

    function recommendationScore(other: CommerceProduct) {
      return Number(other.projectSlug === product.projectSlug) * 2
        + Number(other.category.toLowerCase() === productCategory);
    }

    return (
      <div key={product.id} id={product.id} tabIndex={-1} className="group relative flex scroll-mt-28 flex-col overflow-hidden rounded-[24px] border border-white/10 bg-black/40">
        <div className="relative aspect-square overflow-hidden bg-black/60">
          {product.id === "kamdridi-logo-keychain" && isComingSoon ? (
            <div aria-hidden="true" className="grid h-full place-items-center bg-[radial-gradient(ellipse_at_center,#361b1a,#0c0909_73%)]">
              <Package className="h-16 w-16 text-[#dabb87]" strokeWidth={1} />
            </div>
          ) : (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className={`object-cover transition duration-700 ${isSoldOut ? "grayscale opacity-50" : "group-hover:scale-105"}`}
            />
          )}
          {product.saleMode === "preorder" && (
            <div className="absolute left-4 top-4 rounded-full border border-amber-500/30 bg-amber-950/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-amber-500 backdrop-blur">
              Pre-order
            </div>
          )}
          {product.saleMode === "sold_out" && (
            <div className="absolute left-4 top-4 rounded-full border border-red-500/30 bg-red-950/80 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-red-500 backdrop-blur">
              Sold Out
            </div>
          )}
          {isComingSoon && (
            <div className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] backdrop-blur ${product.id === "kamdridi-logo-keychain" ? "border-red-500/45 bg-red-950/90 text-red-300" : "border-[#e5d1aa]/45 bg-black/80 text-[#e5d1aa]"}`}>
              {product.badge || "COMING SOON"}
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-stone-500">
            <span>{product.projectSlug.replace(/-/g, " ")}</span>
            <span>{product.category}</span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 translate="no" className="notranslate font-display text-xl uppercase tracking-wider text-white">{product.name}</h3>
              <p translate="no" className="notranslate mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f4c66a]">
                {product.subtitle}
              </p>
            </div>
            <span className="shrink-0 text-right text-sm font-bold uppercase tracking-[0.12em] text-[#f4c66a]">
              {isComingSoon ? "Price TBA" : formatCurrency(product.priceCents / 100)}
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-stone-400">{product.description}</p>

          {product.colors && product.colors.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-stone-500">Color</div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColors((prev) => ({ ...prev, [product.id]: c }))}
                    className={`rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] ${selectedColors[product.id] === c || (!selectedColors[product.id] && product.colors![0] === c) ? "border-[#f4c66a] bg-[#f4c66a]/10 text-[#f4c66a]" : "border-white/10 text-stone-400"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes && product.sizes.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-stone-500">Size</div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSizes((prev) => ({ ...prev, [product.id]: s }))}
                    className={`rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] ${selectedSizes[product.id] === s || (!selectedSizes[product.id] && product.sizes![0] === s) ? "border-[#f4c66a] bg-[#f4c66a]/10 text-[#f4c66a]" : "border-white/10 text-stone-400"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleAddToCart(product)}
            disabled={isUnavailable}
            className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-bold uppercase tracking-[0.2em] transition ${isUnavailable ? "cursor-not-allowed bg-stone-800 text-stone-500" : "bg-[#f4c66a] text-black hover:bg-[#ffd989]"}`}
          >
            {getButtonLabel(product)}
            {!isUnavailable && <ShoppingBag className="h-4 w-4" />}
          </button>
          {suggestedProducts.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="mb-2 text-xs font-semibold text-[#f4c66a]">You may also like</p>
              <ul className="grid gap-2">
                {suggestedProducts.map((other) => (
                  <li key={other.id}>
                    <a
                      href={`#${encodeURIComponent(other.id)}`}
                      className="flex min-w-0 items-center gap-3 rounded-lg p-1 text-sm text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-[#f4c66a]"
                    >
                      <RecommendationThumbnail key={other.images[0]} src={other.images[0]} />
                      <span className="min-w-0">
                        <span className="block leading-snug">{other.name}</span>
                        <span className="text-xs text-stone-400">{formatCurrency(other.priceCents / 100)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  };

  const filters = [
    { label: "ALL", value: "ALL" },
    { label: "17 FOR EVER", value: "australia-17-for-ever" },
    { label: "ECHOES BRASIL", value: "echoes-un-live-in-brasil" },
    { label: "SALIERI", value: "salieris-hands" },
    { label: "ECHOES UNEARTHED", value: "echoes-unearthed" },
    { label: "OUR LOST DREAMS", value: "our-lost-dreams" },
    { label: "WAR MACHINES JP", value: "war-machines-japan" },
    { label: "KAMDRIDI", value: "kamdridi-core" },
    { label: "DIGITAL", value: "digital" }
  ];

  const filteredProducts = allProducts.filter((p) => {
    if (activeFilter === "ALL") return true;
    if (activeFilter === "digital") return p.category === "Digital Access" || p.saleMode === "digital";
    return p.projectSlug === activeFilter;
  });

  const availableRecommendations = checkoutEnabled
    ? filteredProducts.filter((product) =>
      product.checkoutEnabled && product.saleMode !== "sold_out" && product.saleMode !== "coming_soon"
    )
    : [];

  const featured = filteredProducts.filter((p) => p.id === "kamdridi-gold-logo-tee" || p.id === "echoes-unearthed-crest-tee" || p.id === "echoes-brasil-expanded-2026");
  const australia = filteredProducts.filter((p) => p.projectSlug === "australia-17-for-ever");
  const echoesBrasil = filteredProducts.filter((p) => p.projectSlug === "echoes-un-live-in-brasil" && !featured.includes(p));
  const salieri = filteredProducts.filter((p) => p.projectSlug === "salieris-hands");
  const echoesUnearthed = filteredProducts
    .filter((p) => p.projectSlug === "echoes-unearthed" && !featured.includes(p))
    .sort((a, b) => {
      if (a.id === "echoes-unearthed-digital-album") return -1;
      if (b.id === "echoes-unearthed-digital-album") return 1;
      return a.name.localeCompare(b.name);
    });
  const keychainProducts = filteredProducts.filter((p) => p.id === "kamdridi-logo-keychain");
  const kamdridiCore = filteredProducts.filter((p) => p.projectSlug === "kamdridi-core" && p.id !== "kamdridi-logo-keychain" && !featured.includes(p) && p.category !== "Digital Access");
  const digitalAccess = filteredProducts.filter(
    (p) => (p.category === "Digital Access" || p.saleMode === "digital") && p.projectSlug !== "echoes-unearthed"
  );

  const groupedIds = new Set([...featured, ...australia, ...echoesBrasil, ...salieri, ...echoesUnearthed, ...keychainProducts, ...kamdridiCore, ...digitalAccess].filter(p => activeFilter === "ALL" || !featured.includes(p) || [...australia, ...echoesBrasil, ...salieri, ...echoesUnearthed, ...keychainProducts, ...kamdridiCore, ...digitalAccess].includes(p)).map(p => p.id));
  const otherProducts = filteredProducts.filter(p => !groupedIds.has(p.id));

  return (
    <div id="featured" className="grid scroll-mt-36 gap-16">
      {catalogState === "loading" && <p role="status" className="text-center text-stone-300">Loading official merchandise…</p>}
      {catalogState === "error" && <p role="alert" className="text-center text-stone-300">The catalog is temporarily unavailable. Please try again later or <Link href="/contact" className="underline">contact us</Link>.</p>}
      {catalogState === "ready" && filteredProducts.length === 0 && <p role="status" className="text-center text-stone-300">No products are currently listed in this selection.</p>}
      {status && (
        <div aria-live="polite" className={`rounded-[24px] border p-4 text-center text-sm font-semibold tracking-wide ${
          status.tone === "success"
            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
            : status.tone === "error"
              ? "border-rose-500/25 bg-rose-500/10 text-rose-200"
              : "border-amber-500/25 bg-amber-500/10 text-amber-100"
        }`}>
          {status.message}
        </div>
      )}

      {!checkoutEnabled && (
        <div className="rounded-[24px] border border-amber-500/25 bg-amber-500/10 p-4 text-center text-sm leading-7 text-amber-100">
          Secure checkout setup is in progress. The catalog remains visible, but payment cannot open until Stripe credentials are connected.
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setActiveFilter(f.value)}
            className={`rounded-full border px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em] transition ${activeFilter === f.value ? "border-[#f4c66a] bg-[#f4c66a] text-black" : "border-white/20 bg-black/50 text-stone-400 hover:border-[#f4c66a]/50 hover:text-[#f4c66a]"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {featured.length > 0 && activeFilter === "ALL" && (
        <section>
          <h2 className="mb-8 font-display text-3xl uppercase tracking-widest text-[#f4c66a]">Featured</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map(renderProductCard)}
          </div>
        </section>
      )}

      {australia.length > 0 && (
        <section id="australia-17-for-ever" className="scroll-mt-36">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e5d1aa]">Australian summer · January 2027</p>
              <h2 className="mt-3 font-display text-3xl uppercase tracking-widest text-white">17 For Ever</h2>
            </div>
            <Link href="/australia" className="text-xs font-bold uppercase tracking-[0.2em] text-[#e5d1aa] transition hover:text-white">
              Explore the campaign →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {australia.map(renderProductCard)}
          </div>
        </section>
      )}

      {echoesBrasil.length > 0 && (
        <section>
          <h2 className="mb-8 font-display text-3xl uppercase tracking-widest text-white">Echoes Un Live In Brasil</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {echoesBrasil.map(renderProductCard)}
          </div>
        </section>
      )}

      {salieri.length > 0 && (
        <section>
          <h2 className="mb-8 font-display text-3xl uppercase tracking-widest text-white">Salieri&apos;s Hands</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {salieri.map(renderProductCard)}
          </div>
        </section>
      )}

      {echoesUnearthed.length > 0 && (
        <section id="echoes-unearthed" className="scroll-mt-36">
          <div className="mb-8 rounded-[28px] border border-[#f4c66a]/25 bg-[linear-gradient(135deg,rgba(244,198,106,0.10),rgba(0,0,0,0.72))] p-6 md:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#f4c66a]">Direct digital · verified HD masters</p>
            <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="font-display text-3xl uppercase tracking-widest text-white">Echoes Unearthed</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-300">
                  Nine-track digital programme in verified 24-bit / 48 kHz WAV. Individual tracks are CA$2.99.
                  The complete album is CA$16.00. ECHOES OF OUR YOUTH remains exclusive to the physical edition.
                </p>
              </div>
              <div className="shrink-0 rounded-2xl border border-white/10 bg-black/45 px-5 py-4 text-sm leading-6 text-stone-300">
                <span className="font-bold text-[#f4c66a]">Already bought a track?</span>
                <br />
                A private 20% album-upgrade offer is sent after 48 hours:
                <span className="ml-1 font-bold text-white">CA$12.80</span>.
                <br />
                One offer per qualifying purchase history; discounts do not stack.
              </div>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {echoesUnearthed.map(renderProductCard)}
          </div>
        </section>
      )}

      {keychainProducts.length > 0 && (
        <section id="kamdridi-logo-keychain" className="scroll-mt-36 rounded-[28px] border border-red-500/25 bg-red-950/10 p-5 md:p-7">
          <div className="mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-red-300">COMING SOON · SUPPLIER PROOF PENDING</p>
            <h2 className="mt-2 font-display text-3xl uppercase tracking-widest text-white">KAMDRIDI Boxed Metal Logo Keychain</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-300">Owner-approved visual concept. Checkout remains locked until the supplier quote, exact dimensions, manufacturing method, packaging, landed cost and final proof are verified.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {keychainProducts.map(renderProductCard)}
          </div>
        </section>
      )}

      {kamdridiCore.length > 0 && (
        <section>
          <h2 className="mb-8 font-display text-3xl uppercase tracking-widest text-white">KAMDRIDI Core</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {kamdridiCore.map(renderProductCard)}
          </div>
        </section>
      )}

      {otherProducts.length > 0 && (
        <section>
          <h2 className="mb-8 font-display text-3xl uppercase tracking-widest text-white">More official products</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{otherProducts.map(renderProductCard)}</div>
        </section>
      )}

      {digitalAccess.length > 0 && (
        <section>
          <h2 className="mb-8 font-display text-3xl uppercase tracking-widest text-white">Digital Access</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {digitalAccess.map(renderProductCard)}
          </div>
        </section>
      )}
    </div>
  );
}
