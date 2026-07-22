import type { MenuItem, OrderStatus, SpecialsConfig } from "./types";

export const restaurant = {
  name: "Biryani Bites",
  phone: "+91 93913 82704",
  whatsapp: "+91 93913 82704",
  email: "biriyanibites6@gmail.com",
  address:
    "Janmabhoomi Rd, Konda Reddy Colony, Lakshmi Nagar, Papampeta, Andhra Pradesh 515004, India",
  basePincode: "515004",
  deliveryHours: "Monday-Sunday, 12 p.m.-11 p.m.",
  instagram: "https://www.instagram.com/biryanibitesatp/",
  facebook: "https://www.facebook.com/Biriyanibites01/"
};

export const categories = ["All Menu", "Biryani", "Starters", "Curries", "Breads", "Drinks", "Combos"];

export const menuItems: MenuItem[] = [
  {
    id: "chicken-dum-biryani",
    category: "Biryani",
    name: "Chicken Dum Biryani",
    description: "Layered basmati rice, tender chicken, fried onions, mint, and house masala.",
    price: 180,
    dietType: "chicken",
    spice: "Medium",
    available: true,
    imageTone: "linear-gradient(135deg, #f4b45f, #bb421b)",
    imageUrl: "/food-hero-biryani.png",
    variants: [
      { id: "single", name: "Single", priceDelta: 0 },
      { id: "full", name: "Full", priceDelta: 110 },
      { id: "family", name: "Family Pack", priceDelta: 360 }
    ],
    addOns: [
      { id: "raita", name: "Extra raita", price: 20 },
      { id: "salna", name: "Extra salna", price: 25 }
    ]
  },
  {
    id: "mutton-biryani",
    category: "Biryani",
    name: "Mutton Biryani",
    description: "Slow-cooked mutton pieces with aromatic rice and rich Andhra-style spices.",
    price: 260,
    dietType: "mutton",
    spice: "Hot",
    available: true,
    imageTone: "linear-gradient(135deg, #d7782e, #5c2419)",
    imageUrl: "/food-hero-biryani.png",
    variants: [
      { id: "single", name: "Single", priceDelta: 0 },
      { id: "full", name: "Full", priceDelta: 150 },
      { id: "family", name: "Family Pack", priceDelta: 480 }
    ],
    addOns: [
      { id: "raita", name: "Extra raita", price: 20 },
      { id: "egg", name: "Boiled egg", price: 20 }
    ]
  },
  {
    id: "egg-biryani",
    category: "Biryani",
    name: "Egg Biryani",
    description: "Fragrant biryani rice served with boiled eggs and classic accompaniments.",
    price: 150,
    dietType: "egg",
    spice: "Medium",
    available: true,
    imageTone: "linear-gradient(135deg, #f9cd72, #d9662b)",
    imageUrl: "/food-hero-biryani.png"
  },
  {
    id: "veg-biryani",
    category: "Biryani",
    name: "Veg Biryani",
    description: "Seasonal vegetables cooked with basmati rice, herbs, and saffron notes.",
    price: 140,
    dietType: "veg",
    spice: "Mild",
    available: true,
    imageTone: "linear-gradient(135deg, #f4c96d, #487343)",
    imageUrl: "/food-hero-biryani.png"
  },
  {
    id: "chicken-65",
    category: "Starters",
    name: "Chicken 65",
    description: "Crisp, spicy chicken bites tossed with curry leaves and chilies.",
    price: 170,
    dietType: "chicken",
    spice: "Hot",
    available: true,
    imageTone: "linear-gradient(135deg, #e85d2a, #8f1e13)",
    imageUrl: "/food-sides-spread.png"
  },
  {
    id: "paneer-fry",
    category: "Starters",
    name: "Paneer Fry",
    description: "Golden paneer cubes finished with onion, capsicum, and masala.",
    price: 150,
    dietType: "veg",
    spice: "Medium",
    available: true,
    imageTone: "linear-gradient(135deg, #ffd98c, #9f6b2e)",
    imageUrl: "/food-sides-spread.png"
  },
  {
    id: "butter-chicken",
    category: "Curries",
    name: "Butter Chicken",
    description: "Creamy tomato gravy with soft chicken pieces and a buttery finish.",
    price: 220,
    dietType: "chicken",
    spice: "Mild",
    available: true,
    imageTone: "linear-gradient(135deg, #f7a752, #b53d25)",
    imageUrl: "/food-sides-spread.png"
  },
  {
    id: "tandoori-roti",
    category: "Breads",
    name: "Tandoori Roti",
    description: "Soft wheat roti cooked fresh, served hot with curries.",
    price: 25,
    dietType: "veg",
    spice: "Mild",
    available: true,
    imageTone: "linear-gradient(135deg, #f4c96d, #9f6b2e)",
    imageUrl: "/food-sides-spread.png"
  },
  {
    id: "poori",
    category: "Breads",
    name: "Poori",
    description: "Fluffy fried poori, best with curry or family meals.",
    price: 35,
    dietType: "veg",
    spice: "Mild",
    available: true,
    imageTone: "linear-gradient(135deg, #ffd98c, #c95522)",
    imageUrl: "/food-sides-spread.png"
  },
  {
    id: "chapathi",
    category: "Breads",
    name: "Chapathi",
    description: "Homestyle chapathi made with wheat flour.",
    price: 20,
    dietType: "veg",
    spice: "Mild",
    available: true,
    imageTone: "linear-gradient(135deg, #f6c46e, #8a4a1f)",
    imageUrl: "/food-sides-spread.png"
  },
  {
    id: "soft-drink",
    category: "Drinks",
    name: "Soft Drink",
    description: "Chilled bottled drink.",
    price: 40,
    dietType: "veg",
    spice: "Mild",
    available: true,
    imageTone: "linear-gradient(135deg, #dbeafe, #2f6f90)"
  },
  {
    id: "chicken-biryani-combo",
    category: "Combos",
    name: "Chicken Biryani Combo",
    description: "Chicken dum biryani with raita, salna, and a chilled drink.",
    price: 230,
    dietType: "chicken",
    spice: "Medium",
    available: true,
    imageTone: "linear-gradient(135deg, #f4b45f, #bb421b)",
    imageUrl: "/food-hero-biryani.png",
    addOns: [
      { id: "extra-raita", name: "Extra raita", price: 20 },
      { id: "extra-drink", name: "Extra drink", price: 40 }
    ]
  },
  {
    id: "family-biryani-combo",
    category: "Combos",
    name: "Family Biryani Combo",
    description: "Family biryani pack with starter, raita, salna, and two drinks.",
    price: 620,
    dietType: "chicken",
    spice: "Medium",
    available: true,
    imageTone: "linear-gradient(135deg, #d7782e, #5c2419)",
    imageUrl: "/food-sides-spread.png"
  }
];

