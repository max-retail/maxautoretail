// Luhn's Algorithm for credit card validation
function isValidCardNumber(cardNumber) {
  const sanitized = String(cardNumber).replace(/\D/g, '');
  let sum = 0;
  let shouldDouble = false;
  for (let i = sanitized.length - 1; i >= 0; i--) {
    let digit = parseInt(sanitized.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sanitized.length >= 12 && sum % 10 === 0;
}
// Payment method UI logic
document.addEventListener('DOMContentLoaded', function() {
  const paymentMethodSelect = document.getElementById('paymentMethod');
  const bankDetailsBox = document.getElementById('bankDetailsBox');
  const cardDetailsBox = document.getElementById('cardDetailsBox');
  function updatePaymentUI() {
    if (!paymentMethodSelect) return;
    const val = paymentMethodSelect.value;
    if (bankDetailsBox) bankDetailsBox.style.display = val === 'bank' ? '' : 'none';
    if (cardDetailsBox) cardDetailsBox.style.display = val === 'card' ? '' : 'none';
  }
  if (paymentMethodSelect) {
    paymentMethodSelect.addEventListener('change', updatePaymentUI);
    updatePaymentUI();
  }
});
// --- Dynamic Checkout Order Summary ---
function renderCheckoutOrderSummary() {
  const summaryNode = document.getElementById('checkoutOrderSummary');
  if (!summaryNode) return;
  const cart = readCart();
  if (!cart.length) {
    summaryNode.innerHTML = '<p class="cart-empty">Your cart is empty. Add items from Explore before checkout.</p>';
    return;
  }
  let itemsHtml = cart.map(item => `
    <div class="checkout-item" style="margin-bottom: .7rem;">
      <div>
        <h4>${item.name}</h4>
        <p>Qty: ${item.quantity}</p>
      </div>
      <div style="font-weight: 700;">${formatCurrency(item.price * item.quantity)}</div>
    </div>
  `).join('');
  const totals = getCartTotals(cart);
  itemsHtml += `
    <div class="checkout-totals">
      <p><span>Subtotal</span><span>${formatCurrency(totals.subtotal)}</span></p>
      <p><span>Shipping</span><span>Calculated at next step</span></p>
      <p><span>Total</span><span>${formatCurrency(totals.total)}</span></p>
    </div>
  `;
  summaryNode.innerHTML = itemsHtml;
  }
document.addEventListener('DOMContentLoaded', function() {
  if (document.body.dataset.page === 'checkout') {
    renderCheckoutOrderSummary();
  }
});
const CART_STORAGE_KEY = 'max-auto-retail-cart-v1';
const menuBtn = document.getElementById('menuBtn');
const mainNav = document.getElementById('mainNav');

const imageFallback = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="675" viewBox="0 0 900 675"><rect width="900" height="675" fill="#e5e7eb"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6b7280" font-family="Arial, sans-serif" font-size="28">Image unavailable</text></svg>');

function formatCurrency(value) {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
  }).format(Number(value) || 0);
}

function readCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function writeCart(cart) {
// --- Cart inactivity timeout logic ---
const CART_ACTIVITY_KEY = 'max-auto-retail-cart-activity';
const CART_TIMEOUT_MINUTES = 30;

function clearCartIfInactive() {
  const lastActivity = Number(localStorage.getItem(CART_ACTIVITY_KEY) || '0');
  if (lastActivity) {
    const now = Date.now();
    const diffMinutes = (now - lastActivity) / 60000;
    if (diffMinutes > CART_TIMEOUT_MINUTES) {
      writeCart([]);
      localStorage.removeItem(CART_ACTIVITY_KEY);
    }
  }
}

function updateCartActivity() {
  localStorage.setItem(CART_ACTIVITY_KEY, String(Date.now()));
}
  
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartActivity();
}

function getCartTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0);
  const shipping = 0;
  const total = subtotal + shipping;
  return { subtotal, shipping, total };
}

