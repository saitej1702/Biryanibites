# Biryani Bites Technical Architecture

## Recommended Stack

- Frontend and dashboard: Next.js, TypeScript, Tailwind CSS.
- Database and backend services: Supabase PostgreSQL.
- Authentication: Supabase Auth for restaurant staff/admin users.
- File storage: Supabase Storage for menu photos.
- Realtime updates: Supabase Realtime for restaurant order dashboard updates.
- Payments: Razorpay after business onboarding is complete.
- Maps/address: start with address and pincode validation; add Google Maps distance/pin selection after MVP.
- Hosting: Vercel for the Next.js app.
- Future mobile app: React Native with Expo if repeat usage justifies it.

## Application Areas

### Customer Ordering

- Public menu pages.
- Cart.
- Checkout.
- Order confirmation.
- Public order tracking by order token.

### Restaurant Dashboard

- Staff login.
- New orders queue.
- Kitchen/order detail view.
- Status update controls.
- Manual delivery assignment.
- Menu management.
- Settings.
- Basic reports.

### Admin Settings

- Restaurant profile.
- Opening hours.
- Ordering pause.
- Serviceable pincodes/radius.
- Delivery fee rules.
- Packaging charge.
- Payment modes.
- Notification settings.

## Data Model

### restaurants

- `id`
- `name`
- `slug`
- `phone`
- `whatsapp_number`
- `address`
- `is_ordering_enabled`
- `default_prep_minutes`
- `created_at`
- `updated_at`

### staff_users

- `id`
- `auth_user_id`
- `restaurant_id`
- `role`
- `name`
- `created_at`

Roles:

- `owner`
- `manager`
- `staff`

### menu_categories

- `id`
- `restaurant_id`
- `name`
- `description`
- `sort_order`
- `is_active`
- `created_at`
- `updated_at`

### menu_items

- `id`
- `restaurant_id`
- `category_id`
- `name`
- `description`
- `base_price`
- `image_url`
- `diet_type`
- `is_available`
- `is_active`
- `sort_order`
- `created_at`
- `updated_at`

`diet_type` values:

- `veg`
- `egg`
- `chicken`
- `mutton`
- `other_non_veg`

### menu_item_variants

- `id`
- `menu_item_id`
- `name`
- `price_delta`
- `is_available`
- `sort_order`

Examples: half, full, family pack.

### add_on_groups

- `id`
- `restaurant_id`
- `name`
- `min_select`
- `max_select`
- `sort_order`

### add_ons

- `id`
- `group_id`
- `name`
- `price`
- `is_available`
- `sort_order`

### menu_item_add_on_groups

- `menu_item_id`
- `group_id`

### customers

- `id`
- `name`
- `phone`
- `created_at`
- `updated_at`

Customer account login is not required for MVP. This table can be populated during checkout.

### customer_addresses

- `id`
- `customer_id`
- `label`
- `line1`
- `line2`
- `city`
- `state`
- `pincode`
- `latitude`
- `longitude`
- `instructions`
- `created_at`

### orders

- `id`
- `restaurant_id`
- `customer_id`
- `order_number`
- `public_tracking_token`
- `status`
- `fulfillment_type`
- `requested_time_type`
- `requested_for`
- `customer_name`
- `customer_phone`
- `delivery_address_snapshot`
- `special_instructions`
- `subtotal`
- `packaging_fee`
- `tax_total`
- `delivery_fee`
- `discount_total`
- `grand_total`
- `payment_status`
- `payment_method`
- `accepted_at`
- `estimated_ready_at`
- `created_at`
- `updated_at`

`fulfillment_type` values:

- `pickup`
- `delivery`

`payment_status` values:

- `not_required`
- `pending`
- `paid`
- `failed`
- `refunded`

### order_items

- `id`
- `order_id`
- `menu_item_id`
- `name_snapshot`
- `variant_name_snapshot`
- `quantity`
- `unit_price`
- `line_total`
- `notes`

### order_item_add_ons

- `id`
- `order_item_id`
- `name_snapshot`
- `quantity`
- `unit_price`
- `line_total`

### order_events

- `id`
- `order_id`
- `event_type`
- `from_status`
- `to_status`
- `message`
- `actor_type`
- `actor_id`
- `created_at`

Use this table for audit history and customer-visible tracking.

### payments

- `id`
- `order_id`
- `provider`
- `provider_order_id`
- `provider_payment_id`
- `status`
- `amount`
- `currency`
- `signature_verified_at`
- `webhook_verified_at`
- `raw_payload`
- `created_at`
- `updated_at`

### delivery_bookings

- `id`
- `order_id`
- `provider`
- `provider_reference`
- `status`
- `quoted_fee`
- `final_fee`
- `rider_name`
- `rider_phone`
- `tracking_url`
- `pickup_otp`
- `drop_otp`
- `created_at`
- `updated_at`

Providers:

- `manual_rapido`
- `manual_porter`
- `manual_shadowfax`
- `own_rider`
- `customer_pickup`
- `rapido_api`
- `porter_api`
- `shadowfax_api`

### delivery_events

- `id`
- `delivery_booking_id`
- `provider_status`
- `message`
- `raw_payload`
- `created_at`

### service_areas

- `id`
- `restaurant_id`
- `pincode`
- `min_order_value`
- `delivery_fee`
- `is_active`

### opening_hours

- `id`
- `restaurant_id`
- `day_of_week`
- `opens_at`
- `closes_at`
- `is_closed`

### coupons

- `id`
- `restaurant_id`
- `code`
- `discount_type`
- `discount_value`
- `min_order_value`
- `max_discount`
- `starts_at`
- `ends_at`
- `usage_limit`
- `is_active`

Coupons can be built after the core order workflow unless needed for launch.

## Delivery Provider Interface

```ts
export interface DeliveryProvider {
  getQuote(input: DeliveryQuoteInput): Promise<DeliveryQuote>;
  createDelivery(input: CreateDeliveryInput): Promise<DeliveryBooking>;
  getStatus(deliveryId: string): Promise<DeliveryStatus>;
  cancelDelivery(deliveryId: string): Promise<void>;
}
```

Initial implementations:

- `ManualDeliveryProvider`
- `OwnRiderDeliveryProvider`

Future implementations:

- `RapidoDeliveryProvider`
- `PorterDeliveryProvider`
- `ShadowfaxDeliveryProvider`

## Security Requirements

- Never commit secret keys.
- Store secrets in environment variables.
- Verify payment signatures on the server.
- Verify Razorpay webhooks with the configured webhook secret.
- Use Supabase Row Level Security for dashboard and customer tracking queries.
- Keep service role keys server-only.
- Public order tracking must use a random token, not a predictable order id.
- Admin pages must require authenticated staff roles.
- Order mutations must be server-side actions or protected API routes.

Required environment variables once implemented:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `GOOGLE_MAPS_API_KEY`
- `WHATSAPP_ACCESS_TOKEN`
- `DELIVERY_PROVIDER_API_KEY`

## Testing Requirements

- Unit tests for cart totals, delivery fee calculation, and order status transitions.
- Integration tests for checkout order creation.
- Payment tests for signature verification and webhook handling once Razorpay is added.
- Browser tests for customer menu to checkout flow.
- Browser tests for staff accepting and updating an order.
- Build and type check on every milestone.
