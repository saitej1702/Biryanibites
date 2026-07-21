"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Bell,
  Beef,
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  CupSoda,
  Gift,
  Home,
  Languages,
  LayoutGrid,
  MapPin,
  Megaphone,
  Minus,
  MoreHorizontal,
  Phone,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  Store,
  Truck,
  User,
  UserRoundCog,
  Utensils,
  Wallet,
  Wheat,
  X
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { categories, defaultSpecials, formatCurrency, menuItems, restaurant, statusLabels } from "@/lib/data";
import { createOrder, loadMenu, loadOrders, loadSpecials } from "@/lib/shared-data";
import type { CartLine, CustomerDetails, FulfillmentType, MenuItem, Order, SpecialsConfig } from "@/lib/types";

type CustomerView = "home" | "menu" | "order" | "account";

type OrderingAppProps = {
  view?: CustomerView;
};

const emptyCustomer: CustomerDetails = {
  name: "",
  phone: "",
  address: "",
  pincode: restaurant.basePincode,
  instructions: ""
};

const categoryIconMap = {
  "All Menu": LayoutGrid,
  Biryani: Utensils,
  Starters: Beef,
  Curries: Store,
  Breads: Wheat,
  Drinks: CupSoda,
  Combos: Gift
};

const categoryHeadingMap: Record<string, string> = {
  Biryani: "Biryanis",
  Starters: "Starters",
  Curries: "Curries",
  Breads: "Breads",
  Drinks: "Drinks",
  Combos: "Combos"
};

const heroAds = [
  {
    eyebrow: "Delivery offer",
    title: "Free delivery on orders above Rs 399",
    cta: "Order now",
    href: "/menu",
    imageUrl: "/food-hero-biryani.png"
  },
  {
    eyebrow: "Pickup deal",
    title: "Skip the wait, get 10% off pickup",
    cta: "Plan pickup",
    href: "/order",
    imageUrl: "/food-sides-spread.png"
  }
];

function isRestaurantOpenNow() {
  const parts = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: false,
    minute: "numeric",
    timeZone: "Asia/Kolkata"
  }).formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const minutesNow = hour * 60 + minute;

  return minutesNow >= 12 * 60 && minutesNow < 23 * 60;
}

function lineKey(line: CartLine) {
  return `${line.itemId}:${line.variantId}:${line.addOnIds.join(",")}`;
}

function getLineTotal(line: CartLine, items: MenuItem[]) {
  const item = items.find((entry) => entry.id === line.itemId);
  if (!item) return 0;
  const variant = item.variants?.find((entry) => entry.id === line.variantId);
  const addOns = line.addOnIds
    .map((id) => item.addOns?.find((entry) => entry.id === id)?.price ?? 0)
    .reduce((sum, price) => sum + price, 0);
  return (item.price + (variant?.priceDelta ?? 0) + addOns) * line.quantity;
}

async function getActiveOrder() {
  const orders = await loadOrders();
  return orders.find((order) => !["delivered", "cancelled", "rejected"].includes(order.status)) ?? null;
}