document.addEventListener('error', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLImageElement)) return;
  if (target.dataset.fallbackApplied === 'true') return;

  target.dataset.fallbackApplied = 'true';
  target.src = imageFallback;
}, true);

menuBtn?.addEventListener('click', () => {
  const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
  menuBtn.setAttribute('aria-expanded', String(!expanded));
  mainNav?.classList.toggle('show');
});

const heroSlides = [...document.querySelectorAll('.hero-slide')];
const heroDotsWrap = document.getElementById('heroDots');
let heroIndex = 0;
let heroTimer;

function renderHeroDots() {
  if (!heroDotsWrap || heroSlides.length === 0) return;
  heroDotsWrap.innerHTML = '';
  heroSlides.forEach((_, index) => {
    const btn = document.createElement('button');
    btn.className = index === heroIndex ? 'active' : '';
    btn.setAttribute('aria-label', `Go to slide ${index + 1}`);
    btn.addEventListener('click', () => {
      heroIndex = index;
      showHeroSlide();
      restartHeroTimer();
    });
    heroDotsWrap.appendChild(btn);
  });
}

function showHeroSlide() {
  if (!heroDotsWrap || heroSlides.length === 0) return;
  heroSlides.forEach((slide, index) => {
    slide.classList.toggle('active', index === heroIndex);
  });
  [...heroDotsWrap.children].forEach((dot, index) => {
    dot.classList.toggle('active', index === heroIndex);
  });
}

function startHeroTimer() {
  if (heroSlides.length === 0) return;
  heroTimer = setInterval(() => {
    heroIndex = (heroIndex + 1) % heroSlides.length;
    showHeroSlide();
  }, 5000);
}

function restartHeroTimer() {
  clearInterval(heroTimer);
  startHeroTimer();
}

if (heroSlides.length > 0 && heroDotsWrap) {
  renderHeroDots();
  showHeroSlide();
  startHeroTimer();
}

const testimonials = [
  {
    quote: '“Max Auto Retail (Max Hickey) supplied our workshop with hard-to-find spares quickly and at a great price. Our fleet is back on the road faster than ever.”',
    author: '— James Cartwright, Workshop Manager — Brisbane Auto Service Centre',
  },
  {
    quote: '“We rely on Max Auto Retail (Max Hickey) for major auto parts orders. Their stock range and delivery speed are unmatched for our business.”',
    author: '— Olivia Chen, Parts Procurement — Melbourne Fleet Solutions',
  },
  {
    quote: '“Bulk supply of uniforms and workwear for our team was handled smoothly. The process was easy and the quality excellent.”',
    author: '— Sarah Mitchell, Operations — Balwyn High School',
  },
  {
    quote: '“Every time we need urgent auto spares, Max Auto Retail (Max Hickey) delivers. Highly recommended for any workshop or service centre.”',
    author: '— Daniel Reeves, Service Director — Northside Motors',
  },
  {
    quote: '“Dependable, professional, and always on time. Our major auto orders and occasional clothing needs are always met.”',
    author: '— Priya Nair, Fleet Manager — St. Catherine Logistics',
  },
];

const testimonialQuote = document.getElementById('testimonialQuote');
const testimonialAuthor = document.getElementById('testimonialAuthor');
const testimonialDots = document.getElementById('testimonialDots');
let testimonialIndex = 0;
let testimonialTimer;

function renderTestimonialDots() {
  if (!testimonialDots) return;
  testimonialDots.innerHTML = '';
  testimonials.forEach((_, index) => {
    const btn = document.createElement('button');
    btn.className = index === testimonialIndex ? 'active' : '';
    btn.setAttribute('aria-label', `Go to testimonial ${index + 1}`);
    btn.addEventListener('click', () => {
      testimonialIndex = index;
      showTestimonial();
      restartTestimonialTimer();
    });
    testimonialDots.appendChild(btn);
  });
}

