// server.js

// ✅ Import dependencies
const express = require('express');
const axios = require('axios');
const cors = require('cors');

// ✅ Initialize Express app
const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ PayMongo secret key
const PAYMONGO_SECRET_KEY = 'sk_test_xxxxxxxx'; // Replace with your actual secret key

// ===============================
// Create Payment Intent Endpoint
// ===============================
app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency } = req.body; // amount in centavos

    const response = await axios.post(
      'https://api.paymongo.com/v1/payment_intents',
      {
        data: {
          attributes: {
            amount: amount,
            currency: currency,
            payment_method_allowed: ['gcash', 'card'],
            capture_type: 'manual', // Escrow-like
          },
        },
      },
      {
        auth: {
          username: PAYMONGO_SECRET_KEY,
          password: '',
        },
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error('Error creating payment intent:', err.response?.data || err.message);
    res.status(500).json(err.response?.data || { error: err.message });
  }
});

// ===============================
// Capture Payment Endpoint
// ===============================
app.post('/capture-payment', async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    const response = await axios.post(
      `https://api.paymongo.com/v1/payment_intents/${paymentIntentId}/capture`,
      {},
      {
        auth: {
          username: PAYMONGO_SECRET_KEY,
          password: '',
        },
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error('Error capturing payment:', err.response?.data || err.message);
    res.status(500).json(err.response?.data || { error: err.message });
  }
});

// ===============================
// Start Server
// ===============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`PayMongo server running on port ${PORT}`);
});
