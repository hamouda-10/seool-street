export type AppView = 'menu' | 'shop' | 'kitchen' | 'visit';

export type ProductCategory = 'all' | 'bibimbap' | 'dumplings' | 'chicken';

export interface ProductAddon {
  id: string;
  nameAr: string;
  priceEgp: number;
}

export interface Product {
  id: string;
  nameAr: string;
  shortTitleAr: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabelAr: string;
  priceEgp: number;
  portionAr: string;
  descriptionAr: string;
  ingredientsAr: string[];
  image: string;
  prepTimeAr: string;
  isSignature?: boolean;
  sauces?: string[];
  spiceLevels: string[];
  addons: ProductAddon[];
}

export interface DropBuildSectionData {
  id: number;
  productId: string;
  tabLabelAr: string;
  titleLines: [string, string];
  descriptionAr: string;
  sizeAr?: string;
  priceEgp: number;
  revealTime: number;
  startStillUrl: string;
  videoUrl: string;
  finishedPlateUrl: string;
  plateAltAr: string;
  hasStepper?: boolean;
  sauces?: string[];
  hasLeftScrim?: boolean;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  nameAr: string;
  image: string;
  unitPriceEgp: number;
  quantity: number;
  selectedSauce?: string;
  selectedSpice?: string;
  selectedAddons: ProductAddon[];
}

export type PaymentMethodId = 'card' | 'instapay' | 'wallet' | 'fawry' | 'cod';

export type WalletProviderId = 'vodafone' | 'orange' | 'etisalat' | 'we';

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  zone: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentLabelAr: string;
  paymentDetailAr: string;
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  deliveryEgp: number;
  totalEgp: number;
  estimatedMinutes: string;
}
