export type ProductCategory = 'daily' | 'decor' | 'art';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  priceRange: string;
  basePrice: number;
  currency: string;
  leadTime: string;
  heroImage: string;
  tags: string[];
  craftsmanship: string;
  customization: {
    baseMaterials: string[];
    palette: string[];
    accentPalette: string[];
    finishes: string[];
    patterns: string[];
    personalizationFields: string[];
    sizes: string[];
  };
  inspiration: string;
}

export interface MembershipTier {
  id: string;
  name: string;
  description: string;
  fee: string;
  perks: string[];
  madeToOrderWindow: string;
  concierge: string;
}

export interface BespokeBrief {
  id: string;
  productId: string;
  productName: string;
  petName: string;
  guardian: string;
  requestedDelivery: string;
  notes: string;
  selections: CustomSelections;
  paymentMethod: string;
  shippingMethod: string;
  createdAt: string;
  quantity: number;
  estimatedPrice: number;
  cartItemId?: string;
  orderId: string;
}

export interface CustomSelections {
  color: string;
  accent: string;
  finish: string;
  pattern: string;
  personalization: string;
  size: string;
  mood: string;
}

export interface OrderStage {
  label: string;
  description: string;
  eta: string;
}

export interface Order {
  id: string;
  reference: string;
  productName: string;
  previewUrl: string;
  status: 'design' | 'production' | 'quality' | 'shipping' | 'delivered';
  stages: OrderStage[];
  stageIndex: number;
  logistics: {
    partner: string;
    trackingCode: string;
    lastUpdate: string;
  };
}

export interface MoodboardInspiration {
  id: string;
  title: string;
  palette: string[];
  description: string;
}

export interface Testimonial {
  id: string;
  client: string;
  pet: string;
  quote: string;
  deliverable: string;
}

export type DesignPhase = '灵感版' | '材质原型' | '终稿锁定';

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  previewUrl: string;
  selections: CustomSelections;
  quantity: number;
  unitPrice: number;
  depositAmount: number;
}

export interface RenderShot {
  id: string;
  productId: string;
  productName: string;
  phase: DesignPhase;
  selections: CustomSelections;
  capturedAt: string;
  estimatedPrice: number;
  depositAmount: number;
  moodboardId: string;
}
