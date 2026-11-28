import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  BRAND_CONTACT,
  INITIAL_PRODUCTS,
  formatNGN,
  resolveModePricing,
} from '../data/products';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  ActivePage,
  BespokeSpec,
  CartItem,
  CustomProductInput,
  CustomerOrderRecord,
  FirestoreOrderItem,
  GenderCategory,
  OrderMode,
  OrderReceipt,
  OrderStatus,
  Product,
  ProductPricing,
  SilhouetteType,
} from '../types/store';

interface StoredCatalogOverride {
  pricing: ProductPricing;
  gender?: GenderCategory;
}

type CatalogOverridesMap = Record<string, StoredCatalogOverride>;

interface StoredCustomProduct extends Product {
  createdAtMs: number;
}

const OWNER_EMAIL = 'ucheokocha11@gmail.com';
const BAG_STORAGE_KEY = 'bella_footwears_bag_v2';
const CATALOG_CACHE_KEY = 'bella_footwears_catalog_overrides_v1';
const CUSTOM_PRODUCTS_CACHE_KEY = 'bella_footwears_custom_products_v1';

const VALID_SILHOUETTES: SilhouetteType[] = [
  'palm-slippers',
  'slides',
  'sandals',
  'loafers',
  'oxfords',
];

interface StoreContextValue {
  products: Product[];
  customProductCount: number;
  orders: CustomerOrderRecord[];
  newOrdersCount: number;
  activePage: ActivePage;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number | null;
  hasUnpricedCartItems: boolean;
  isBagOpen: boolean;
  announcementVisible: boolean;
  lastOrderReceipt: OrderReceipt | null;
  user: User | null;
  authReady: boolean;
  isAdminUser: boolean;
  cloudSynced: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  setIsBagOpen: (open: boolean) => void;
  dismissAnnouncement: () => void;
  navigateTo: (page: ActivePage) => void;
  openProduct: (productId: string) => void;
  addToCart: (params: {
    product: Product;
    selectedSize: number;
    selectedLeather: string;
    orderMode: OrderMode;
    bespokeSpec?: BespokeSpec;
  }) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  updateProductPricing: (
    productId: string,
    pricing: ProductPricing,
    gender?: GenderCategory
  ) => Promise<void>;
  createCustomProduct: (input: CustomProductInput) => Promise<Product>;
  updateCustomProduct: (productId: string, input: CustomProductInput) => Promise<void>;
  deleteCustomProduct: (productId: string) => Promise<void>;
  resetAllPrices: () => Promise<void>;
  exportCatalogOverrides: () => string;
  importCatalogOverrides: (rawJson: string) => Promise<boolean>;
  submitOrder: (customer: {
    customerName: string;
    phone: string;
    email: string;
    locationNote: string;
    address: string;
  }) => Promise<OrderReceipt>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  clearReceipt: () => void;
  buildWhatsAppUrl: (overrideText?: string) => string;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function loadCachedOverrides(): CatalogOverridesMap {
  try {
    const raw = localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as CatalogOverridesMap;
  } catch {
    return {};
  }
}

function loadCachedCustomProducts(): StoredCustomProduct[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRODUCTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredCustomProduct[]) : [];
  } catch {
    return [];
  }
}

function sanitizePrice(val: number | null): number | null {
  if (val === null || !Number.isFinite(val) || val <= 0) return null;
  return Math.min(Math.round(val), 50000000);
}

function sanitizePricing(pricing: ProductPricing): ProductPricing {
  const rmReg = sanitizePrice(pricing.readyMadeRegularNGN);
  const rmDiscRaw = sanitizePrice(pricing.readyMadeDiscountNGN);
  const rmDisc = rmReg !== null && rmDiscRaw !== null && rmDiscRaw < rmReg ? rmDiscRaw : null;

  const bsReg = sanitizePrice(pricing.bespokeRegularNGN);
  const bsDiscRaw = sanitizePrice(pricing.bespokeDiscountNGN);
  const bsDisc = bsReg !== null && bsDiscRaw !== null && bsDiscRaw < bsReg ? bsDiscRaw : null;

  return {
    readyMadeRegularNGN: rmReg,
    readyMadeDiscountNGN: rmDisc,
    bespokeRegularNGN: bsReg,
    bespokeDiscountNGN: bsDisc,
  };
}

