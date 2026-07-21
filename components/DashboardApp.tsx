"use client";

import Image from "next/image";
import { Bike, CheckCircle2, Clock, CookingPot, PackageCheck, Phone, RefreshCw, Save, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { defaultSpecials, deliveryProviders, formatCurrency, menuItems, restaurant, statusLabels } from "@/lib/data";
import { createOrder, loadOrders, loadSpecials, saveSpecials, updateOrder as persistOrder } from "@/lib/shared-data";
import type { Order, OrderStatus, SpecialsConfig, SpecialTile } from "@/lib/types";

const nextStatuses: OrderStatus[] = ["accepted", "preparing", "ready_for_pickup", "out_for_delivery", "delivered"];

function statusIcon(status: OrderStatus) {
  if (status === "pending") return <Clock size={18} />;
  if (status === "preparing") return <CookingPot size={18} />;
  if (status === "out_for_delivery") return <Truck size={18} />;
  if (status === "delivered") return <CheckCircle2 size={18} />;
  return <PackageCheck size={18} />;
}

export function DashboardApp() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [specials, setSpecials] = useState<SpecialsConfig>(defaultSpecials);
  const [specialsSaved, setSpecialsSaved] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([loadOrders(), loadSpecials()]).then(([loadedOrders, loadedSpecials]) => {
      if (!active) return;
      setOrders(loadedOrders);
      setSelectedOrderId(loadedOrders[0]?.id ?? null);
      setSpecials(loadedSpecials);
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
        const selectedItem = patch.itemId ? menuItems.find((item) => item.id === patch.itemId) : undefined;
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
          <button type="button" className="icon-button" onClick={seedDemoOrder}>Demo order</button>
        </div>
      </header>

      <section className="metric-grid">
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
      </section>

      <section className="specials-editor">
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
                  {menuItems.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-grid">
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
                  const item = menuItems.find((entry) => entry.id === line.itemId);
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
      </section>
    </main>
  );
}