function showTestimonial() {
  if (!testimonialQuote || !testimonialAuthor || !testimonialDots) return;
  testimonialQuote.textContent = testimonials[testimonialIndex].quote;
  testimonialAuthor.textContent = testimonials[testimonialIndex].author;
  [...testimonialDots.children].forEach((dot, index) => {
    dot.classList.toggle('active', index === testimonialIndex);
  });
}

function startTestimonialTimer() {
  if (!testimonialQuote || !testimonialAuthor || !testimonialDots) return;
  testimonialTimer = setInterval(() => {
    testimonialIndex = (testimonialIndex + 1) % testimonials.length;
    showTestimonial();
  }, 6000);
}

function restartTestimonialTimer() {
  clearInterval(testimonialTimer);
  startTestimonialTimer();
}

if (testimonialQuote && testimonialAuthor && testimonialDots) {
  renderTestimonialDots();
  showTestimonial();
  startTestimonialTimer();
}

const cartBtn = document.getElementById('cartBtn');
const cartCountNode = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const closeCart = document.getElementById('closeCart');
const cartItemsNode = document.getElementById('cartItems');
const cartSubtotalNode = document.getElementById('cartSubtotal');
const clearCartBtn = document.getElementById('clearCartBtn');
const drawerCheckoutBtn = document.getElementById('drawerCheckoutBtn');
const cartToast = (() => {
  const node = document.createElement('div');
  node.id = 'cartToast';
  node.className = 'cart-toast';
  node.setAttribute('aria-live', 'polite');
  document.body.appendChild(node);
  return node;
})();
let cartToastTimer;

function showCartToast(message) {
  if (!cartToast) return;
  cartToast.textContent = message;
  cartToast.classList.add('show');
  clearTimeout(cartToastTimer);
  cartToastTimer = setTimeout(() => {
    cartToast.classList.remove('show');
  }, 1800);
}

function openCart() {
  if (!cartDrawer) return;
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCartDrawer() {
  if (!cartDrawer) return;
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
}

function updateCartCount(cart) {
  if (!cartCountNode) return;
  const count = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  cartCountNode.textContent = String(count);
}

function renderCartDrawer() {
  const cart = readCart();
  updateCartCount(cart);

  if (!cartItemsNode || !cartSubtotalNode) return;

  const { subtotal } = getCartTotals(cart);
  cartSubtotalNode.textContent = formatCurrency(subtotal);

  if (!cart.length) {
    cartItemsNode.innerHTML = '<p class="cart-empty">Your cart is currently empty.</p>';
    if (drawerCheckoutBtn) drawerCheckoutBtn.classList.add('disabled');
    return;
  }

  if (drawerCheckoutBtn) drawerCheckoutBtn.classList.remove('disabled');

  cartItemsNode.innerHTML = cart.map((item) => {
    const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
    const encodedCartId = encodeURIComponent(String(item.id || ''));
    return `
      <article class="cart-item" data-cart-id="${encodedCartId}">
        <img src="${encodeURI(item.image || '')}" alt="${item.name}" loading="lazy" />
        <div class="cart-item-meta">
          <h4>${item.name}</h4>
          <p>${item.category}</p>
          <p>${formatCurrency(item.price)} each</p>
          <div class="cart-item-controls">
            <button class="page-btn" type="button" data-cart-action="decrease" data-cart-id="${encodedCartId}">-</button>
            <span>${item.quantity}</span>
            <button class="page-btn" type="button" data-cart-action="increase" data-cart-id="${encodedCartId}">+</button>
            <button class="page-btn" type="button" data-cart-action="remove" data-cart-id="${encodedCartId}">Remove</button>
          </div>
        </div>
        <strong>${formatCurrency(lineTotal)}</strong>
      </article>
    `;
  }).join('');
}

function upsertCartItem(item) {
  const cart = readCart();
  const existing = cart.find((entry) => entry.id === item.id);

  if (existing) {
    existing.quantity += Number(item.quantity) || 1;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      category: item.category,
      image: item.image,
      price: Number(item.price) || 0,
      quantity: Math.max(1, Number(item.quantity) || 1),
    });
  }

  writeCart(cart);
  renderCartDrawer();
  showCartToast(`${item.name} added to cart`);
}

