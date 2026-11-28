export type GenderCategory = 'men' | 'women';

export type SilhouetteType =
  | 'palm-slippers'
  | 'slides'
  | 'sandals'
  | 'loafers'
  | 'oxfords';

export type OrderMode = 'ready-made' | 'bespoke';

export type InstepWidth = 'Narrow' | 'Standard' | 'Wide';

export interface ProductPricing {
  readyMadeRegularNGN: number | null;
  readyMadeDiscountNGN: number | null;
  bespokeRegularNGN: number | null;
  bespokeDiscountNGN: number | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  gender: GenderCategory;
  categoryNeedsReview?: boolean;
  isCustom?: boolean;
  silhouette: SilhouetteType;
  pricing: ProductPricing;
  isNewArrival: boolean;
  supportsBespoke: boolean;
  leatherFinish: string;
  leatherOptions: string[];
  liningDetail: string;
  soleConstruction: string;
  availableSizes: number[];
  imageUrl: string;
  description: string;
  craftNotes: string[];
}

export interface CustomProductInput {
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
}

export interface ClientReview {
  id: string;
  sourceLabel: string;
  timestamp: string;
  messages: string[];
  screenshotUrl: string;
  screenshotAlt: string;
}

export interface BespokeSpec {
  footLengthCm: string;
  instepWidth: InstepWidth;
  customNotes: string;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  selectedSize: number;
  selectedLeather: string;
  orderMode: OrderMode;
  bespokeSpec?: BespokeSpec;
  quantity: number;
}

export type ActivePage =
  | { view: 'home' }
  | { view: 'collection'; filter: 'all' | 'men' | 'women' | 'new-arrivals' | 'special-offers' }
  | { view: 'product'; productId: string }
  | { view: 'contact' }
  | { view: 'manage-prices' };

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'in-production'
  | 'completed'
  | 'cancelled';

export interface FirestoreOrderItem {
  productId: string;
  productName: string;
  selectedSize: number;
  selectedLeather: string;
  orderMode: OrderMode;
  bespokeSummary: string;
  quantity: number;
  unitPriceNGN: number | null;
  lineTotalNGN: number | null;
}

export interface CustomerOrderRecord {
  orderId: string;
  customerName: string;
  phone: string;
  email: string;
  locationNote: string;
  address: string;
  items: FirestoreOrderItem[];
  itemCount: number;
  subtotalNGN: number | null;
  status: OrderStatus;
  createdAtLabel: string;
  createdAtMs: number;
}

export interface OrderReceipt {
  orderReference: string;
  customerName: string;
  phone: string;
  email: string;
  locationNote: string;
  address: string;
  items: CartItem[];
  subtotalNGN: number | null;
  createdAt: string;
}