function isValidImageString(url: string): boolean {
  if (typeof url !== 'string' || url.length < 5 || url.length > 250000) return false;
  return (
    /^https:\/\/.*/.test(url) ||
    /^\/assets\/.*/.test(url) ||
    /^data:image\/(jpeg|webp|png);base64,.*/.test(url)
  );
}

function sanitizeSizes(sizes: number[], fallbackGender: GenderCategory): number[] {
  const cleaned = Array.from(
    new Set(
      sizes
        .map((n) => Math.round(Number(n)))
        .filter((n) => Number.isInteger(n) && n >= 30 && n <= 52)
    )
  )
    .sort((a, b) => a - b)
    .slice(0, 15);

  if (cleaned.length > 0) return cleaned;
  return fallbackGender === 'men'
    ? [40, 41, 42, 43, 44, 45, 46]
    : [36, 37, 38, 39, 40, 41, 42];
}

function validateAndNormalizeCustomInput(input: CustomProductInput): {
  name: string;
  gender: GenderCategory;
  silhouette: SilhouetteType;
  leatherFinish: string;
  description: string;
  imageUrl: string;
  availableSizes: number[];
  isNewArrival: boolean;
  supportsBespoke: boolean;
  pricing: ProductPricing;
} {
  const name = input.name.trim().slice(0, 100);
  if (name.length < 2) {
    throw new Error('Product name must be at least 2 characters.');
  }

  const leatherFinish = input.leatherFinish.trim().slice(0, 120);
  if (leatherFinish.length < 2) {
    throw new Error('Material / colour finish must be at least 2 characters.');
  }

  const description = input.description.trim().slice(0, 600);
  if (description.length < 2) {
    throw new Error('Product description must be at least 2 characters.');
  }

  const imageUrl = input.imageUrl.trim();
  if (!isValidImageString(imageUrl)) {
    throw new Error(
      'Attach a photo from your device or paste a valid HTTPS image URL (compressed under 250 KB).'
    );
  }

  const gender: GenderCategory = input.gender === 'women' ? 'women' : 'men';
  const silhouette: SilhouetteType = VALID_SILHOUETTES.includes(input.silhouette)
    ? input.silhouette
    : 'slides';

  const pricing = sanitizePricing(input.pricing);
  if (
    input.pricing.readyMadeDiscountNGN !== null &&
    (input.pricing.readyMadeRegularNGN === null ||
      input.pricing.readyMadeDiscountNGN >= input.pricing.readyMadeRegularNGN)
  ) {
    throw new Error('Ready-Made discounted price must be lower than the regular price.');
  }
  if (
    input.pricing.bespokeDiscountNGN !== null &&
    (input.pricing.bespokeRegularNGN === null ||
      input.pricing.bespokeDiscountNGN >= input.pricing.bespokeRegularNGN)
  ) {
    throw new Error('Bespoke discounted price must be lower than the regular price.');
  }

  const availableSizes = sanitizeSizes(input.availableSizes, gender);

  return {
    name,
    gender,
    silhouette,
    leatherFinish,
    description,
    imageUrl,
    availableSizes,
    isNewArrival: Boolean(input.isNewArrival),
    supportsBespoke: Boolean(input.supportsBespoke),
    pricing,
  };
}