export function OrderingApp({ view = "home" }: OrderingAppProps) {
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [variantId, setVariantId] = useState("single");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("delivery");
  const [customer, setCustomer] = useState<CustomerDetails>(emptyCustomer);
  const [orderPlaced, setOrderPlaced] = useState<Order | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [specials, setSpecials] = useState<SpecialsConfig>(defaultSpecials);
  const [menu, setMenu] = useState<MenuItem[]>(menuItems);

  useEffect(() => {
    const storedCart = localStorage.getItem("biryani-bites-cart");
    const storedCustomer = localStorage.getItem("biryani-bites-customer");
    if (storedCart) setCart(JSON.parse(storedCart) as CartLine[]);
    if (storedCustomer) setCustomer(JSON.parse(storedCustomer) as CustomerDetails);
    void loadSpecials().then(setSpecials);
    void loadMenu().then(setMenu);
    void getActiveOrder().then(setActiveOrder);

    if (view === "menu") {
      const category = new URLSearchParams(window.location.search).get("category");
      if (category && categories.includes(category)) setActiveCategory(category);
    }
  }, []);

  useEffect(() => {
    if (view !== "home") return;
    const refreshOrder = () => void getActiveOrder().then(setActiveOrder);
    const timer = window.setInterval(refreshOrder, 4_000);
    return () => window.clearInterval(timer);
  }, [view]);

  useEffect(() => {
    localStorage.setItem("biryani-bites-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("biryani-bites-customer", JSON.stringify(customer));
  }, [customer]);

  const filteredItems =
    activeCategory === "All Menu" ? menu.filter((item) => item.available) : menu.filter((item) => item.category === activeCategory && item.available);
  const bestSellerItems = menu
    .filter((item) => item.available)
    .filter((item) => ["chicken-dum-biryani", "mutton-biryani", "chicken-65", "chicken-biryani-combo"].includes(item.id))
    .slice(0, 5);
  const subtotal = cart.reduce((sum, line) => sum + getLineTotal(line, menu), 0);
  const packagingFee = cart.length > 0 ? 20 : 0;
  const deliveryFee = fulfillmentType === "delivery" && cart.length > 0 ? 35 : 0;
  const grandTotal = subtotal + packagingFee + deliveryFee;
  const isServiceable = fulfillmentType === "pickup" || customer.pincode.trim() === restaurant.basePincode;
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const selectedVariant = useMemo(() => {
    if (!selectedItem) return undefined;
    return selectedItem.variants?.find((variant) => variant.id === variantId);
  }, [selectedItem, variantId]);

  function openItem(item: MenuItem) {
    setSelectedItem(item);
    setVariantId(item.variants?.[0]?.id ?? "standard");
    setSelectedAddOns([]);
  }

  function addSelectedItem(quantity = 1) {
    if (!selectedItem) return;
    const nextLine: CartLine = {
      itemId: selectedItem.id,
      variantId,
      addOnIds: selectedAddOns,
      quantity
    };
    setCart((current) => {
      const key = lineKey(nextLine);
      const existing = current.find((line) => lineKey(line) === key);
      if (!existing) return [...current, nextLine];
      return current.map((line) => (lineKey(line) === key ? { ...line, quantity: line.quantity + quantity } : line));
    });
    setSelectedItem(null);
  }

  function updateQuantity(key: string, delta: number) {
    setCart((current) =>
      current
        .map((line) => (lineKey(line) === key ? { ...line, quantity: line.quantity + delta } : line))
        .filter((line) => line.quantity > 0)
    );
  }

  async function placeOrder() {
    if (!cart.length || !isServiceable) return;

    const orderCustomer: CustomerDetails = {
      ...customer,
      name: customer.name.trim() || "Guest Customer",
      phone: customer.phone.trim() || restaurant.phone,
      address:
        fulfillmentType === "delivery"
          ? customer.address.trim() || "Papampeta, Andhra Pradesh 515004"
          : "Biryani Bites - Lakshmi Nagar",
      pincode: customer.pincode.trim() || restaurant.basePincode
    };

    const order: Order = {
      id: crypto.randomUUID(),
      orderNumber: `BB-${Date.now().toString().slice(-6)}`,
      status: "pending",
      fulfillmentType,
      customer: orderCustomer,
      lines: cart,
      subtotal,
      packagingFee,
      deliveryFee,
      grandTotal,
      paymentMethod: fulfillmentType === "pickup" ? "pay_at_pickup" : "pay_on_delivery",
      requestedTime: "ASAP",
      createdAt: new Date().toISOString()
    };
    await createOrder(order);
    setActiveOrder(order);
    setOrderPlaced(order);
    setCart([]);
  }

  if (orderPlaced) {
    const eta = orderPlaced.fulfillmentType === "pickup" ? "30 min" : "25-35 min";
    const liveStatus = orderPlaced.fulfillmentType === "pickup" ? "Kitchen preparing." : "Captain assigned.";

    return (
      <main className="phone-page confirmation-page">
        <section className="phone-shell order-status-shell">
          <div className="order-success-hero">
            <div className="success-rings" aria-hidden="true">
              <span />
              <span />
            </div>
            <div className="check-badge">
              <Check size={34} />
            </div>
            <Image src="/biryani-bites-mark.png" alt="" width={78} height={78} priority />
          </div>

          <div className="order-status-copy">
            <span>{orderPlaced.fulfillmentType === "pickup" ? "Pickup order confirmed" : "Delivery order confirmed"}</span>
            <h1>Order is live</h1>
            <p>Biryani Bites received your order and the kitchen status will update here.</p>
          </div>

          <div className="status-summary-card">
            <div>
              <strong>Biryani Bites</strong>
              <span>Order {orderPlaced.orderNumber}</span>
            </div>
            <em>{eta}</em>
          </div>

          <div className="route-status-card" aria-label="Animated order status">
            <div className="route-card-top">
              <div>
                <strong>Biryani Bites</strong>
                <span>
                  <em>{eta}</em> {liveStatus}
                </span>
              </div>
              <div className="route-mini-food">
                <Image src="/food-hero-biryani.png" alt="" fill sizes="56px" />
              </div>
            </div>

            <div className="route-progress" aria-hidden="true">
              <span className="route-line" />
              <span className="route-line route-line-active" />
              <span className="route-dash one" />
              <span className="route-dash two" />
              <span className="route-dash three" />
              <div className="route-node active">
                <ShoppingBag size={20} />
              </div>
              <div className="route-node current">
                {orderPlaced.fulfillmentType === "pickup" ? <Store size={22} /> : <Truck size={22} />}
              </div>
              <div className="route-node next">
                {orderPlaced.fulfillmentType === "pickup" ? <User size={22} /> : <MapPin size={22} />}
              </div>
              <span className="route-runner">
                {orderPlaced.fulfillmentType === "pickup" ? <Store size={15} /> : <Truck size={15} />}
              </span>
            </div>

            <div className="route-labels">
              <span>Placed</span>
              <span>{orderPlaced.fulfillmentType === "pickup" ? "Preparing" : "Assigned"}</span>
              <span>{orderPlaced.fulfillmentType === "pickup" ? "Pickup" : "Arriving"}</span>
            </div>
          </div>

          <div className="status-note-card">
            <Clock3 size={18} />
            <div>
              <strong>{orderPlaced.fulfillmentType === "pickup" ? "Pickup at Lakshmi Nagar" : "Delivery in Papampeta"}</strong>
              <span>{orderPlaced.fulfillmentType === "pickup" ? "Please show your order number at pickup." : "Keep your phone nearby for rider updates."}</span>
            </div>
          </div>

          <button type="button" className="primary-action brand-action" onClick={() => setOrderPlaced(null)}>
            Back to order <ChevronRight size={18} />
          </button>
          <Link href="/" className="ghost-action">
            Go to home
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="phone-page">
      <section className="phone-shell">
        {view === "home" && (
          <>
            <CustomerTopbar />
            <DeliveryTiming />
            <SearchBox />
            <HeroAds />
            {activeOrder && <ActiveOrderTile order={activeOrder} />}
            <CategoryRail view={view} activeCategory={activeCategory} onCategoryClick={setActiveCategory} />
            <OfferSections specials={specials} menu={menu} bestSellerItems={bestSellerItems} openItem={openItem} />
          </>
        )}

        {view === "menu" && (
          <>
            <SearchBox />
            <CategoryRail view={view} activeCategory={activeCategory} onCategoryClick={setActiveCategory} />
            <MenuSection activeCategory={activeCategory} items={filteredItems} allItems={menu} openItem={openItem} />
          </>
        )}

        {view === "order" && (
          <OrderSection
            cart={cart}
            cartCount={cartCount}
            fulfillmentType={fulfillmentType}
            customer={customer}
            subtotal={subtotal}
            packagingFee={packagingFee}
            deliveryFee={deliveryFee}
            grandTotal={grandTotal}
            isServiceable={isServiceable}
            setFulfillmentType={setFulfillmentType}
            setCustomer={setCustomer}
            updateQuantity={updateQuantity}
            placeOrder={placeOrder}
            menu={menu}
          />
        )}

        {view === "account" && <AccountSection customer={customer} setCustomer={setCustomer} />}

        <BottomNav active={view} cartCount={cartCount} />
      </section>

      {selectedItem && (
        <ItemModal
          item={selectedItem}
          variantId={variantId}
          selectedAddOns={selectedAddOns}
          selectedVariantPriceDelta={selectedVariant?.priceDelta ?? 0}
          setVariantId={setVariantId}
          setSelectedAddOns={setSelectedAddOns}
          addSelectedItem={addSelectedItem}
          close={() => setSelectedItem(null)}
        />
      )}
    </main>
  );
}

function CustomerTopbar() {
  const [isOpen, setIsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    setIsOpen(isRestaurantOpenNow());
    const timer = window.setInterval(() => setIsOpen(isRestaurantOpenNow()), 60_000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="mobile-topbar">
      <div className="customer-brand-location">
        <Image src="/biryani-bites-mark.png" alt="Biryani Bites" width={58} height={58} className="customer-logo" />
        <div className="location-copy">
          <MapPin size={18} />
          <div>
            <span>Delivering now</span>
            <strong>Papampeta, 515004</strong>
            {isOpen !== null && <em className={isOpen ? "open" : "closed"}>{isOpen ? "Open now" : "Closed"}</em>}
          </div>
        </div>
      </div>
      <button type="button" className="round-icon" aria-label="Notifications">
        <Bell size={19} />
      </button>
    </header>
  );
}

function SearchBox() {
  return (
    <label className="search-box">
      <Search size={18} />
      <input aria-label="Search food" placeholder="Search biryani, starters, drinks" />
    </label>
  );
}

function DeliveryTiming() {
  return (
    <div className="delivery-timing">
      <Clock3 size={15} />
      <span>Delivery: {restaurant.deliveryHours}</span>
    </div>
  );
}

function HeroAds() {
  const [activeAd, setActiveAd] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveAd((current) => (current + 1) % heroAds.length);
    }, 4_000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="deal-hero" aria-label="Delivery and pickup offers">
      <div className="deal-hero-track" style={{ transform: `translateX(-${activeAd * 100}%)` }}>
        {heroAds.map((ad) => (
          <article className="deal-hero-slide" key={ad.title}>
            <Image src={ad.imageUrl} alt="" fill priority sizes="(max-width: 680px) 92vw, 430px" />
            <div>
              <span>{ad.eyebrow}</span>
              <h1>{ad.title}</h1>
              <Link href={ad.href}>{ad.cta}</Link>
            </div>
          </article>
        ))}
      </div>
      <div className="deal-hero-dots" aria-hidden="true">
        {heroAds.map((ad, index) => (
          <button key={ad.title} type="button" className={index === activeAd ? "active" : ""} onClick={() => setActiveAd(index)} tabIndex={-1} />
        ))}
      </div>
    </section>
  );
}

function ActiveOrderTile({ order }: { order: Order }) {
  const eta = order.fulfillmentType === "pickup" ? "30 min" : "25-35 min";
  const progressIndexMap = {
    pending: 1,
    accepted: 2,
    preparing: 2,
    ready_for_pickup: 3,
    out_for_delivery: 3,
    delivered: 4,
    rejected: 1,
    cancelled: 1
  };
  const progress = progressIndexMap[order.status];
  const destinationLabel = order.fulfillmentType === "pickup" ? "Pickup" : "Arriving";

  return (
    <Link href="/order" className={`home-order-tile progress-${progress}`} aria-label={`Track order ${order.orderNumber}`}>
      <div className="home-order-head">
        <span>Live order</span>
        <em>{eta}</em>
      </div>
      <div className="home-order-copy">
        <strong>{statusLabels[order.status]}</strong>
        <small>Order {order.orderNumber}</small>
      </div>
      <div className="home-order-track" aria-hidden="true">
        <span />
        <span />
        <i>
          <ShoppingBag size={15} />
        </i>
        <i>
          {order.fulfillmentType === "pickup" ? <Store size={15} /> : <Truck size={15} />}
        </i>
        <i>
          {order.fulfillmentType === "pickup" ? <User size={15} /> : <MapPin size={15} />}
        </i>
      </div>
      <div className="home-order-labels">
        <span>Placed</span>
        <span>{order.status === "pending" ? "Accepted next" : "Preparing"}</span>
        <span>{destinationLabel}</span>
      </div>
    </Link>
  );
}

function CategoryRail({
  view,
  activeCategory,
  onCategoryClick
}: {
  view: CustomerView;
  activeCategory: string;
  onCategoryClick: (category: string) => void;
}) {
  const railRef = useRef<HTMLElement | null>(null);

  function scrollRail(direction: "left" | "right") {
    railRef.current?.scrollBy({
      left: direction === "left" ? -160 : 160,
      behavior: "smooth"
    });
  }

  return (
    <div className="category-scroll-wrap">
      <button type="button" className="category-scroll-arrow left" onClick={() => scrollRail("left")} aria-label="Scroll categories left">
        <ChevronLeft size={16} />
      </button>
      <nav ref={railRef} className="category-rail" aria-label="Menu categories">
        {categories.map((category) =>
          view === "menu" ? (
            <button
              key={category}
              type="button"
              className={category === activeCategory ? "active" : ""}
              onClick={() => onCategoryClick(category)}
            >
              <CategoryIcon category={category} />
              {category}
            </button>
          ) : (
          <Link key={category} href={category === "All Menu" ? "/menu" : `/menu?category=${encodeURIComponent(category)}`}>
            <CategoryIcon category={category} />
            {category}
          </Link>
          )
        )}
      </nav>
      <button type="button" className="category-scroll-arrow right" onClick={() => scrollRail("right")} aria-label="Scroll categories right">
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function CategoryIcon({ category }: { category: string }) {
  const Icon = categoryIconMap[category as keyof typeof categoryIconMap] ?? Utensils;
  return (
    <span>
      <Icon size={22} strokeWidth={2.2} />
    </span>
  );
}

function OfferSections({
  specials,
  menu,
  bestSellerItems,
  openItem
}: {
  specials: SpecialsConfig;
  menu: MenuItem[];
  bestSellerItems: MenuItem[];
  openItem: (item: MenuItem) => void;
}) {
  return (
    <>
      <section className="section-heading">
        <div>
          <h2>{specials.heading}</h2>
          <p>{specials.subtitle}</p>
        </div>
        <Link href="/menu">Full menu</Link>
      </section>

      <section className="specials-grid" aria-label={specials.heading}>
        {specials.tiles.slice(0, 3).map((special, index) => {
          const item = special.itemId ? menu.find((entry) => entry.id === special.itemId) : undefined;
          return (
            <button
              type="button"
              className={`special-card ${index === 0 ? "feature" : ""}`}
              key={special.id}
              onClick={() => (item ? openItem(item) : undefined)}
            >
              <Image src={special.imageUrl ?? item?.imageUrl ?? "/food-hero-biryani.png"} alt={special.title} fill sizes="220px" />
              <span>{special.eyebrow}</span>
              <strong>{special.title}</strong>
              <small>{special.description}</small>
            </button>
          );
        })}
      </section>

      <section className="best-sellers-section">
        <div>
          <h2>Best sellers</h2>
          <p>Most ordered picks from Biryani Bites</p>
        </div>
        <div className="best-seller-list">
          {bestSellerItems.map((item, index) => (
            <button type="button" className="best-seller-card" key={item.id} onClick={() => openItem(item)}>
              <div className="best-seller-image">
                <Image src={item.imageUrl ?? "/food-hero-biryani.png"} alt={item.name} width={96} height={96} />
                <span>{index + 1}</span>
              </div>
              <div className="best-seller-copy">
                <small>{item.spice} - {item.dietType}</small>
                <strong>{item.name}</strong>
                <em>{formatCurrency(item.price)}</em>
                <small>{item.spice} · {formatCurrency(item.price)}</small>
              </div>
              <span className="best-seller-add">+ Add</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function MenuSection({
  activeCategory,
  items,
  allItems,
  openItem
}: {
  activeCategory: string;
  items: MenuItem[];
  allItems: MenuItem[];
  openItem: (item: MenuItem) => void;
}) {
  const knownCategoryOrder = categories.filter((category) => category !== "All Menu");
  const itemCategories = Array.from(new Set(allItems.map((item) => item.category)));
  const categoryOrder = [
    ...knownCategoryOrder,
    ...itemCategories.filter((category) => !knownCategoryOrder.includes(category))
  ];
  const groupedItems = categoryOrder
    .map((category) => ({
      category,
      items: items.filter((item) => item.category === category)
    }))
    .filter((group) => group.items.length > 0);

  if (activeCategory === "All Menu") {
    return (
      <section className="menu-section">
        <div className="section-heading compact">
          <div>
            <h2>All Menu</h2>
            <p>Browse every available item by section</p>
          </div>
        </div>

        <div className="menu-group-list">
          {groupedItems.map((group) => (
            <section className="menu-category-group" key={group.category}>
              <div className="menu-category-heading">
                <h3>{categoryHeadingMap[group.category] ?? group.category}</h3>
                <span>{group.items.length}</span>
              </div>
              <FoodList items={group.items} openItem={openItem} />
            </section>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="menu-section">
      <div className="section-heading compact">
        <div>
          <h2>{activeCategory}</h2>
          <p>{activeCategory === "All Menu" ? "Browse every available item" : "Popular picks from Biryani Bites"}</p>
        </div>
      </div>

      <div className="food-list">
        {items.map((item) => (
          <article className="food-card" key={item.id}>
            <button type="button" className="food-image-button" onClick={() => openItem(item)} aria-label={`Open ${item.name}`}>
              {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill sizes="110px" /> : <span className="dish-art" style={{ background: item.imageTone }} />}
            </button>
            <button type="button" className="food-copy" onClick={() => openItem(item)}>
              <strong>{item.name}</strong>
              <span>{item.description}</span>
              <small>
                {item.spice} · {item.dietType}
              </small>
              <em>{formatCurrency(item.price)}</em>
            </button>
            <button type="button" className="add-pill" onClick={() => openItem(item)}>
              + Add
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function FoodList({ items, openItem }: { items: MenuItem[]; openItem: (item: MenuItem) => void }) {
  return (
    <div className="food-list">
      {items.map((item) => (
        <article className="food-card" key={item.id}>
          <button type="button" className="food-image-button" onClick={() => openItem(item)} aria-label={`Open ${item.name}`}>
            {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill sizes="110px" /> : <span className="dish-art" style={{ background: item.imageTone }} />}
          </button>
          <button type="button" className="food-copy" onClick={() => openItem(item)}>
            <strong>{item.name}</strong>
            <span>{item.description}</span>
            <small>
              {item.spice} - {item.dietType}
            </small>
            <em>{formatCurrency(item.price)}</em>
          </button>
          <button type="button" className="add-pill" onClick={() => openItem(item)}>
            + Add
          </button>
        </article>
      ))}
    </div>
  );
}

function OrderSection({
  cart,
  cartCount,
  fulfillmentType,
  customer,
  subtotal,
  packagingFee,
  deliveryFee,
  grandTotal,
  isServiceable,
  setFulfillmentType,
  setCustomer,
  updateQuantity,
  placeOrder,
  menu
}: {
  cart: CartLine[];
  cartCount: number;
  fulfillmentType: FulfillmentType;
  customer: CustomerDetails;
  subtotal: number;
  packagingFee: number;
  deliveryFee: number;
  grandTotal: number;
  isServiceable: boolean;
  setFulfillmentType: (value: FulfillmentType) => void;
  setCustomer: (value: CustomerDetails) => void;
  updateQuantity: (key: string, delta: number) => void;
  placeOrder: () => void;
  menu: MenuItem[];
}) {
  const [selectedPayment, setSelectedPayment] = useState("cod");
  const [pickupTime, setPickupTime] = useState("30");
  const paymentMethods = [
    { id: "cod", label: "Cash on Delivery", detail: "Pay directly to the driver", icon: Banknote },
    { id: "upi", label: "UPI / Wallet", detail: "Pay when payment gateway is connected", icon: Wallet },
    { id: "card", label: "Debit or Credit Card", detail: "Card payments can be enabled later", icon: CreditCard }
  ];

  return (
    <section className="order-screen page-panel" id="checkout">
      <div className="order-page-title">
        <Link href="/menu" aria-label="Back to menu">
          <ChevronLeft size={19} />
        </Link>
        <h1>My Order</h1>
        <span>{cartCount} {cartCount === 1 ? "item" : "items"}</span>
      </div>

      <div className="fulfillment-toggle">
        <button className={fulfillmentType === "delivery" ? "active" : ""} onClick={() => setFulfillmentType("delivery")} type="button">
          <Truck size={18} /> Delivery
        </button>
        <button className={fulfillmentType === "pickup" ? "active" : ""} onClick={() => setFulfillmentType("pickup")} type="button">
          <Store size={18} /> Pickup
        </button>
      </div>

      <div className="order-block delivery-detail-card">
        <h2>{fulfillmentType === "delivery" ? "Delivery Detail" : "Pickup Detail"}</h2>
        <label>
          Name
          <input value={customer.name} placeholder="Your name" onChange={(event) => setCustomer({ ...customer, name: event.target.value })} />
        </label>
        <div className="detail-input-row">
          <Phone size={16} />
          <input
            aria-label="Phone number"
            value={customer.phone}
            placeholder="Add phone number"
            onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
          />
        </div>
        {fulfillmentType === "pickup" ? (
          <>
            <div className="pickup-location">
              <Store size={16} />
              <strong>Biryani Bites - Lakshmi Nagar</strong>
            </div>
            <div className="pickup-time-pills" aria-label="Pickup time">
              {[
                { id: "30", label: "Pickup in 30 min" },
                { id: "60", label: "In 1 hr" },
                { id: "custom", label: "Custom time" }
              ].map((option) => (
                <button key={option.id} type="button" className={pickupTime === option.id ? "selected" : ""} onClick={() => setPickupTime(option.id)}>
                  {option.label}
                </button>
              ))}
            </div>
            {pickupTime === "custom" && (
              <label className="instruction-field">
                Custom pickup time
                <input placeholder="Example: 7:30 p.m." />
              </label>
            )}
          </>
        ) : (
          <>
            <div className="detail-input-row">
              <MapPin size={16} />
              <input
                aria-label="Delivery address"
                value={customer.address}
                placeholder="Add delivery address"
                onChange={(event) => setCustomer({ ...customer, address: event.target.value })}
              />
            </div>
            {fulfillmentType === "delivery" && (
              <label>
                Pincode
                <input value={customer.pincode} onChange={(event) => setCustomer({ ...customer, pincode: event.target.value })} />
              </label>
            )}
          </>
        )}
        <label className="instruction-field">
          Instructions
          <input value={customer.instructions} placeholder="Optional" onChange={(event) => setCustomer({ ...customer, instructions: event.target.value })} />
        </label>
        {!isServiceable && <p className="error">Delivery is currently available for pincode {restaurant.basePincode} only.</p>}
      </div>

      <div className="order-block">
        <h2>Order List</h2>
        <div className="cart-lines">
        {cart.length === 0 ? (
          <div className="empty-order">
            <p className="muted">Your cart is empty.</p>
            <Link href="/menu" className="primary-action brand-action">
              Browse menu
            </Link>
          </div>
        ) : (
          cart.map((line) => {
            const item = menu.find((entry) => entry.id === line.itemId);
            const key = lineKey(line);
            if (!item) return null;
            const variant = item.variants?.find((entry) => entry.id === line.variantId);
            return (
              <div className="cart-line" key={key}>
                <Image src={item.imageUrl ?? "/food-hero-biryani.png"} alt="" width={62} height={62} />
                <div className="cart-line-copy">
                  <strong>{item.name}</strong>
                  <small>{variant?.name ?? item.spice}</small>
                  <span>{formatCurrency(getLineTotal(line, menu))}</span>
                </div>
                <div className="stepper">
                  <button type="button" onClick={() => updateQuantity(key, -1)} aria-label="Decrease quantity">
                    <Minus size={16} />
                  </button>
                  <span>{line.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(key, 1)} aria-label="Increase quantity">
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
        </div>
      </div>

      <div className="order-block promo-block">
        <h2>Promo Code</h2>
        <div className="promo-row">
          <input aria-label="Promo code" value="BIRYANI10" readOnly />
          <button type="button">Apply</button>
        </div>
        <small>Voucher can be connected from dashboard later.</small>
      </div>

      <div className="order-block payment-block">
        <h2>Choose Payment Method</h2>
        <div className="payment-methods">
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            return (
              <button
                key={method.id}
                type="button"
                className={selectedPayment === method.id ? "selected" : ""}
                onClick={() => setSelectedPayment(method.id)}
              >
                <span>
                  <Icon size={20} />
                </span>
                <strong>{method.label}</strong>
                <small>{method.detail}</small>
                <em />
              </button>
            );
          })}
        </div>
      </div>

      <div className="order-block totals">
        <h2>Order Summary</h2>
        <span>
          Order Amount <strong>{formatCurrency(subtotal)}</strong>
        </span>
        <span>
          Packaging Fee <strong>{formatCurrency(packagingFee)}</strong>
        </span>
        <span>
          Delivery Fee <strong>{formatCurrency(deliveryFee)}</strong>
        </span>
        <span className="grand">
          Total <strong>{formatCurrency(grandTotal)}</strong>
        </span>
      </div>

      <button type="button" className="primary-action brand-action" onClick={placeOrder} disabled={!cart.length || !isServiceable}>
        Make payment
      </button>
    </section>
  );
}

function AccountSection({
  customer,
  setCustomer
}: {
  customer: CustomerDetails;
  setCustomer: (value: CustomerDetails) => void;
}) {
  type AccountPanelType = "profile" | "language" | "payment" | "notification" | "invite" | "promos" | "qr" | "more";
  const [activePanel, setActivePanel] = useState<AccountPanelType | null>(null);
  const displayName = customer.name.trim() || "Biryani Bites Guest";
  const displayContact = customer.phone.trim() || restaurant.email;
  const settingsRows = [
    { id: "profile" as const, icon: User, label: "My Profile", detail: "Name, phone, address" },
    { id: "language" as const, icon: Languages, label: "Language and Country", detail: "English, India" },
    { id: "payment" as const, icon: CreditCard, label: "Payment Option", detail: "Cash, UPI, cards later" },
    { id: "notification" as const, icon: Bell, label: "Notification", detail: "Order updates and offers" }
  ];
  const promoRows = [
    { id: "invite" as const, icon: UserRoundCog, label: "Invite Friend", detail: "Referral rewards later" },
    { id: "promos" as const, icon: Megaphone, label: "Promotion Codes", detail: "Coupons and offers" }
  ];

  return (
    <section className="account-panel page-panel">
      <div className="account-page-title">
        <h1>Profile</h1>
        <button type="button" aria-label="More account options" onClick={() => setActivePanel("more")}>
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="profile-summary-card">
        <div className="account-avatar">
          <User size={24} />
        </div>
        <div>
          <strong>{displayName}</strong>
          <span>{displayContact}</span>
        </div>
        <button type="button" className="qr-action" aria-label="Open loyalty QR" onClick={() => setActivePanel("qr")}>
          <QrCode size={22} />
        </button>
      </div>

      <div className="account-group">
        <h2>Settings</h2>
        <div className="account-menu-card">
          {settingsRows.map((row) => {
            const Icon = row.icon;
            return (
              <button key={row.label} type="button" onClick={() => setActivePanel(row.id)}>
                <span>
                  <Icon size={16} />
                </span>
                <strong>{row.label}</strong>
                <small>{row.detail}</small>
                <ChevronRight size={17} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="account-group">
        <h2>Saved Details</h2>
        <div className="account-details-card">
          <label>
            Name
            <input value={customer.name} placeholder="Your name" onChange={(event) => setCustomer({ ...customer, name: event.target.value })} />
          </label>
          <label>
            Phone
            <input value={customer.phone} placeholder="+91" onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} />
          </label>
          <label>
            Default address
            <textarea value={customer.address} placeholder="Delivery address" onChange={(event) => setCustomer({ ...customer, address: event.target.value })} />
          </label>
          <label>
            Pincode
            <input value={customer.pincode} onChange={(event) => setCustomer({ ...customer, pincode: event.target.value })} />
          </label>
        </div>
      </div>

      <div className="account-group">
        <h2>Promotions</h2>
        <div className="account-menu-card">
          {promoRows.map((row) => {
            const Icon = row.icon;
            return (
              <button key={row.label} type="button" onClick={() => setActivePanel(row.id)}>
                <span>
                  <Icon size={16} />
                </span>
                <strong>{row.label}</strong>
                <small>{row.detail}</small>
                <ChevronRight size={17} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="account-support-card">
        <strong>Biryani Bites support</strong>
        <a href={`tel:${restaurant.phone.replaceAll(" ", "")}`}>{restaurant.phone}</a>
        <a href={`mailto:${restaurant.email}`}>{restaurant.email}</a>
      </div>

      {activePanel && (
        <AccountActionSheet
          panel={activePanel}
          customer={customer}
          displayName={displayName}
          displayContact={displayContact}
          close={() => setActivePanel(null)}
        />
      )}
    </section>
  );
}

function AccountActionSheet({
  panel,
  customer,
  displayName,
  displayContact,
  close
}: {
  panel: "profile" | "language" | "payment" | "notification" | "invite" | "promos" | "qr" | "more";
  customer: CustomerDetails;
  displayName: string;
  displayContact: string;
  close: () => void;
}) {
  const titles = {
    profile: "My Profile",
    language: "Language and Country",
    payment: "Payment Option",
    notification: "Notification",
    invite: "Invite Friend",
    promos: "Promotion Codes",
    qr: "Biryani Bites QR",
    more: "Account Options"
  };

  return (
    <div className="account-sheet-backdrop" role="dialog" aria-modal="true" aria-label={titles[panel]}>
      <div className="account-sheet">
        <div className="account-sheet-title">
          <h2>{titles[panel]}</h2>
          <button type="button" onClick={close} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {panel === "profile" && (
          <div className="sheet-list">
            <span>
              <strong>Name</strong>
              <em>{displayName}</em>
            </span>
            <span>
              <strong>Phone</strong>
              <em>{customer.phone || "Add phone number"}</em>
            </span>
            <span>
              <strong>Default address</strong>
              <em>{customer.address || "No saved address yet"}</em>
            </span>
          </div>
        )}

        {panel === "language" && (
          <div className="sheet-choice-grid">
            <button type="button" className="selected">English</button>
            <button type="button">Telugu</button>
            <button type="button">Hindi</button>
            <button type="button" className="selected">India</button>
          </div>
        )}

        {panel === "payment" && (
          <div className="sheet-payment-preview">
            <span>
              <Banknote size={18} />
              <strong>Cash on Delivery</strong>
              <em>Default</em>
            </span>
            <span>
              <Wallet size={18} />
              <strong>UPI / Wallet</strong>
              <em>Coming soon</em>
            </span>
            <span>
              <CreditCard size={18} />
              <strong>Cards</strong>
              <em>Coming soon</em>
            </span>
          </div>
        )}

        {panel === "notification" && (
          <div className="sheet-list">
            {["Order status updates", "Delivery partner calls", "Daily specials", "Promotion alerts"].map((item, index) => (
              <span key={item}>
                <strong>{item}</strong>
                <em>{index < 2 ? "On" : "Off"}</em>
              </span>
            ))}
          </div>
        )}

        {panel === "invite" && (
          <div className="invite-card">
            <strong>Give Rs 50, get Rs 50</strong>
            <span>Share code BBITES50 with a friend. Rewards will be added after the first completed order.</span>
            <code>BBITES50</code>
          </div>
        )}

        {panel === "promos" && (
          <div className="sheet-promo-grid">
            <span>
              <strong>BIRYANI10</strong>
              <em>10% off above Rs 399</em>
            </span>
            <span>
              <strong>PICKUP20</strong>
              <em>Pickup deal for this week</em>
            </span>
          </div>
        )}

        {panel === "qr" && (
          <div className="loyalty-qr-card">
            <div>
              <QrCode size={88} />
            </div>
            <strong>{displayName}</strong>
            <span>{displayContact}</span>
            <em>Customer ID: BB-515004</em>
          </div>
        )}

        {panel === "more" && (
          <div className="sheet-list">
            <span>
              <strong>Saved addresses</strong>
              <em>1 location</em>
            </span>
            <span>
              <strong>Past orders</strong>
              <em>Dummy history</em>
            </span>
            <span>
              <strong>Sign out</strong>
              <em>Prototype only</em>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function BottomNav({ active, cartCount }: { active: CustomerView; cartCount: number }) {
  return (
    <nav className={`bottom-nav active-${active}`} aria-label="Customer navigation">
      <Link href="/" className={active === "home" ? "active" : ""}>
        <Home size={18} />
        {active === "home" ? "Home" : ""}
      </Link>
      <Link href="/menu" className={active === "menu" ? "active" : ""} aria-label="Menu and search">
        <Search size={19} />
        {active === "menu" ? "Menu" : ""}
      </Link>
      <Link href="/order" className={active === "order" ? "active" : ""} aria-label="Order">
        <span className="nav-icon-wrap">
          <ShoppingBag size={19} />
          {cartCount > 0 && <em>{cartCount > 9 ? "9+" : cartCount}</em>}
        </span>
        {active === "order" ? "Order" : ""}
      </Link>
      <Link href="/account" className={active === "account" ? "active" : ""} aria-label="Account">
        <User size={19} />
        {active === "account" ? "Account" : ""}
      </Link>
    </nav>
  );
}

function ItemModal({
  item,
  variantId,
  selectedAddOns,
  selectedVariantPriceDelta,
  setVariantId,
  setSelectedAddOns,
  addSelectedItem,
  close
}: {
  item: MenuItem;
  variantId: string;
  selectedAddOns: string[];
  selectedVariantPriceDelta: number;
  setVariantId: (value: string) => void;
  setSelectedAddOns: (value: string[] | ((current: string[]) => string[])) => void;
  addSelectedItem: (quantity?: number) => void;
  close: () => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const addOnsTotal = selectedAddOns
    .map((id) => item.addOns?.find((entry) => entry.id === id)?.price ?? 0)
    .reduce((sum, price) => sum + price, 0);
  const unitPrice = item.price + selectedVariantPriceDelta + addOnsTotal;

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal item-modal" role="dialog" aria-modal="true" aria-label={item.name}>
        <button type="button" className="close-button" onClick={close} aria-label="Close item">
          <X size={18} />
        </button>
        <div className="modal-food-image">
          {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill sizes="440px" /> : <span className="dish-art large" style={{ background: item.imageTone }} />}
        </div>
        <h2>{item.name}</h2>
        <p>{item.description}</p>
        <div className="modal-meta">
          <span>
            <Clock3 size={15} /> 25-35 min
          </span>
          <span>{item.spice}</span>
          <span>{item.dietType}</span>
        </div>
        {item.variants && (
          <div className="option-group">
            <strong>Size</strong>
            {item.variants.map((variant) => (
              <button key={variant.id} className={variantId === variant.id ? "selected" : ""} type="button" onClick={() => setVariantId(variant.id)}>
                {variant.name} {variant.priceDelta > 0 ? `+ ${formatCurrency(variant.priceDelta)}` : ""}
              </button>
            ))}
          </div>
        )}
        {item.addOns && (
          <div className="option-group">
            <strong>Add-ons</strong>
            {item.addOns.map((addOn) => (
              <button
                key={addOn.id}
                className={selectedAddOns.includes(addOn.id) ? "selected" : ""}
                type="button"
                onClick={() =>
                  setSelectedAddOns((current) =>
                    current.includes(addOn.id) ? current.filter((id) => id !== addOn.id) : [...current, addOn.id]
                  )
                }
              >
                {addOn.name} + {formatCurrency(addOn.price)}
              </button>
            ))}
          </div>
        )}
        <div className="modal-cart-actions">
          <div className="quantity-stepper" aria-label="Quantity">
            <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Decrease quantity">
              <Minus size={16} />
            </button>
            <strong>{quantity}</strong>
            <button type="button" onClick={() => setQuantity((current) => current + 1)} aria-label="Increase quantity">
              <Plus size={16} />
            </button>
          </div>
          <button type="button" className="primary-action brand-action" onClick={() => addSelectedItem(quantity)}>
            Add {formatCurrency(unitPrice * quantity)}
          </button>
        </div>
      </section>
    </div>
  );
}
