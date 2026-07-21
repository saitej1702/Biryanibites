# Biryani Bites Ordering Platform PRD

## Purpose

Biryani Bites needs a direct online ordering platform that customers can open from Instagram, WhatsApp, and Google Business Profile. The first release should help the restaurant accept pickup and delivery orders without waiting for delivery-provider API approval.

## Product Strategy

Build a mobile-first ordering website/PWA before building native Android or iPhone apps. The PWA should be fast to open, easy to share, and installable on customer home screens. A native app should be considered only after repeat order volume justifies app-store maintenance.

## Brand Inputs

- Primary logo: `assets/brand/biryani-bites-logo.png`
- Google business/search source: `https://www.google.com/search?kgmid=/g/11q4d0fjhg&hl=en-CA&q=Biryani+Bites&shem=epsd1,ltae,rimspwouoe&shndl=30&source=sh/x/loc/osrp/m5/1&kgs=30819c9bbfb60bf9&utm_source=epsd1,ltae,rimspwouoe,sh/x/loc/osrp/m5/1`
- Original shared Google shortlink: `https://share.google/wReoH80bv2kTh6b21`
- Facebook: `https://www.facebook.com/Biriyanibites01/`
- Instagram: `https://www.instagram.com/biryanibitesatp/`
- Phone: `+91 93913 82704`
- WhatsApp: `+91 93913 82704`
- Email: `biriyanibites6@gmail.com`
- Address: Janmabhoomi Rd, Konda Reddy Colony, Lakshmi Nagar, Papampeta, Andhra Pradesh 515004, India.
- Base pincode: `515004`
- Delivery hours: Monday-Sunday, 12 p.m.-11 p.m.
- Logo style: black background, warm gold lettering, clay-orange serving outline, smoke-gray steam mark.
- Suggested starting palette:
  - Charcoal: `#050505`
  - Warm gold: `#F6C46E`
  - Clay orange: `#C95522`
  - Smoke gray: `#8F8E8A`
  - Soft cream: `#FFF4DF`
- UI direction: warm, appetizing, and practical. Use the logo colors as accents, but keep ordering screens highly readable with light backgrounds, strong contrast, and compact mobile layouts.

## Target Users

- Customers ordering biryani, sides, drinks, and desserts for pickup or delivery.
- Restaurant staff accepting orders, updating kitchen status, and assigning delivery.
- Restaurant owner/admin managing menu, prices, availability, hours, and reports.

## MVP Goals

- Let customers browse the menu and place an order from a phone.
- Let staff manage orders from a tablet, phone, or laptop.
- Support both pickup and delivery.
- Support manual delivery assignment while external APIs are pending.
- Prepare the data model for future delivery-provider automation.
- Avoid compulsory customer login during checkout.

## MVP Non-Goals

- Native Android or iPhone app.
- Automated Rapido booking before API access is confirmed.
- Loyalty points, referrals, subscriptions, and advanced analytics.
- Live rider tracking unless provided by a confirmed delivery partner.
- Cash-on-delivery remittance workflows until a delivery partner confirms support.

## Customer Requirements

- View menu categories and items with prices, descriptions, photos, and veg/non-veg markers.
- Choose item quantity, portion size, spice level, and add-ons where applicable.
- Add items to cart and review subtotal, packaging charge, delivery charge, coupon discount, and final total.
- Choose pickup or delivery.
- Enter name, phone number, address, pincode, and delivery instructions.
- See whether delivery is available for the address or pincode.
- Choose ASAP or a scheduled time slot.
- Place an order without creating an account.
- Receive an order confirmation.
- View order status after placing an order.

## Restaurant Requirements

- Secure admin login.
- View new orders with audible/visible alerts.
- Accept or reject an order.
- Set or update estimated preparation time.
- Update order status through the operational flow.
- Mark items as available or sold out.
- Add, edit, hide, and reorder menu categories and items.
- Change prices, add-ons, and portion options.
- Configure opening hours and temporary ordering pause.
- Configure serviceable pincodes or delivery radius.
- Configure packaging charges and delivery fee rules.
- Assign delivery manually to Rapido, Porter, Shadowfax, own rider, or customer pickup.
- Record rider name, rider phone, provider reference, and tracking link when available.
- View basic daily sales and order totals.

## Order Status Flow

Primary flow:

1. `pending`
2. `accepted`
3. `preparing`
4. `ready_for_pickup`
5. `out_for_delivery`
6. `delivered`

Alternate terminal states:

- `rejected`
- `cancelled`
- `refunded`

Pickup orders can move from `ready_for_pickup` to `delivered` when collected.

## Payment Scope

MVP should support pay-at-pickup or pay-on-delivery so ordering can launch before payment gateway setup is complete.

Razorpay should be added when the restaurant has completed required business, bank, and KYC setup. Razorpay fulfillment must be server-verified:

1. Create internal order.
2. Create Razorpay order on the server.
3. Customer completes payment.
4. Verify checkout signature on the server.
5. Confirm captured payment through webhook or API verification.
6. Allow restaurant fulfillment only after payment is confirmed, unless the order is explicitly marked as offline payment.

## Delivery Scope

MVP delivery is manual:

- Staff can choose provider.
- Staff can add rider details and tracking link.
- Customer sees status updates.

Automated delivery is Version 2:

- Get delivery quote.
- Create delivery booking.
- Receive rider assignment.
- Receive status webhooks.
- Send customer tracking link.
- Cancel delivery.
- Store delivery fee and provider reference.

## Delivery Provider Assumptions

Rapido delivery automation must not be assumed until Rapido confirms city coverage, commercial onboarding, API credentials, sandbox access, delivery quote support, booking support, webhooks, cancellations, tracking, and COD handling.

The platform should support alternative providers through the same internal delivery interface, including Porter, Shadowfax, manual provider booking, and own rider assignment.

## Operational Rules To Confirm

- Exact service area around Janmabhoomi Rd, Konda Reddy Colony, Lakshmi Nagar, Papampeta, Andhra Pradesh 515004.
- Business profile details from the Google result, including address, hours, phone, photos, and map coordinates.
- Current public menu, dish photos, contact details, and business hours from Facebook and Instagram.
- Whether `+91 93913 82704` should receive order alerts, customer calls, WhatsApp order confirmations, or all three.
- Whether pickup hours match delivery hours.
- Holiday closure process.
- Prep-time expectations for normal and rush periods.
- Packaging charge by order type or item type.
- Tax/GST handling.
- Minimum order value for delivery.
- Delivery fee rules by pincode or distance.
- Cancellation window.
- Refund rules.
- Sold-out item process after checkout.
- Contact number for customer support.

## Success Metrics

- Customers can complete a mobile order in under two minutes after selecting items.
- Staff can accept or reject a new order in under 30 seconds.
- Menu changes can be made without developer help.
- Restaurant can launch direct ordering before delivery API approval.
- Delivery automation can be added without changing the customer checkout model.