function buildCustomProductRecord(
  id: string,
  data: Record<string, unknown>
): StoredCustomProduct | null {
  const name = typeof data.name === 'string' ? data.name : '';
  const imageUrl = typeof data.imageUrl === 'string' ? data.imageUrl : '';
  if (!name || !imageUrl) return null;

  const gender: GenderCategory = data.gender === 'women' ? 'women' : 'men';
  const silhouette: SilhouetteType = VALID_SILHOUETTES.includes(data.silhouette as SilhouetteType)
    ? (data.silhouette as SilhouetteType)
    : 'slides';
  const leatherFinish =
    typeof data.leatherFinish === 'string' ? data.leatherFinish : 'Handcrafted Leather';
  const description =
    typeof data.description === 'string'
      ? data.description
      : 'Handcrafted BELLA FOOTWEARS pair.';
  const rawSizes = Array.isArray(data.availableSizes)
    ? data.availableSizes.map((s) => Number(s))
    : [];
  const availableSizes = sanitizeSizes(rawSizes, gender);
  const supportsBespoke =
    typeof data.supportsBespoke === 'boolean' ? data.supportsBespoke : true;
  const isNewArrival =
    typeof data.isNewArrival === 'boolean' ? data.isNewArrival : true;

  const pricing = sanitizePricing({
    readyMadeRegularNGN:
      typeof data.readyMadeRegularNGN === 'number' ? data.readyMadeRegularNGN : null,
    readyMadeDiscountNGN:
      typeof data.readyMadeDiscountNGN === 'number' ? data.readyMadeDiscountNGN : null,
    bespokeRegularNGN:
      typeof data.bespokeRegularNGN === 'number' ? data.bespokeRegularNGN : null,
    bespokeDiscountNGN:
      typeof data.bespokeDiscountNGN === 'number' ? data.bespokeDiscountNGN : null,
  });

  const ts = data.createdAt as { toMillis?: () => number } | undefined;
  const createdAtMs = typeof ts?.toMillis === 'function' ? ts.toMillis() : Date.now();

  return {
    id,
    slug: id,
    name,
    gender,
    isCustom: true,
    silhouette,
    pricing,
    isNewArrival,
    supportsBespoke,
    leatherFinish,
    leatherOptions: [leatherFinish],
    liningDetail: 'Handcrafted cushioned footbed',
    soleConstruction: 'Durable handcrafted outsole',
    availableSizes,
    imageUrl,
    description,
    craftNotes: [
      `Crafted with ${leatherFinish}`,
      supportsBespoke
        ? 'Available ready-made or bespoke custom-fit to your foot measurements'
        : 'Ready-made handcrafted pair',
    ],
    createdAtMs,
  };
}

function generateCustomProductId(name: string): string {
  const slugPart = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return `bf-custom-${slugPart || 'pair'}-${suffix}`.slice(0, 80);
}

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'new',
  'confirmed',
  'in-production',
  'completed',
  'cancelled',
];