function mutateCartItem(itemId, action) {
  const cart = readCart();
  const index = cart.findIndex((entry) => entry.id === itemId);
  if (index < 0) return;

  if (action === 'increase') {
    cart[index].quantity += 1;
  }

  if (action === 'decrease') {
    cart[index].quantity = Math.max(1, cart[index].quantity - 1);
  }

  if (action === 'remove') {
    const removedName = cart[index].name;
    cart.splice(index, 1);
    showCartToast(`${removedName} removed from cart`);
  }

  writeCart(cart);
  renderCartDrawer();
  renderCheckoutOrderSummary();
}

function clearCart() {
  writeCart([]);
  renderCartDrawer();
  renderCheckoutOrderSummary();
  showCartToast('Cart cleared');
}

cartBtn?.addEventListener('click', openCart);
closeCart?.addEventListener('click', closeCartDrawer);
clearCartBtn?.addEventListener('click', clearCart);
drawerCheckoutBtn?.addEventListener('click', (event) => {
  if (readCart().length === 0) {
    event.preventDefault();
  } else {
    window.location.href = 'checkout.html';
  }
});

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const addBtn = target.closest('.add-to-cart-btn');
  if (addBtn instanceof HTMLButtonElement) {
    const item = {
      id: decodeURIComponent(addBtn.dataset.productId || ''),
      name: decodeURIComponent(addBtn.dataset.productName || ''),
      category: decodeURIComponent(addBtn.dataset.productCategory || ''),
      image: decodeURIComponent(addBtn.dataset.productImage || ''),
      price: Number(addBtn.dataset.productPrice || 0),
      quantity: 1,
    };

    if (item.id && item.name && item.price > 0) {
      upsertCartItem(item);
      openCart();
    }
    return;
  }

  const actionBtn = target.closest('[data-cart-action]');
  if (actionBtn instanceof HTMLButtonElement) {
    const action = actionBtn.dataset.cartAction || '';
    const itemId = decodeURIComponent(actionBtn.dataset.cartId || '');
    if (action && itemId) {
      mutateCartItem(itemId, action);
    }
  }
});

const checkoutForm = document.getElementById('checkoutForm');
const checkoutMessage = document.getElementById('checkoutMessage');
const checkoutSummary = document.getElementById('checkoutSummary');
const checkoutSubtotal = document.getElementById('checkoutSubtotal');
const checkoutShipping = document.getElementById('checkoutShipping');
const checkoutTotal = document.getElementById('checkoutTotal');
const checkoutSubmit = document.getElementById('checkoutSubmit');
const vehicleDetailsModal = document.getElementById('vehicleDetailsModal');
const vehicleDetailsForm = document.getElementById('vehicleDetailsForm');
const closeVehicleModal = document.getElementById('closeVehicleModal');
const vehicleModalMessage = document.getElementById('vehicleModalMessage');

let pendingCheckoutPayload = null;

function closeVehicleDetailsModal() {
  if (vehicleDetailsModal instanceof HTMLDialogElement && vehicleDetailsModal.open) {
    vehicleDetailsModal.close();
  }
}

async function submitCheckoutOrder(payload) {
  if (!checkoutMessage || !checkoutForm) return;

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const apiPayload = await response.json();
    if (!response.ok) {
      throw new Error(apiPayload.error || 'Unable to place order right now.');
    }

    checkoutMessage.textContent = `Order placed successfully. Order #${apiPayload.orderId}`;
    checkoutMessage.style.color = '#065f46';
    checkoutForm.reset();
    vehicleDetailsForm?.reset();
    clearCart();
    pendingCheckoutPayload = null;
    closeVehicleDetailsModal();
  } catch (error) {
    checkoutMessage.textContent = error.message || 'Unable to place order right now. Please try again.';
    checkoutMessage.style.color = '#b91c1c';
  }
}

