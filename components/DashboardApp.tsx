"use client";

import Image from "next/image";
import Link from "next/link";
import { Bike, CheckCircle2, Clock, CookingPot, ImagePlus, PackageCheck, Phone, Plus, RefreshCw, Save, Trash2, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { defaultHeroAds, defaultSpecials, deliveryProviders, formatCurrency, menuItems, restaurant, statusLabels } from "@/lib/data";
import { createOrder, loadAds, loadMenu, loadOrders, loadSpecials, saveAds, saveMenu, saveSpecials, updateOrder as persistOrder } from "@/lib/shared-data";
import type { HeroAd, MenuItem, Order, OrderStatus, SpecialsConfig, SpecialTile } from "@/lib/types";

const nextStatuses: OrderStatus[] = ["accepted", "preparing", "ready_for_pickup", "out_for_delivery", "delivered"];
type DashboardView = "overview" | "menu" | "specials";

function statusIcon(status: OrderStatus) {
  if (status === "pending") return <Clock size={18} />;
  if (status === "preparing") return <CookingPot size={18} />;
  if (status === "out_for_delivery") return <Truck size={18} />;
  if (status === "delivered") return <CheckCircle2 size={18} />;
  return <PackageCheck size={18} />;
}

function MenuManager({
  menu,
  saved,
  onAdd,
  onRemove,
  onChange,
  onSave
}: {
  menu: MenuItem[];
  saved: boolean;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onChange: (item: MenuItem) => void;
  onSave: () => void;
}) {
  function parseEntries(value: string) {
    return value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry, index) => {
        const [name, amount] = entry.split("|").map((part) => part.trim());
        return { id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "option"}-${index + 1}`, name, amount: Number(amount) || 0 };
      });
  }

  function parseVariants(value: string): NonNullable<MenuItem["variants"]> {
    return parseEntries(value).map((entry) => ({ id: entry.id, name: entry.name || "Size", priceDelta: entry.amount }));
  }

  function parseAddOns(value: string): NonNullable<MenuItem["addOns"]> {
    return parseEntries(value).map((entry) => ({ id: entry.id, name: entry.name || "Add-on", price: entry.amount }));
  }

  function update(item: MenuItem, patch: Partial<MenuItem>) {
    onChange({ ...item, ...patch });
  }

  function readImage(item: MenuItem, file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update(item, { imageUrl: String(reader.result) });
    reader.readAsDataURL(file);
  }

  return (
    <section className="menu-manager">
      <div className="detail-heading">
        <div>
          <p className="eyebrow">Customer app menu</p>
          <h2>Menu management</h2>
          <p>Add dishes, set pricing, switch availability, and upload a dish image.</p>
        </div>
        <div className="menu-manager-actions">
          <button type="button" className="icon-button" onClick={onAdd}><Plus size={17} /> Add item</button>
          <button type="button" className="icon-button strong" onClick={onSave}><Save size={17} /> {saved ? "Saved" : "Save menu"}</button>
        </div>
      </div>

      <div className="menu-admin-list">
        {menu.map((item) => (
          <article className="menu-admin-card" key={item.id}>
            <div className="menu-admin-image">
              {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span style={{ background: item.imageTone }} />}
              <label className="image-upload-control">
                <ImagePlus size={16} /> Image
                <input type="file" accept="image/*" onChange={(event) => readImage(item, event.target.files?.[0])} />
              </label>
            </div>
            <div className="menu-admin-fields">
              <label>Name<input value={item.name} onChange={(event) => update(item, { name: event.target.value })} /></label>
              <label>Category<input value={item.category} placeholder="Biryani, Starters, Breads..." onChange={(event) => update(item, { category: event.target.value })} /></label>
              <label>Price (Rs)<input type="number" min="0" value={item.price} onChange={(event) => update(item, { price: Number(event.target.value) || 0 })} /></label>
              <label>Food type<select value={item.dietType} onChange={(event) => update(item, { dietType: event.target.value as MenuItem["dietType"] })}><option value="veg">Veg</option><option value="egg">Egg</option><option value="chicken">Chicken</option><option value="mutton">Mutton</option></select></label>
              <label>Spice<select value={item.spice} onChange={(event) => update(item, { spice: event.target.value as MenuItem["spice"] })}><option>Mild</option><option>Medium</option><option>Hot</option></select></label>
              <label>Image URL<input value={item.imageUrl ?? ""} placeholder="Paste a public image URL" onChange={(event) => update(item, { imageUrl: event.target.value })} /></label>
              <label>Sizes (name|extra price)<input value={item.variants?.map((option) => `${option.name}|${option.priceDelta}`).join(", ") ?? ""} placeholder="Single|0, Full|110" onChange={(event) => update(item, { variants: parseVariants(event.target.value) })} /></label>
              <label>Add-ons (name|price)<input value={item.addOns?.map((option) => `${option.name}|${option.price}`).join(", ") ?? ""} placeholder="Extra raita|20" onChange={(event) => update(item, { addOns: parseAddOns(event.target.value) })} /></label>
              <label className="menu-description">Description<textarea value={item.description} onChange={(event) => update(item, { description: event.target.value })} /></label>
              <label className="availability-toggle"><input type="checkbox" checked={item.available} onChange={(event) => update(item, { available: event.target.checked })} /> Available to order</label>
            </div>
            <button type="button" className="menu-delete" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={17} /></button>
          </article>
        ))}
      </div>
    </section>
  );
}

function CarouselManager({ ads, saved, onAdd, onChange, onRemove, onSave }: { ads: HeroAd[]; saved: boolean; onAdd: () => void; onChange: (ad: HeroAd) => void; onRemove: (id: string) => void; onSave: () => void }) {
  function update(ad: HeroAd, patch: Partial<HeroAd>) { onChange({ ...ad, ...patch }); }
  function readImage(ad: HeroAd, file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update(ad, { imageUrl: String(reader.result) });
    reader.readAsDataURL(file);
  }

  return (
    <section className="carousel-manager">
      <div className="detail-heading">
        <div><p className="eyebrow">Customer home</p><h2>Ad carousel</h2><p>Slides rotate automatically on the customer home screen.</p></div>
        <div className="menu-manager-actions"><button type="button" className="icon-button" onClick={onAdd}><Plus size={17} /> Add slide</button><button type="button" className="icon-button strong" onClick={onSave}><Save size={17} /> {saved ? "Saved" : "Save carousel"}</button></div>
      </div>
      <div className="carousel-admin-list">
        {ads.map((ad, index) => (
          <article className="carousel-admin-card" key={ad.id}>
            <div className="carousel-admin-image"><img src={ad.imageUrl} alt="" /><label className="image-upload-control"><ImagePlus size={16} /> Image<input type="file" accept="image/*" onChange={(event) => readImage(ad, event.target.files?.[0])} /></label></div>
            <div className="carousel-admin-fields">
              <strong>Slide {index + 1}</strong>
              <label>Small label<input value={ad.eyebrow} onChange={(event) => update(ad, { eyebrow: event.target.value })} /></label>
              <label>Offer title<input value={ad.title} onChange={(event) => update(ad, { title: event.target.value })} /></label>
              <label>Button text<input value={ad.cta} onChange={(event) => update(ad, { cta: event.target.value })} /></label>
              <label>Button goes to<select value={ad.href} onChange={(event) => update(ad, { href: event.target.value as HeroAd["href"] })}><option value="/menu">Menu</option><option value="/order">Order</option></select></label>
              <label>Image URL<input value={ad.imageUrl} onChange={(event) => update(ad, { imageUrl: event.target.value })} /></label>
            </div>
            <button type="button" className="menu-delete" onClick={() => onRemove(ad.id)} disabled={ads.length < 2} aria-label="Remove slide"><Trash2 size={17} /></button>
          </article>
        ))}
      </div>
    </section>
  );
}

export function DashboardApp({ view = "overview" }: { view?: DashboardView }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [specials, setSpecials] = useState<SpecialsConfig>(defaultSpecials);
  const [specialsSaved, setSpecialsSaved] = useState(false);
  const [menu, setMenu] = useState<MenuItem[]>(menuItems);
  const [menuSaved, setMenuSaved] = useState(false);
  const [ads, setAds] = useState<HeroAd[]>(defaultHeroAds);
  const [adsSaved, setAdsSaved] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([loadOrders(), loadSpecials(), loadMenu(), loadAds()]).then(([loadedOrders, loadedSpecials, loadedMenu, loadedAds]) => {
      if (!active) return;
      setOrders(loadedOrders);
      setSelectedOrderId(loadedOrders[0]?.id ?? null);
      setSpecials(loadedSpecials);
      setMenu(loadedMenu);
      setAds(loadedAds);
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? orders[0];
  const activeOrders = orders.filter((order) => !["delivered", "cancelled", "rejected"].includes(order.status));
  const salesTotal = useMemo(() => orders.reduce((sum, order) => sum + order.grandTotal, 0), [orders]);

  function updateOrder(orderId: string, patch: Partial<Order>) {
    const next = orders.map((order) => (order.id === orderId ? { ...order, ...patch } : order));
    setOrders(next);
    const updatedOrder = next.find((order) => order.id === orderId);
    if (updatedOrder) void persistOrder(updatedOrder);
  }

  function seedDemoOrder() {
    const demo: Order = {
      id: crypto.randomUUID(),
      orderNumber: `BB-${Date.now().toString().slice(-6)}`,
      status: "pending",
      fulfillmentType: "delivery",
      customer: {
        name: "Demo Customer",
        phone: "+91 90000 00000",
        address: "Lakshmi Nagar, Papampeta",
        pincode: restaurant.basePincode,
        instructions: "Less spicy"
      },
      lines: [{ itemId: "chicken-dum-biryani", variantId: "single", addOnIds: ["raita"], quantity: 2 }],
      subtotal: 400,
      packagingFee: 20,
      deliveryFee: 35,
      grandTotal: 455,
      paymentMethod: "pay_on_delivery",
      requestedTime: "ASAP",
      createdAt: new Date().toISOString()
    };
    const next = [demo, ...orders];
    setOrders(next);
    setSelectedOrderId(demo.id);
    void createOrder(demo);
  }

  function updateSpecialTile(tileId: string, patch: Partial<SpecialTile>) {
    setSpecials((current) => ({
      ...current,
      tiles: current.tiles.map((tile) => {
        if (tile.id !== tileId) return tile;
        const selectedItem = patch.itemId ? menu.find((item) => item.id === patch.itemId) : undefined;
        return {
          ...tile,
          ...patch,
          imageUrl: selectedItem?.imageUrl ?? tile.imageUrl
        };
      })
    }));
    setSpecialsSaved(false);
  }

  function persistSpecials() {
    void saveSpecials(specials);
    setSpecialsSaved(true);
  }

  function refreshOrders() {
    void loadOrders().then((loaded) => {
      setOrders(loaded);
      setSelectedOrderId((current) => current ?? loaded[0]?.id ?? null);
    });
  }

  function updateMenuItem(item: MenuItem) {
    setMenu((current) => current.map((entry) => (entry.id === item.id ? item : entry)));
    setMenuSaved(false);
  }

  function addMenuItem() {
    const item: MenuItem = {
      id: `menu-${crypto.randomUUID().slice(0, 8)}`,
      category: "Biryani",
      name: "New menu item",
      description: "Add a short description",
      price: 0,
      dietType: "veg",
      spice: "Mild",
      available: true,
      imageTone: "linear-gradient(135deg, #f4b45f, #bb421b)"
    };
    setMenu((current) => [...current, item]);
    setMenuSaved(false);
  }

  function removeMenuItem(id: string) {
    setMenu((current) => current.filter((item) => item.id !== id));
    setMenuSaved(false);
  }

  function persistMenu() {
    void saveMenu(menu);
    setMenuSaved(true);
  }

  function updateAd(ad: HeroAd) {
    setAds((current) => current.map((entry) => (entry.id === ad.id ? ad : entry)));
    setAdsSaved(false);
  }

  function addAd() {
    setAds((current) => [...current, { id: `ad-${crypto.randomUUID().slice(0, 8)}`, eyebrow: "New offer", title: "Add your offer", cta: "Order now", href: "/menu", imageUrl: "/food-hero-biryani.png" }]);
    setAdsSaved(false);
  }

  function removeAd(id: string) {
    if (ads.length < 2) return;
    setAds((current) => current.filter((ad) => ad.id !== id));
    setAdsSaved(false);
  }

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <div className="brand-row">
          <Image src="/biryani-bites-logo.png" alt="Biryani Bites" width={64} height={64} className="brand-logo small" />
          <div>
            <p className="eyebrow">Restaurant dashboard</p>
            <h1>Biryani Bites</h1>
          </div>
        </div>
        <div className="dashboard-actions">
          <button type="button" className="icon-button" onClick={refreshOrders}>
            <RefreshCw size={17} /> Refresh
          </button>
          {view === "overview" && <button type="button" className="icon-button" onClick={seedDemoOrder}>Demo order</button>}
        </div>
      </header>

      <nav className="dashboard-nav" aria-label="Dashboard navigation">
        <Link href="/dashboard" className={view === "overview" ? "active" : ""}>Orders</Link>
        <Link href="/dashboard/menu" className={view === "menu" ? "active" : ""}>Menu</Link>
        <Link href="/dashboard/specials" className={view === "specials" ? "active" : ""}>Specials</Link>
      </nav>

      {view === "overview" && <section className="metric-grid">
        <div>
          <span>Active orders</span>
          <strong>{activeOrders.length}</strong>
        </div>
        <div>
          <span>Today sales</span>
          <strong>{formatCurrency(salesTotal)}</strong>
        </div>
        <div>
          <span>Hours</span>
          <strong>12-11 p.m.</strong>
        </div>
      </section>}

      {view === "menu" && <MenuManager menu={menu} saved={menuSaved} onAdd={addMenuItem} onRemove={removeMenuItem} onChange={updateMenuItem} onSave={persistMenu} />}

      {view === "specials" && <section className="specials-editor">
        <CarouselManager ads={ads} saved={adsSaved} onAdd={addAd} onChange={updateAd} onRemove={removeAd} onSave={() => { void saveAds(ads); setAdsSaved(true); }} />
        <div className="detail-heading">
          <div>
            <p className="eyebrow">Customer app content</p>
            <h2>Specials</h2>
          </div>
          <button type="button" className="icon-button strong" onClick={persistSpecials}>
            <Save size={17} /> {specialsSaved ? "Saved" : "Save specials"}
          </button>
        </div>

        <div className="specials-heading-form">
          <label>
            Heading
            <input
              value={specials.heading}
              onChange={(event) => {
                setSpecials({ ...specials, heading: event.target.value });
                setSpecialsSaved(false);
              }}
            />
          </label>
          <label>
            Subtitle
            <input
              value={specials.subtitle}
              onChange={(event) => {
                setSpecials({ ...specials, subtitle: event.target.value });
                setSpecialsSaved(false);
              }}
            />
          </label>
        </div>

        <div className="specials-editor-grid">
          {specials.tiles.slice(0, 3).map((tile, index) => (
            <div className="special-edit-card" key={tile.id}>
              <strong>Tile {index + 1}</strong>
              <label>
                Small label
                <input value={tile.eyebrow} onChange={(event) => updateSpecialTile(tile.id, { eyebrow: event.target.value })} />
              </label>
              <label>
                Title
                <input value={tile.title} onChange={(event) => updateSpecialTile(tile.id, { title: event.target.value })} />
              </label>
              <label>
                Description
                <input value={tile.description} onChange={(event) => updateSpecialTile(tile.id, { description: event.target.value })} />
              </label>
              <label>
                Linked item
                <select value={tile.itemId ?? ""} onChange={(event) => updateSpecialTile(tile.id, { itemId: event.target.value })}>
                  {menu.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </div>
      </section>}

      {view === "overview" && <section className="dashboard-grid">
        <div className="orders-list">
          <h2>Orders</h2>
          {orders.length === 0 ? (
            <div className="empty-state">
              <p>No orders yet.</p>
              <button type="button" className="primary-action" onClick={seedDemoOrder}>Create demo order</button>
            </div>
          ) : (
            orders.map((order) => (
              <button
                type="button"
                key={order.id}
                className={`order-row ${selectedOrder?.id === order.id ? "active" : ""}`}
                onClick={() => setSelectedOrderId(order.id)}
              >
                <span>{statusIcon(order.status)}</span>
                <span>
                  <strong>{order.orderNumber}</strong>
                  <small>{order.customer.name} · {formatCurrency(order.grandTotal)}</small>
                </span>
                <em>{statusLabels[order.status]}</em>
              </button>
            ))
          )}
        </div>

        <div className="order-detail">
          {selectedOrder ? (
            <>
              <div className="detail-heading">
                <div>
                  <p className="eyebrow">{selectedOrder.fulfillmentType}</p>
                  <h2>{selectedOrder.orderNumber}</h2>
                </div>
                <span className="status-pill">{statusLabels[selectedOrder.status]}</span>
              </div>

              <div className="customer-card">
                <strong>{selectedOrder.customer.name}</strong>
                <a href={`tel:${selectedOrder.customer.phone}`}><Phone size={16} /> {selectedOrder.customer.phone}</a>
                {selectedOrder.fulfillmentType === "delivery" && <p>{selectedOrder.customer.address}, {selectedOrder.customer.pincode}</p>}
                {selectedOrder.customer.instructions && <p>{selectedOrder.customer.instructions}</p>}
              </div>

              <div className="detail-section">
                <h3>Items</h3>
                {selectedOrder.lines.map((line, index) => {
                  const item = menu.find((entry) => entry.id === line.itemId);
                  return (
                    <div className="item-row" key={`${line.itemId}-${index}`}>
                      <span>{line.quantity}x {item?.name ?? line.itemId}</span>
                      <strong>{formatCurrency((item?.price ?? 0) * line.quantity)}</strong>
                    </div>
                  );
                })}
                <div className="item-row total">
                  <span>Total</span>
                  <strong>{formatCurrency(selectedOrder.grandTotal)}</strong>
                </div>
              </div>

              <div className="detail-section">
                <h3>Order status</h3>
                <div className="status-actions">
                  {nextStatuses.map((status) => (
                    <button
                      type="button"
                      key={status}
                      className={selectedOrder.status === status ? "selected" : ""}
                      onClick={() => updateOrder(selectedOrder.id, { status })}
                    >
                      {statusLabels[status]}
                    </button>
                  ))}
                  <button type="button" className="danger" onClick={() => updateOrder(selectedOrder.id, { status: "rejected" })}>
                    Reject
                  </button>
                </div>
              </div>

              {selectedOrder.fulfillmentType === "delivery" && (
                <div className="detail-section">
                  <h3><Bike size={18} /> Delivery assignment</h3>
                  <div className="delivery-form">
                    <label>
                      Provider
                      <select
                        value={selectedOrder.provider ?? deliveryProviders[0]}
                        onChange={(event) => updateOrder(selectedOrder.id, { provider: event.target.value })}
                      >
                        {deliveryProviders.map((provider) => (
                          <option key={provider}>{provider}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Rider name
                      <input value={selectedOrder.riderName ?? ""} onChange={(event) => updateOrder(selectedOrder.id, { riderName: event.target.value })} />
                    </label>
                    <label>
                      Rider phone
                      <input value={selectedOrder.riderPhone ?? ""} onChange={(event) => updateOrder(selectedOrder.id, { riderPhone: event.target.value })} />
                    </label>
                    <label>
                      Tracking link
                      <input value={selectedOrder.trackingUrl ?? ""} onChange={(event) => updateOrder(selectedOrder.id, { trackingUrl: event.target.value })} />
                    </label>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <p>Select an order to view details.</p>
            </div>
          )}
        </div>
      </section>}
    </main>
  );
}