function buildCustomerOrderRecord(
  id: string,
  data: Record<string, unknown>
): CustomerOrderRecord | null {
  const customerName = typeof data.customerName === 'string' ? data.customerName : '';
  const phone = typeof data.phone === 'string' ? data.phone : '';
  if (!customerName || !phone) return null;

  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items: FirestoreOrderItem[] = rawItems
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
    .map((entry) => ({
      productId: typeof entry.productId === 'string' ? entry.productId : '',
      productName: typeof entry.productName === 'string' ? entry.productName : 'Footwear Item',
      selectedSize: typeof entry.selectedSize === 'number' ? entry.selectedSize : 40,
      selectedLeather: typeof entry.selectedLeather === 'string' ? entry.selectedLeather : 'Leather',
      orderMode: entry.orderMode === 'bespoke' ? ('bespoke' as OrderMode) : ('ready-made' as OrderMode),
      bespokeSummary: typeof entry.bespokeSummary === 'string' ? entry.bespokeSummary : '',
      quantity: typeof entry.quantity === 'number' && entry.quantity > 0 ? entry.quantity : 1,
      unitPriceNGN: typeof entry.unitPriceNGN === 'number' ? entry.unitPriceNGN : null,
      lineTotalNGN: typeof entry.lineTotalNGN === 'number' ? entry.lineTotalNGN : null,
    }));

  const status: OrderStatus = VALID_ORDER_STATUSES.includes(data.status as OrderStatus)
    ? (data.status as OrderStatus)
    : 'new';

  const ts = data.createdAt as { toMillis?: () => number } | undefined;
  const createdAtMs = typeof ts?.toMillis === 'function' ? ts.toMillis() : Date.now();
  const createdAtLabel = new Date(createdAtMs).toLocaleString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    orderId: typeof data.orderId === 'string' ? data.orderId : id,
    customerName,
    phone,
    email: typeof data.email === 'string' ? data.email : '',
    locationNote: typeof data.locationNote === 'string' ? data.locationNote : '',
    address: typeof data.address === 'string' ? data.address : '',
    items,
    itemCount: typeof data.itemCount === 'number' ? data.itemCount : items.length,
    subtotalNGN: typeof data.subtotalNGN === 'number' ? data.subtotalNGN : null,
    status,
    createdAtLabel,
    createdAtMs,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<CatalogOverridesMap>(loadCachedOverrides);
  const [customProducts, setCustomProducts] = useState<StoredCustomProduct[]>(
    loadCachedCustomProducts
  );
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activePage, setActivePage] = useState<ActivePage>({ view: 'home' });
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [lastOrderReceipt, setLastOrderReceipt] = useState<OrderReceipt | null>(null);

  // Firebase Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdminUser(false);
        setAuthReady(true);
        return;
      }

      const isVerifiedOwner =
        Boolean(nextUser.emailVerified) &&
        nextUser.email?.toLowerCase() === OWNER_EMAIL;

      if (isVerifiedOwner) {
        setIsAdminUser(true);
        setAuthReady(true);
        return;
      }

      // Check Firestore admins/{uid} collection if not the bootstrapped owner email
      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdminUser(Boolean(nextUser.emailVerified) && adminSnap.exists());
      } catch {
        setIsAdminUser(false);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // Real-time Firestore catalogOverrides listener (public read)
  useEffect(() => {
    const colRef = collection(db, 'catalogOverrides');
    const unsub = onSnapshot(
      colRef,
      (snapshot) => {
        const nextMap: CatalogOverridesMap = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const gender =
            data.gender === 'men' || data.gender === 'women'
              ? (data.gender as GenderCategory)
              : undefined;
          nextMap[docSnap.id] = {
            pricing: sanitizePricing({
              readyMadeRegularNGN:
                typeof data.readyMadeRegularNGN === 'number'
                  ? data.readyMadeRegularNGN
                  : null,
              readyMadeDiscountNGN:
                typeof data.readyMadeDiscountNGN === 'number'
                  ? data.readyMadeDiscountNGN
                  : null,
              bespokeRegularNGN:
                typeof data.bespokeRegularNGN === 'number'
                  ? data.bespokeRegularNGN
                  : null,
              bespokeDiscountNGN:
                typeof data.bespokeDiscountNGN === 'number'
                  ? data.bespokeDiscountNGN
                  : null,
            }),
            ...(gender ? { gender } : {}),
          };
        });
        setOverrides(nextMap);
        setCloudSynced(true);
        try {
          localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(nextMap));
        } catch {
          // Ignore storage cache errors
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'catalogOverrides');
      }
    );

    return () => unsub();
  }, []);

  // Real-time Firestore customProducts listener (public read)
  useEffect(() => {
    const colRef = collection(db, 'customProducts');
    const unsub = onSnapshot(
      colRef,
      (snapshot) => {
        const nextList: StoredCustomProduct[] = [];
        snapshot.forEach((docSnap) => {
          const built = buildCustomProductRecord(
            docSnap.id,
            docSnap.data() as Record<string, unknown>
          );
          if (built) {
            nextList.push(built);
          }
        });
        nextList.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setCustomProducts(nextList);
        setCloudSynced(true);
        try {
          localStorage.setItem(CUSTOM_PRODUCTS_CACHE_KEY, JSON.stringify(nextList));
        } catch {
          // Ignore storage cache errors (e.g. quota when many photos stored)
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'customProducts');
      }
    );

    return () => unsub();
  }, []);

  // Admin-only real-time listener for incoming customer orders
  useEffect(() => {
    if (!authReady || !isAdminUser) {
      setOrders([]);
      return;
    }

    const colRef = collection(db, 'orders');
    const unsub = onSnapshot(
      colRef,
      (snapshot) => {
        const nextOrders: CustomerOrderRecord[] = [];
        snapshot.forEach((docSnap) => {
          const parsed = buildCustomerOrderRecord(
            docSnap.id,
            docSnap.data() as Record<string, unknown>
          );
          if (parsed) {
            nextOrders.push(parsed);
          }
        });
        nextOrders.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOrders(nextOrders);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    return () => unsub();
  }, [authReady, isAdminUser]);

  const products = useMemo<Product[]>(() => {
    const builtInWithOverrides = INITIAL_PRODUCTS.map((base) => {
      const ov = overrides[base.id];
      if (!ov) return base;
      return {
        ...base,
        pricing: ov.pricing ?? base.pricing,
        gender: ov.gender ?? base.gender,
        categoryNeedsReview: ov.gender ? false : base.categoryNeedsReview,
      };
    });
    return [...customProducts, ...builtInWithOverrides];
  }, [customProducts, overrides]);

  const [rawCart, setRawCart] = useState<
    Array<{
      cartItemId: string;
      productId: string;
      selectedSize: number;
      selectedLeather: string;
      orderMode: OrderMode;
      bespokeSpec?: BespokeSpec;
      quantity: number;
    }>
  >(() => {
    try {
      const saved = localStorage.getItem(BAG_STORAGE_KEY);
      if (!saved) return [];
      return JSON.parse(saved);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(rawCart));
    } catch {
      // Ignore storage quota issues
    }
  }, [rawCart]);

  const cart = useMemo<CartItem[]>(() => {
    return rawCart
      .map((entry): CartItem | null => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        return {
          cartItemId: entry.cartItemId,
          product,
          selectedSize: entry.selectedSize,
          selectedLeather: entry.selectedLeather,
          orderMode: entry.orderMode,
          ...(entry.bespokeSpec ? { bespokeSpec: entry.bespokeSpec } : {}),
          quantity: entry.quantity,
        };
      })
      .filter((x): x is CartItem => x !== null);
  }, [rawCart, products]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to sign in with Google.';
      setAuthError(msg);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const navigateTo = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProduct = (productId: string) => {
    navigateTo({ view: 'product', productId });
  };

  const addToCart: StoreContextValue['addToCart'] = ({
    product,
    selectedSize,
    selectedLeather,
    orderMode,
    bespokeSpec,
  }) => {
    setLastOrderReceipt(null);
    const specKey =
      orderMode === 'bespoke' && bespokeSpec
        ? `${bespokeSpec.footLengthCm}-${bespokeSpec.instepWidth}-${bespokeSpec.customNotes}`
        : 'standard';
    const cartItemId = `${product.id}__${selectedSize}__${selectedLeather}__${orderMode}__${specKey}`;

    setRawCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          selectedSize,
          selectedLeather,
          orderMode,
          ...(bespokeSpec ? { bespokeSpec } : {}),
          quantity: 1,
        },
      ];
    });
    setIsBagOpen(true);
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setRawCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setRawCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => setRawCart([]);

  const updateProductPricing = async (
    productId: string,
    pricing: ProductPricing,
    gender?: GenderCategory
  ) => {
    if (!auth.currentUser) {
      throw new Error('Sign in as the store owner before saving prices.');
    }

    const sanitized = sanitizePricing(pricing);

    const customMatch = customProducts.find((p) => p.id === productId);
    if (customMatch) {
      const path = `customProducts/${productId}`;
      const resolvedGender: GenderCategory = gender ?? customMatch.gender;
      try {
        await updateDoc(doc(db, 'customProducts', productId), {
          gender: resolvedGender,
          readyMadeRegularNGN: sanitized.readyMadeRegularNGN,
          readyMadeDiscountNGN: sanitized.readyMadeDiscountNGN,
          bespokeRegularNGN: sanitized.bespokeRegularNGN,
          bespokeDiscountNGN: sanitized.bespokeDiscountNGN,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      return;
    }

    const base = INITIAL_PRODUCTS.find((p) => p.id === productId);
    if (!base) {
      throw new Error('Unknown product ID.');
    }

    const resolvedGender: GenderCategory =
      gender ?? overrides[productId]?.gender ?? base.gender;

    const path = `catalogOverrides/${productId}`;
    try {
      await setDoc(doc(db, 'catalogOverrides', productId), {
        productId,
        gender: resolvedGender,
        readyMadeRegularNGN: sanitized.readyMadeRegularNGN,
        readyMadeDiscountNGN: sanitized.readyMadeDiscountNGN,
        bespokeRegularNGN: sanitized.bespokeRegularNGN,
        bespokeDiscountNGN: sanitized.bespokeDiscountNGN,
        updatedByUid: auth.currentUser.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const createCustomProduct = async (input: CustomProductInput): Promise<Product> => {
    if (!auth.currentUser) {
      throw new Error('Sign in as the store owner before adding a new product.');
    }

    const normalized = validateAndNormalizeCustomInput(input);
    const productId = generateCustomProductId(normalized.name);
    const path = `customProducts/${productId}`;

    try {
      await setDoc(doc(db, 'customProducts', productId), {
        productId,
        name: normalized.name,
        gender: normalized.gender,
        silhouette: normalized.silhouette,
        leatherFinish: normalized.leatherFinish,
        description: normalized.description,
        imageUrl: normalized.imageUrl,
        availableSizes: normalized.availableSizes,
        isNewArrival: normalized.isNewArrival,
        supportsBespoke: normalized.supportsBespoke,
        readyMadeRegularNGN: normalized.pricing.readyMadeRegularNGN,
        readyMadeDiscountNGN: normalized.pricing.readyMadeDiscountNGN,
        bespokeRegularNGN: normalized.pricing.bespokeRegularNGN,
        bespokeDiscountNGN: normalized.pricing.bespokeDiscountNGN,
        createdByUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    return (
      buildCustomProductRecord(productId, {
        ...normalized,
        readyMadeRegularNGN: normalized.pricing.readyMadeRegularNGN,
        readyMadeDiscountNGN: normalized.pricing.readyMadeDiscountNGN,
        bespokeRegularNGN: normalized.pricing.bespokeRegularNGN,
        bespokeDiscountNGN: normalized.pricing.bespokeDiscountNGN,
      }) ?? {
        id: productId,
        slug: productId,
        name: normalized.name,
        gender: normalized.gender,
        isCustom: true,
        silhouette: normalized.silhouette,
        pricing: normalized.pricing,
        isNewArrival: normalized.isNewArrival,
        supportsBespoke: normalized.supportsBespoke,
        leatherFinish: normalized.leatherFinish,
        leatherOptions: [normalized.leatherFinish],
        liningDetail: 'Handcrafted cushioned footbed',
        soleConstruction: 'Durable handcrafted outsole',
        availableSizes: normalized.availableSizes,
        imageUrl: normalized.imageUrl,
        description: normalized.description,
        craftNotes: [],
      }
    );
  };

  const updateCustomProduct = async (
    productId: string,
    input: CustomProductInput
  ): Promise<void> => {
    if (!auth.currentUser) {
      throw new Error('Sign in as the store owner before updating this product.');
    }

    const normalized = validateAndNormalizeCustomInput(input);
    const path = `customProducts/${productId}`;

    try {
      await updateDoc(doc(db, 'customProducts', productId), {
        name: normalized.name,
        gender: normalized.gender,
        silhouette: normalized.silhouette,
        leatherFinish: normalized.leatherFinish,
        description: normalized.description,
        imageUrl: normalized.imageUrl,
        availableSizes: normalized.availableSizes,
        isNewArrival: normalized.isNewArrival,
        supportsBespoke: normalized.supportsBespoke,
        readyMadeRegularNGN: normalized.pricing.readyMadeRegularNGN,
        readyMadeDiscountNGN: normalized.pricing.readyMadeDiscountNGN,
        bespokeRegularNGN: normalized.pricing.bespokeRegularNGN,
        bespokeDiscountNGN: normalized.pricing.bespokeDiscountNGN,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const deleteCustomProduct = async (productId: string): Promise<void> => {
    if (!auth.currentUser) {
      throw new Error('Sign in as the store owner before deleting a product.');
    }
    const path = `customProducts/${productId}`;
    try {
      await deleteDoc(doc(db, 'customProducts', productId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const resetAllPrices = async () => {
    if (!auth.currentUser) {
      throw new Error('Sign in as the store owner before resetting prices.');
    }

    const ids = Object.keys(overrides);
    if (ids.length === 0) return;

    try {
      const batch = writeBatch(db);
      for (const productId of ids) {
        batch.delete(doc(db, 'catalogOverrides', productId));
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'catalogOverrides');
    }
  };

  const exportCatalogOverrides = () => {
    return JSON.stringify(overrides, null, 2);
  };

  const importCatalogOverrides = async (rawJson: string): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      const parsed = JSON.parse(rawJson) as CatalogOverridesMap;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return false;
      }
      const batch = writeBatch(db);
      for (const [productId, entry] of Object.entries(parsed)) {
        const base = INITIAL_PRODUCTS.find((p) => p.id === productId);
        if (!base || !entry?.pricing) continue;
        const sanitized = sanitizePricing(entry.pricing);
        const resolvedGender: GenderCategory =
          entry.gender === 'men' || entry.gender === 'women'
            ? entry.gender
            : base.gender;

        batch.set(doc(db, 'catalogOverrides', productId), {
          productId,
          gender: resolvedGender,
          readyMadeRegularNGN: sanitized.readyMadeRegularNGN,
          readyMadeDiscountNGN: sanitized.readyMadeDiscountNGN,
          bespokeRegularNGN: sanitized.bespokeRegularNGN,
          bespokeDiscountNGN: sanitized.bespokeDiscountNGN,
          updatedByUid: auth.currentUser.uid,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      return true;
    } catch (error) {
      if (error instanceof SyntaxError) return false;
      handleFirestoreError(error, OperationType.WRITE, 'catalogOverrides');
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const hasUnpricedCartItems = cart.some(
    (item) => resolveModePricing(item.product.pricing, item.orderMode).activePrice === null
  );

  const cartSubtotal = useMemo(() => {
    if (cart.length === 0) return 0;
    let sum = 0;
    let anyPriced = false;
    for (const item of cart) {
      const resolved = resolveModePricing(item.product.pricing, item.orderMode);
      if (resolved.activePrice !== null) {
        sum += resolved.activePrice * item.quantity;
        anyPriced = true;
      }
    }
    return anyPriced ? sum : null;
  }, [cart]);

  const submitOrder: StoreContextValue['submitOrder'] = async (customer) => {
    const customerName = customer.customerName.trim().slice(0, 120);
    const phone = customer.phone.trim().slice(0, 40);
    const email = customer.email.trim().slice(0, 254);
    const locationNote = customer.locationNote.trim().slice(0, 150);
    const address = customer.address.trim().slice(0, 400);

    if (customerName.length < 2) {
      throw new Error('Please enter your full name (at least 2 characters).');
    }
    if (phone.length < 5) {
      throw new Error('Please enter a valid phone or WhatsApp number.');
    }
    if (locationNote.length < 2) {
      throw new Error('Please enter your city and state.');
    }
    if (address.length < 2) {
      throw new Error('Please enter your delivery street address and landmark.');
    }
    if (cart.length === 0) {
      throw new Error('Your shopping bag is empty.');
    }

    const orderReference = `BF-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900
    )}`.slice(0, 80);

    const boundedCart = cart.slice(0, 25);
    const firestoreItems: FirestoreOrderItem[] = boundedCart.map((item) => {
      const priceInfo = resolveModePricing(item.product.pricing, item.orderMode);
      const unitPriceNGN = priceInfo.activePrice;
      const lineTotalNGN =
        unitPriceNGN !== null ? Math.min(unitPriceNGN * item.quantity, 500000000) : null;

      const bespokeSummary =
        item.orderMode === 'bespoke'
          ? `${item.bespokeSpec?.instepWidth ?? 'Standard'} instep${
              item.bespokeSpec?.footLengthCm ? `, ${item.bespokeSpec.footLengthCm} cm` : ''
            }${item.bespokeSpec?.customNotes ? `, Note: ${item.bespokeSpec.customNotes}` : ''}`
          : '';

      return {
        productId: item.product.id.slice(0, 80),
        productName: item.product.name.slice(0, 120),
        selectedSize: item.selectedSize,
        selectedLeather: item.selectedLeather.slice(0, 120),
        orderMode: item.orderMode,
        bespokeSummary: bespokeSummary.slice(0, 300),
        quantity: Math.max(1, Math.min(item.quantity, 100)),
        unitPriceNGN,
        lineTotalNGN,
      };
    });

    const totalUnits = boundedCart.reduce((sum, item) => sum + Math.max(1, item.quantity), 0);
    const itemCount = Math.max(1, Math.min(Math.round(totalUnits), 100));
    const subtotalNGN =
      cartSubtotal !== null ? Math.max(0, Math.min(Math.round(cartSubtotal), 500000000)) : null;

    const path = `orders/${orderReference}`;
    try {
      await setDoc(doc(db, 'orders', orderReference), {
        orderId: orderReference,
        customerName,
        phone,
        email,
        locationNote,
        address,
        items: firestoreItems,
        itemCount,
        subtotalNGN,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    const receipt: OrderReceipt = {
      orderReference,
      customerName,
      phone,
      email,
      locationNote,
      address,
      items: [...cart],
      subtotalNGN: cartSubtotal,
      createdAt: new Date().toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };
    setLastOrderReceipt(receipt);
    setRawCart([]);
    return receipt;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!auth.currentUser) {
      throw new Error('Sign in as the store owner before updating order status.');
    }
    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!auth.currentUser) {
      throw new Error('Sign in as the store owner before deleting an order.');
    }
    const path = `orders/${orderId}`;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const clearReceipt = () => setLastOrderReceipt(null);

  const buildWhatsAppUrl = (overrideText?: string) => {
    if (overrideText) {
      return `${BRAND_CONTACT.whatsappBaseUrl}?text=${encodeURIComponent(overrideText)}`;
    }

    const lines = [
      `Hello ${BRAND_CONTACT.whatsappProfileName} (${BRAND_CONTACT.brandName}), I would like to place an order:`,
      '',
      ...cart.map((item, idx) => {
        const modeText =
          item.orderMode === 'bespoke'
            ? `Bespoke Custom Fit (${item.bespokeSpec?.instepWidth ?? 'Standard'} instep${
                item.bespokeSpec?.footLengthCm
                  ? `, ${item.bespokeSpec.footLengthCm} cm`
                  : ''
              }${
                item.bespokeSpec?.customNotes
                  ? `, Note: ${item.bespokeSpec.customNotes}`
                  : ''
              })`
            : 'Ready-Made';

        const priceInfo = resolveModePricing(item.product.pricing, item.orderMode);
        const priceLabel =
          priceInfo.activePrice !== null
            ? formatNGN(priceInfo.activePrice * item.quantity)
            : 'Price on inquiry';

        return `${idx + 1}. ${item.product.name} — EU ${item.selectedSize} | ${
          item.selectedLeather
        } | ${modeText} | Qty: ${item.quantity} | ${priceLabel}`;
      }),
      '',
      ...(cartSubtotal !== null
        ? [
            `Subtotal${hasUnpricedCartItems ? ' (for priced items)' : ''}: ${formatNGN(
              cartSubtotal
            )}`,
          ]
        : ['Price: Please confirm item prices']),
      'Please confirm availability and delivery arrangements.',
    ];

    return `${BRAND_CONTACT.whatsappBaseUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const newOrdersCount = orders.filter((o) => o.status === 'new').length;

  return (
    <StoreContext.Provider
      value={{
        products,
        customProductCount: customProducts.length,
        orders,
        newOrdersCount,
        activePage,
        cart,
        cartCount,
        cartSubtotal,
        hasUnpricedCartItems,
        isBagOpen,
        announcementVisible,
        lastOrderReceipt,
        user,
        authReady,
        isAdminUser,
        cloudSynced,
        authError,
        signInWithGoogle,
        signOutUser,
        setIsBagOpen,
        dismissAnnouncement: () => setAnnouncementVisible(false),
        navigateTo,
        openProduct,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        updateProductPricing,
        createCustomProduct,
        updateCustomProduct,
        deleteCustomProduct,
        resetAllPrices,
        exportCatalogOverrides,
        importCatalogOverrides,
        submitOrder,
        updateOrderStatus,
        deleteOrder,
        clearReceipt,
        buildWhatsAppUrl,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