function renderCheckoutOrderSummary() {
  const summaryNode = document.getElementById('checkoutOrderSummary');
  if (!summaryNode) return;
  const cart = readCart();
  if (!cart.length) {
    summaryNode.innerHTML = '<p class="cart-empty">Your cart is empty. Add items from Explore before checkout.</p>';
    return;
  }
  let itemsHtml = cart.map(item => `
    <div class="checkout-item" style="margin-bottom: .7rem; align-items: center;">
      <div>
        <h4>${item.name}</h4>
        <div style="display: flex; align-items: center; gap: .5rem;">
          <button class="page-btn" type="button" data-checkout-action="decrease" data-cart-id="${encodeURIComponent(item.id)}">-</button>
          <span>${item.quantity}</span>
          <button class="page-btn" type="button" data-checkout-action="increase" data-cart-id="${encodeURIComponent(item.id)}">+</button>
          <button class="page-btn" type="button" data-checkout-action="remove" data-cart-id="${encodeURIComponent(item.id)}">Remove</button>
        </div>
      </div>
      <div style="font-weight: 700;">${formatCurrency(item.price * item.quantity)}</div>
    </div>
  `).join('');
  const totals = getCartTotals(cart);
  itemsHtml += `
    <div class="checkout-totals">
      <p><span>Subtotal</span><span>${formatCurrency(totals.subtotal)}</span></p>
      <p><span>Shipping</span><span>Calculated at next step</span></p>
      <p><span>Total</span><span>${formatCurrency(totals.total)}</span></p>
    </div>
  `;
  summaryNode.innerHTML = itemsHtml;
}

// Handle quantity and remove actions in checkout summary
document.addEventListener('click', function(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const actionBtn = target.closest('[data-checkout-action]');
  if (actionBtn instanceof HTMLButtonElement) {
    const action = actionBtn.dataset.checkoutAction;
    const itemId = decodeURIComponent(actionBtn.dataset.cartId || '');
    if (!action || !itemId) return;
    let cart = readCart();
    const idx = cart.findIndex(i => String(i.id) === String(itemId));
    if (idx === -1) return;
    if (action === 'increase') {
      cart[idx].quantity = (Number(cart[idx].quantity) || 1) + 1;
    } else if (action === 'decrease') {
      cart[idx].quantity = Math.max(1, (Number(cart[idx].quantity) || 1) - 1);
    } else if (action === 'remove') {
      cart.splice(idx, 1);
    }
    writeCart(cart);
    renderCheckoutOrderSummary();
  }
});

  // (Removed unreachable/duplicate checkoutSummary rendering code)

checkoutForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!checkoutMessage) return;

  const cart = readCart();
  if (!cart.length) {
    checkoutMessage.textContent = 'Your cart is empty. Add products before checkout.';
    checkoutMessage.style.color = '#b91c1c';
    return;
  }

  const formData = new FormData(checkoutForm);
  const fullName = String(formData.get('fullName') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const address = String(formData.get('address') || '').trim();
  const city = String(formData.get('city') || '').trim();
  const postcode = String(formData.get('postcode') || '').trim();
  const country = String(formData.get('country') || '').trim();
  const notes = String(formData.get('notes') || '').trim();

  // Card validation if card payment selected
  const paymentMethod = formData.get('paymentMethod');
  if (paymentMethod === 'card') {
    const cardNumber = String(formData.get('cardNumber') || '').replace(/\s+/g, '');
    if (!isValidCardNumber(cardNumber)) {
      checkoutMessage.textContent = 'Please enter a valid credit/debit card number.';
      checkoutMessage.style.color = '#b91c1c';
      return;
    }
  }

  if (!fullName || !email.includes('@') || !address || !city || !postcode) {
    checkoutMessage.textContent = 'Please complete name, email, and delivery address fields.';
    checkoutMessage.style.color = '#b91c1c';
    return;
  }

  const totals = getCartTotals(cart);

  pendingCheckoutPayload = {
    customer: {
      fullName,
      email,
      phone,
      address,
      city,
      postcode,
      country,
      notes,
    },
    items: cart,
    totals,
  };
      clearCartIfInactive();

  if (vehicleModalMessage) {
    vehicleModalMessage.textContent = '';
  }

  if (vehicleDetailsModal instanceof HTMLDialogElement) {
    vehicleDetailsModal.showModal();
    const firstField = vehicleDetailsForm?.querySelector('#vehicleType');
    if (firstField instanceof HTMLElement) {
      firstField.focus();
    }
    return;
  }

  await submitCheckoutOrder(pendingCheckoutPayload);
});

vehicleDetailsForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!pendingCheckoutPayload) return;

  const formData = new FormData(vehicleDetailsForm);
    const vehicleType = String(formData.get('vehicleType') || '').trim();
    const vehicleMake = String(formData.get('vehicleMake') || '').trim();
    const vehicleYear = String(formData.get('vehicleYear') || '').trim();
    const vehicleVIN = String(formData.get('vehicleVIN') || '').trim();

  if (!vehicleType || !vehicleMake || !vehicleYear) {
    if (vehicleModalMessage) {
      vehicleModalMessage.textContent = 'Please complete vehicle type, make, and year.';
      vehicleModalMessage.style.color = '#b91c1c';
    }
    return;
  }

  if (vehicleModalMessage) {
    vehicleModalMessage.textContent = '';
  }

  pendingCheckoutPayload = {
    ...pendingCheckoutPayload,
    customer: {
      ...pendingCheckoutPayload.customer,
      vehicle: {
        type: vehicleType,
        make: vehicleMake,
        year: vehicleYear,
          vin: vehicleVIN,
      },
    },
  };

  await submitCheckoutOrder(pendingCheckoutPayload);
});

closeVehicleModal?.addEventListener('click', () => {
  closeVehicleDetailsModal();
});

vehicleDetailsModal?.addEventListener('click', (event) => {
  const modal = vehicleDetailsModal;
  if (!(modal instanceof HTMLDialogElement)) return;

  const rect = modal.getBoundingClientRect();
  const isInside = rect.top <= event.clientY
    && event.clientY <= rect.top + rect.height
    && rect.left <= event.clientX
    && event.clientX <= rect.left + rect.width;

  if (!isInside) {
    closeVehicleDetailsModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeCartDrawer();
    closeVideo();
  }
});

const subscribeForm = document.getElementById('subscribeForm');
const subscribeMessage = document.getElementById('subscribeMessage');

subscribeForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(subscribeForm);
  const email = String(formData.get('email') || '').trim();

  if (!email || !email.includes('@')) {
    subscribeMessage.textContent = 'Please enter a valid email address.';
    subscribeMessage.style.color = '#b91c1c';
    return;
  }

  subscribeMessage.textContent = 'Thanks for subscribing!';
  subscribeMessage.style.color = '#065f46';
  subscribeForm.reset();
});

const contactForm = document.getElementById('contactForm');
const contactMessage = document.getElementById('contactMessage');

if (contactForm) {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  const product = params.get('product');

  const detailsInput = contactForm.querySelector('#details');
  if (detailsInput && (category || product)) {
    const prefillLines = [
      category ? `Category: ${category}` : '',
      product ? `Product: ${product}` : '',
      'Required quantity:',
      'Branding requirements:',
      'Target delivery date:',
    ].filter(Boolean);

    detailsInput.value = prefillLines.join('\n');
  }
}

contactForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!contactMessage) return;

  const formData = new FormData(contactForm);
  const fullName = String(formData.get('fullName') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const orgType = String(formData.get('orgType') || '').trim();
  const details = String(formData.get('details') || '').trim();

  const detailsLines = details.split('\n');
  const categoryLine = detailsLines.find((line) => line.toLowerCase().startsWith('category:')) || '';
  const productLine = detailsLines.find((line) => line.toLowerCase().startsWith('product:')) || '';
  const category = categoryLine.replace(/^category:\s*/i, '').trim();
  const product = productLine.replace(/^product:\s*/i, '').trim();

  if (!fullName || !email.includes('@') || details.length < 20) {
    contactMessage.textContent = 'Please enter your name, valid email, and at least 20 characters in your enquiry.';
    contactMessage.style.color = '#b91c1c';
    return;
  }

  try {
    const response = await fetch('/api/quotes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName,
        email,
        orgType,
        details,
        category,
        product,
      }),
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || 'Unable to submit enquiry right now.');
    }

    contactMessage.textContent = 'Thanks for your enquiry. Our team will contact you soon.';
    contactMessage.style.color = '#065f46';
    contactForm.reset();
  } catch (error) {
    contactMessage.textContent = error.message || 'Unable to submit enquiry right now. Please try again.';
    contactMessage.style.color = '#b91c1c';
  }
});

const videoModal = document.getElementById('videoModal');
const videoFrame = document.getElementById('videoFrame');
const videoButtons = [...document.querySelectorAll('[data-video]')];

function openVideo(url) {
  if (!videoModal || !videoFrame) return;
  videoFrame.src = `${url}?autoplay=1&rel=0`;
  videoModal.showModal();
}

function closeVideo() {
  if (!videoModal || !videoFrame) return;
  if (videoModal.open) videoModal.close();
  videoFrame.src = '';
}

videoButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const url = button.getAttribute('data-video');
    if (url) openVideo(url);
  });
});

videoModal?.addEventListener('close', closeVideo);
videoModal?.addEventListener('click', (event) => {
  const rect = videoModal.getBoundingClientRect();
  const inDialog =
    rect.top <= event.clientY
    && event.clientY <= rect.top + rect.height
    && rect.left <= event.clientX
    && event.clientX <= rect.left + rect.width;

  if (!inDialog) closeVideo();
});

const partnerModal = document.getElementById('partnerModal');
const partnerModalTitle = document.getElementById('partnerModalTitle');
const partnerModalImage = document.getElementById('partnerModalImage');
const partnerModalFocus = document.getElementById('partnerModalFocus');
const partnerModalDescription = document.getElementById('partnerModalDescription');
const partnerCards = [...document.querySelectorAll('.logo-item[data-partner-name]')];

function openPartnerModal(card) {
  if (!partnerModal || !partnerModalTitle || !partnerModalImage || !partnerModalFocus || !partnerModalDescription) return;

  const name = card.dataset.partnerName || 'Partner Profile';
  const focus = card.dataset.partnerFocus || 'Partner collaboration';
  const image = card.dataset.partnerImage || '';
  const description = card.dataset.partnerDescription || 'Partnership profile information.';

  partnerModalTitle.textContent = name;
  partnerModalFocus.textContent = focus;
  partnerModalDescription.textContent = description;
  partnerModalImage.src = image;
  partnerModalImage.alt = `${name} logo`;
  partnerModal.showModal();
}

function closePartnerModal() {
  if (!partnerModal || !partnerModalImage) return;
  if (partnerModal.open) partnerModal.close();
  partnerModalImage.src = '';
}

partnerCards.forEach((card) => {
  card.addEventListener('click', () => openPartnerModal(card));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPartnerModal(card);
    }
  });
});

