// Creates a Stripe Checkout Session for ONE Camellia product.
// Called by the Buy button on the store. No per-product Payment Link needed.
// Env var required in Vercel project settings: STRIPE_SECRET_KEY
// (the "Crystal Camellia Checkout" restricted key from the WunderBar EuroShop
// Stripe account — full access except sensitive operations).
const Stripe = require("stripe");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    res.status(500).json({ error: "Checkout is not configured yet." });
    return;
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const name = String((body && body.name) || "").slice(0, 200);
  const priceCents = Math.round(Number(body && body.price_cents));
  const sku = String((body && body.sku) || "").slice(0, 80);
  if (!name || !priceCents || priceCents < 50 || priceCents > 1000000) {
    res.status(400).json({ error: "Bad product." });
    return;
  }
  // Referral discount approved by Mercy 2026-12-17: FAMILY15 (son's referrals) / BRENDA15 (sister Brenda's referrals) = 15% off.
  // Validated on the server; the browser never sets the discounted price.
  const promo = String((body && body.promo_code) || "").trim().toUpperCase();
  let unitCents = priceCents;
  if (promo) {
    if (promo !== "FAMILY15" && promo !== "BRENDA15") {
      res.status(400).json({ error: "That discount code was not recognized." });
      return;
    }
    unitCents = Math.max(50, Math.round(priceCents * 0.85));
  }
  const origin = (req.headers.origin || "https://crystalcamellia.vercel.app").replace(/\/$/, "");
  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: origin + "/?paid=1",
      cancel_url: origin + "/?cancelled=1",
      shipping_address_collection: { allowed_countries: ["US"] },
      metadata: promo ? { promo_code: promo, promo_percent_off: "15" } : {},
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name, metadata: sku ? { sku } : {} },
            unit_amount: unitCents,
          },
          quantity: 1,
        },
      ],
    });
    res.status(200).json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: "Checkout failed. Please try again." });
  }
};