export const statusLabels: Record<OrderStatus, string> = {
  pending: "New",
  accepted: "Accepted",
  preparing: "Preparing",
  ready_for_pickup: "Ready",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  rejected: "Rejected",
  cancelled: "Cancelled"
};

export const deliveryProviders = ["Manual Rapido", "Manual Porter", "Manual Shadowfax", "Own Rider"];

export const defaultSpecials: SpecialsConfig = {
  heading: "Today's Specials",
  subtitle: "Limited-time picks from Biryani Bites",
  tiles: [
    {
      id: "special-99-biryani",
      eyebrow: "Today only",
      title: "Biryani only Rs 99/-",
      description: "Lunch special for a limited time",
      itemId: "chicken-dum-biryani",
      imageUrl: "/food-hero-biryani.png"
    },
    {
      id: "special-mutton",
      eyebrow: "Chef special",
      title: "Mutton Biryani",
      description: "Rich Andhra-style spices",
      itemId: "mutton-biryani",
      imageUrl: "/food-hero-biryani.png"
    },
    {
      id: "special-starter",
      eyebrow: "Hot pick",
      title: "Chicken 65",
      description: "Crispy starter with curry leaves",
      itemId: "chicken-65",
      imageUrl: "/food-sides-spread.png"
    }
  ]
};

export const defaultHeroAds = [
  { id: "delivery-offer", eyebrow: "Delivery offer", title: "Free delivery on orders above Rs 399", cta: "Order now", href: "/menu" as const, imageUrl: "/food-hero-biryani.png" },
  { id: "pickup-deal", eyebrow: "Pickup deal", title: "Skip the wait, get 10% off pickup", cta: "Plan pickup", href: "/order" as const, imageUrl: "/food-sides-spread.png" }
];

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}