partnerModal?.addEventListener('close', closePartnerModal);
partnerModal?.addEventListener('click', (event) => {
  const rect = partnerModal.getBoundingClientRect();
  const inDialog =
    rect.top <= event.clientY
    && event.clientY <= rect.top + rect.height
    && rect.left <= event.clientX
    && event.clientX <= rect.left + rect.width;

  if (!inDialog) closePartnerModal();
});

window.MaxAutoCart = {
  read: readCart,
  clear: clearCart,
  add: upsertCartItem,
};

renderCartDrawer();
renderCheckoutOrderSummary();

// --- Footer Modal for Information Links ---
document.addEventListener('DOMContentLoaded', function() {
  const infoLinks = document.querySelectorAll('.footer-info-link');
  let infoModal = document.getElementById('infoModal');
  if (!infoModal) {
    infoModal = document.createElement('div');
    infoModal.id = 'infoModal';
    infoModal.style.display = 'none';
    infoModal.style.position = 'fixed';
    infoModal.style.top = '0';
    infoModal.style.left = '0';
    infoModal.style.width = '100vw';
    infoModal.style.height = '100vh';
    infoModal.style.background = 'rgba(0,0,0,0.45)';
    infoModal.style.zIndex = '9999';
    infoModal.innerHTML = '<div id="infoModalContent" style="background:#fff;max-width:700px;margin:5vh auto;padding:2rem;border-radius:1rem;position:relative;overflow:auto;max-height:90vh;"></div>' +
      '<button id="closeInfoModal" style="position:absolute;top:2vh;right:2vw;font-size:2rem;background:none;border:none;cursor:pointer;z-index:10000;">&times;</button>';
    document.body.appendChild(infoModal);
    document.getElementById('closeInfoModal').onclick = function() {
      infoModal.style.display = 'none';
    };
    infoModal.onclick = function(e) {
      if (e.target === infoModal) infoModal.style.display = 'none';
    };
  }
  infoLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      let content = '';
      if (this.dataset.info === 'refund') {
        content = `<h2>Refund Policy</h2><p>We accept returns on regular (non-sale) items within 30 days of delivery. To be eligible: Item must be unused, in original packaging, and proof of purchase is required. No refunds or returns on sale items. Once your return is received and inspected, we will notify you. Approved refunds are processed to the original payment method. Return shipping costs are the responsibility of the customer. Original shipping fees are non-refundable. Contact: <a href='mailto:refunds@retailcopty.shop'>refunds@retailcopty.shop</a></p>`;
      } else if (this.dataset.info === 'terms') {
        content = `<h2>Terms & Conditions</h2><p>Welcome to Max Auto Retail (Max Hickey). These Terms and Conditions govern your use of our website www.retailcopty.shop. By accessing or purchasing from this website, you agree to the following terms. <br><br><strong>Business Information:</strong> Max Auto Retail (Max Hickey), 17 Philip Street, Melton South, VIC 3338, Australia.<br><strong>Products & Orders:</strong> All products listed are subject to availability. We reserve the right to refuse or cancel any order. Prices are subject to change without notice.<br><strong>Payments:</strong> Credit/Debit Cards, Bank Transfer. All payments must be completed before orders are processed.<br><strong>Shipping:</strong> Orders processed within 1–3 business days. Delivery times may vary. Not responsible for carrier delays.<br><strong>Returns & Refunds:</strong> See Refund Policy.<br><strong>Limitation of Liability:</strong> Not liable for indirect or incidental damages, misuse, or delays outside our control.<br><strong>Changes to Terms:</strong> We may update these Terms at any time.<br>Contact: <a href='mailto:refunds@retailcopty.shop'>refunds@retailcopty.shop</a>, <a href='mailto:sales@retailcopty.shop'>sales@retailcopty.shop</a></p>`;
      }
      document.getElementById('infoModalContent').innerHTML = content;
      infoModal.style.display = 'block';
    });
  });
});

// ...existing code...
