export type FulfillmentType = "pickup" | "delivery";

export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "ready_for_pickup"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

export type MenuItem = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  dietType: "veg" | "egg" | "chicken" | "mutton";
  spice: "Mild" | "Medium" | "Hot";
  available: boolean;
  imageTone: string;
  imageUrl?: string;
  variants?: Array<{
    id: string;
    name: string;
    priceDelta: number;
  }>;
  addOns?: Array<{
    id: string;
    name: string;
    price: number;
  }>;
};

export type SpecialTile = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  itemId?: string;
  imageUrl?: string;
};

export type SpecialsConfig = {
  heading: string;
  subtitle: string;
  tiles: SpecialTile[];
};

export type HeroAd = {
  id: string;
  eyebrow: string;
  title: string;
  cta: string;
  href: "/menu" | "/order";
  imageUrl: string;
};

export type CartLine = {
  itemId: string;
  variantId: string;
  addOnIds: string[];
  quantity: number;
};

export type CustomerDetails = {
  name: string;
  phone: string;
  address: string;
  pincode: string;
  instructions: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  customer: CustomerDetails;
  lines: CartLine[];
  subtotal: number;
  packagingFee: number;
  deliveryFee: number;
  grandTotal: number;
  paymentMethod: "pay_at_pickup" | "pay_on_delivery";
  requestedTime: "ASAP" | "Scheduled";
  createdAt: string;
  provider?: string;
  riderName?: string;
  riderPhone?: string;
  trackingUrl?: string;
};
