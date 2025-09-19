const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cors = require('cors');

// Allow requests from frontend
router.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
}));

// Parse JSON
router.use(express.json());

/*
  POST /api/payments/create-checkout-session
  body: {
    orderItems: [{ product, name, price, quantity, image }],
    shippingAddress,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    userId (optional)
  }
*/
router.post('/create-checkout-session', async (req, res) => {
  try {
    const domainURL = process.env.FRONTEND_URL || 'http://localhost:3000';

    const { orderItems } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ error: 'No order items provided' });
    }

    // Stripe line items
    const line_items = orderItems.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
          // images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(Number(item.price) * 100), // convert dollars to cents
      },
      quantity: Number(item.quantity),
    }));

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${domainURL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${domainURL}/cancelled`,
    });

    res.json({ id: session.id });
  } catch (err) {
    console.error('Stripe session error:', err);
    res.status(500).json({ error: 'Something went wrong creating Stripe session' });
  }
});

module.exports = router;
