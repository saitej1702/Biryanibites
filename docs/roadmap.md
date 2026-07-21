# Biryani Bites Implementation Roadmap

## Phase 0 - Inputs Needed

Collect these before or during project setup:

- Logo and brand colors. Initial logo is available at `assets/brand/biryani-bites-logo.png`.
- Google business/search source: `https://www.google.com/search?kgmid=/g/11q4d0fjhg&hl=en-CA&q=Biryani+Bites&shem=epsd1,ltae,rimspwouoe&shndl=30&source=sh/x/loc/osrp/m5/1&kgs=30819c9bbfb60bf9&utm_source=epsd1,ltae,rimspwouoe,sh/x/loc/osrp/m5/1`
- Facebook: `https://www.facebook.com/Biriyanibites01/`
- Instagram: `https://www.instagram.com/biryanibitesatp/`
- Phone and WhatsApp: `+91 93913 82704`
- Email: `biriyanibites6@gmail.com`
- Restaurant address: Janmabhoomi Rd, Konda Reddy Colony, Lakshmi Nagar, Papampeta, Andhra Pradesh 515004, India.
- Base pincode: `515004`
- Delivery hours: Monday-Sunday, 12 p.m.-11 p.m.
- Opening hours.
- Phone and WhatsApp number.
- Menu spreadsheet with categories, items, variants, add-ons, and prices.
- Dish photos.
- Packaging fee rules.
- Serviceable pincodes or delivery radius.
- Tax/GST requirements.
- Cancellation and refund rules.
- Razorpay account status.
- Domain name.
- Delivery partner responses from Rapido, Porter, and Shadowfax.

## Phase 1 - Project Foundation

Deliverables:

- Next.js app with TypeScript.
- Tailwind CSS.
- Formatting and linting.
- Test framework.
- Environment variable validation.
- Supabase client setup.
- Initial database migration structure.
- Project `AGENTS.md` with coding and workflow rules.

Validation:

- Type check passes.
- Lint passes.
- Production build passes.
- Home page renders locally.

## Phase 2 - Restaurant Settings And Menu

Deliverables:

- Staff authentication.
- Restaurant settings screen.
- Opening hours.
- Ordering pause toggle.
- Service area setup.
- Menu categories CRUD.
- Menu items CRUD.
- Variants and add-ons.
- Sold-out toggle.
- Image upload support.

Validation:

- Staff can log in.
- Staff can create and edit menu data.
- Sold-out items are hidden or disabled in customer ordering.
- Public menu loads from database.

## Phase 3 - Customer Ordering MVP

Deliverables:

- Mobile-first public menu.
- Item detail options.
- Cart.
- Pickup/delivery selection.
- Customer details form.
- Address and pincode validation.
- Delivery fee and packaging fee calculation.
- Order confirmation page.
- Public order tracking page.

Validation:

- Customer can place pickup order.
- Customer can place delivery order for serviceable pincode.
- Unserviceable pincode blocks checkout.
- Cart totals are correct.
- Order confirmation has a tracking token.

## Phase 4 - Restaurant Order Dashboard

Deliverables:

- New order queue.
- Audible/visible new-order alert.
- Order detail page.
- Accept/reject controls.
- Prep-time update.
- Status controls.
- Kitchen display mode.
- Manual delivery assignment.
- Rider/provider fields.
- Basic daily order report.

Validation:

- Staff receives new orders in dashboard.
- Staff can move orders through the full status flow.
- Customer tracking page updates status.
- Manual rider details are stored and visible.

## Phase 5 - Notifications

Deliverables:

- Staff dashboard notifications.
- Customer confirmation message workflow.
- WhatsApp deep-link fallback for MVP.
- Optional email/SMS provider integration after account setup.

Validation:

- Customer receives usable order confirmation path.
- Staff can contact customer from order detail.
- Failure to send notification does not lose the order.

## Phase 6 - Razorpay Payments

Prerequisite:

- Razorpay account, keys, webhook secret, and settlement details are ready.

Deliverables:

- Server-side Razorpay order creation.
- Checkout integration.
- Payment signature verification.
- Webhook endpoint.
- Payment status display.
- Failed payment handling.
- Refund record structure.

Validation:

- Test payment succeeds.
- Invalid signature is rejected.
- Delayed webhook still updates payment status.
- Restaurant does not fulfill unpaid online-payment orders.

## Phase 7 - Delivery Automation

Prerequisite:

- Confirmed delivery API credentials and documentation from at least one provider.

Deliverables:

- Delivery provider interface.
- Provider-specific implementation.
- Delivery quote at checkout.
- Booking creation after prep timing decision.
- Webhook handling.
- Tracking link display.
- Cancellation handling.
- Fallback to manual provider.

Validation:

- Quote can be fetched in test mode.
- Delivery booking can be created in test mode.
- Provider status updates are stored.
- Dashboard can fall back to manual assignment.

## Phase 8 - Retention And Growth

Deliverables:

- Customer accounts.
- Order history.
- One-tap reorder.
- Coupons.
- Loyalty points.
- Scheduled orders.
- Customer feedback.
- Better reports.

## Phase 9 - Native Apps

Only start after the PWA proves repeat customer usage.

Deliverables:

- React Native/Expo app.
- Android release first.
- iPhone release if demand justifies it.
- Push notifications.

## First Build Recommendation

Start with phases 1 through 4 only. That produces a working direct-ordering system without waiting on payment or delivery-provider approvals. Add Razorpay and delivery automation only when the restaurant has real credentials, confirmed policies, and time to test failure cases.
