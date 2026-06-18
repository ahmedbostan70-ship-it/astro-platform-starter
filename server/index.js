const express = require('express');
const stripe = require('stripe');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const Database = require('better-sqlite3');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const stripeClient = stripe(process.env.STRIPE_SECRET_KEY);

// Database setup for usage tracking
const db = new Database('usage.db');
db.prepare('CREATE TABLE IF NOT EXISTS usage (ip TEXT, date TEXT, count INTEGER, PRIMARY KEY(ip, date))').run();

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));

// Webhook endpoint needs raw body
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripeClient.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      console.log(`Session completed: ${session.id}`);
      // Handle successful payment (e.g., update user's pro status or add credits)
      break;
    case 'customer.subscription.updated':
      const subscription = event.data.object;
      console.log(`Subscription updated: ${subscription.id}`);
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// Regular JSON body parser for other endpoints
app.use(express.json());

// Simple API Key validation middleware
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (process.env.API_KEY && apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid API Key' });
  }
  next();
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rate limiting middleware for free tier
const freeTierLimiter = (req, res, next) => {
  const ip = req.ip;
  const today = new Date().toISOString().split('T')[0];

  const row = db.prepare('SELECT count FROM usage WHERE ip = ? AND date = ?').get(ip, today);

  if (row && row.count >= 3) {
    return res.status(429).json({
      error: 'Rate limit exceeded',
      message: 'Free tier is limited to 3 conversions per day. Please upgrade to Pro for unlimited use.'
    });
  }

  next();
};

// Endpoint to track conversion (to be called by frontend)
app.post('/api/usage/track', validateApiKey, freeTierLimiter, (req, res) => {
  const ip = req.ip;
  const today = new Date().toISOString().split('T')[0];

  const row = db.prepare('SELECT count FROM usage WHERE ip = ? AND date = ?').get(ip, today);

  if (row) {
    db.prepare('UPDATE usage SET count = count + 1 WHERE ip = ? AND date = ?').run(ip, today);
  } else {
    db.prepare('INSERT INTO usage (ip, date, count) VALUES (?, ?, 1)').run(ip, today);
  }

  res.json({ success: true, count: (row ? row.count + 1 : 1) });
});

// Create Stripe Checkout Session
app.post('/api/stripe/create-checkout-session', validateApiKey, async (req, res) => {
  const { priceId, mode, successUrl, cancelUrl } = req.body;

  try {
    const session = await stripeClient.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: mode, // 'subscription' or 'payment'
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on port ${port}`);
});
