const express = require('express');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const app = express();
const PORT = process.env.PORT || 5500;
const QUOTES_PATH = process.env.QUOTES_PATH
  || process.env.DB_PATH
  || (process.env.VERCEL ? path.join('/tmp', 'quotes.json') : path.join(__dirname, 'data', 'quotes.json'));
const ORDERS_PATH = process.env.ORDERS_PATH
  || (process.env.VERCEL ? path.join('/tmp', 'orders.json') : path.join(__dirname, 'data', 'orders.json'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function loadCatalogData() {
  const catalogFile = path.join(__dirname, 'product-data.js');
  const scriptText = fs.readFileSync(catalogFile, 'utf-8');
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(scriptText, sandbox);
  return sandbox.window.CATALOG_DATA || [];
// Global error logging for diagnostics
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});
}

function initializeStorage(filePath) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '[]', 'utf-8');
    }

    return true;
  } catch (error) {
    return null;
  }
}

function readStoredItems(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function writeStoredItems(filePath, items) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(items), 'utf-8');
    return true;
  } catch (error) {
    return false;
  }
}

const canUseQuoteFileStorage = Boolean(initializeStorage(QUOTES_PATH));
const canUseOrderFileStorage = Boolean(initializeStorage(ORDERS_PATH));
const quoteStorageMode = canUseQuoteFileStorage ? 'json-file' : 'memory';
const orderStorageMode = canUseOrderFileStorage ? 'json-file' : 'memory';
const memoryQuotes = canUseQuoteFileStorage ? [] : readStoredItems(QUOTES_PATH);
const memoryOrders = canUseOrderFileStorage ? [] : readStoredItems(ORDERS_PATH);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'max-auto-retail-api',
    quoteStorage: quoteStorageMode,
    orderStorage: orderStorageMode,
  });
});

app.get('/api/catalog', (_req, res) => {
  try {
    const catalog = loadCatalogData();
    res.json({ categories: catalog });
  } catch (error) {
    console.error('Catalog load error:', error);
    res.status(500).json({ error: 'Unable to load catalog data.', details: error.message, stack: error.stack });
  }
});

app.get('/api/catalog/:categoryId', (req, res) => {
  try {
    const catalog = loadCatalogData();
    const category = catalog.find((entry) => entry.id === req.params.categoryId);

    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    return res.json(category);
  } catch (error) {
    return res.status(500).json({ error: 'Unable to load category data.' });
  }
});

app.post('/api/quotes', (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim();
  const orgType = String(req.body.orgType || '').trim();
  const details = String(req.body.details || '').trim();
  const category = String(req.body.category || '').trim();
  const product = String(req.body.product || '').trim();

  if (!fullName || !email.includes('@') || details.length < 20) {
    return res.status(400).json({
      error: 'Please provide full name, a valid email, and at least 20 characters in details.',
    });
  }

  const createdAt = new Date().toISOString();
  const existingQuotes = canUseQuoteFileStorage ? readStoredItems(QUOTES_PATH) : memoryQuotes;
  const lastId = existingQuotes.reduce((currentMax, item) => Math.max(currentMax, Number(item.id) || 0), 0);
  const quoteId = lastId + 1;

  const newQuote = {
    id: quoteId,
    fullName,
    email,
    orgType,
    details,
    category,
    product,
    createdAt,
  };

  const updatedQuotes = [newQuote, ...existingQuotes].slice(0, 500);

  if (canUseQuoteFileStorage) {
    if (!writeStoredItems(QUOTES_PATH, updatedQuotes)) {
      return res.status(500).json({ error: 'Unable to submit quote request.' });
    }
  } else {
    memoryQuotes.unshift(newQuote);
    if (memoryQuotes.length > 500) {
      memoryQuotes.length = 500;
    }
  }

  return res.status(201).json({
    message: 'Quote request submitted successfully.',
    quoteId,
    storage: quoteStorageMode,
  });
});

app.get('/api/quotes', (_req, res) => {
  const quotes = canUseQuoteFileStorage ? readStoredItems(QUOTES_PATH) : memoryQuotes;
  return res.json({ quotes: quotes.slice(0, 200), storage: quoteStorageMode });
});

app.post('/api/orders', (req, res) => {
  const customer = req.body.customer || {};
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const totals = req.body.totals || {};

  const fullName = String(customer.fullName || '').trim();
  const email = String(customer.email || '').trim();
  const address = String(customer.address || '').trim();
  const city = String(customer.city || '').trim();
  const postcode = String(customer.postcode || '').trim();

  if (!fullName || !email.includes('@') || !address || !city || !postcode) {
    return res.status(400).json({
      error: 'Please provide full name, valid email, and delivery address details.',
    });
  }

  if (!items.length) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const sanitizedItems = items
    .map((item) => ({
      id: String(item.id || '').trim(),
      name: String(item.name || '').trim(),
      category: String(item.category || '').trim(),
      quantity: Math.max(1, Number(item.quantity) || 1),
      price: Math.max(0, Number(item.price) || 0),
    }))
    .filter((item) => item.id && item.name && item.price > 0);

  if (!sanitizedItems.length) {
    return res.status(400).json({ error: 'No valid cart items were provided.' });
  }

  const recalculatedSubtotal = sanitizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const recalculatedShipping = 0;
  const recalculatedTotal = recalculatedSubtotal + recalculatedShipping;

  const existingOrders = canUseOrderFileStorage ? readStoredItems(ORDERS_PATH) : memoryOrders;
  const lastId = existingOrders.reduce((currentMax, item) => Math.max(currentMax, Number(item.id) || 0), 0);
  const orderId = lastId + 1;

  const order = {
    id: orderId,
    customer: {
      fullName,
      email,
      phone: String(customer.phone || '').trim(),
      address,
      city,
      postcode,
      country: String(customer.country || 'Australia').trim(),
      notes: String(customer.notes || '').trim(),
    },
    items: sanitizedItems,
    totals: {
      subtotal: recalculatedSubtotal,
      shipping: recalculatedShipping,
      total: recalculatedTotal,
    },
    createdAt: new Date().toISOString(),
  };

  const updatedOrders = [order, ...existingOrders].slice(0, 1000);

  if (canUseOrderFileStorage) {
    if (!writeStoredItems(ORDERS_PATH, updatedOrders)) {
      return res.status(500).json({ error: 'Unable to place order.' });
    }
  } else {
    memoryOrders.unshift(order);
    if (memoryOrders.length > 1000) {
      memoryOrders.length = 1000;
    }
  }

  return res.status(201).json({
    message: 'Order placed successfully.',
    orderId,
    storage: orderStorageMode,
  });
});

app.get('/api/orders', (_req, res) => {
  const orders = canUseOrderFileStorage ? readStoredItems(ORDERS_PATH) : memoryOrders;
  return res.json({ orders: orders.slice(0, 200), storage: orderStorageMode });
});

app.use(express.static(__dirname));


// Global error handler to always return JSON
app.use((err, req, res, next) => {
  console.error('Express error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
  });
}

module.exports = app;
