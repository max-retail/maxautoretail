(() => {
  const headerHost = document.getElementById('siteHeader');
  const footerHost = document.getElementById('siteFooter');
  const overlayHost = document.getElementById('siteOverlays');

  const currentPage = document.body?.dataset?.page || '';
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  if (headerHost) {
    headerHost.innerHTML = `
      <header class="site-header" id="top">
        <div class="nav-wrap">
          <div class="container nav-inner">
            <a class="brand" href="index.html" style="font-size: 1.35rem; padding-right: .7rem;">MAX AUTO RETAIL</a>
            <nav class="main-nav" id="mainNav" style="display: flex; align-items: center; gap: 1.1rem;">
              <a href="explore.html" data-nav="explore" style="display: flex; align-items: center; gap: .3rem;"><i class="fa-solid fa-store fa-sm" style="color: var(--primary);"></i> Products</a>
              <a href="catalogues.html" data-nav="catalogues" style="display: flex; align-items: center; gap: .3rem;"><i class="fa-solid fa-book fa-sm" style="color: var(--primary);"></i> Product Info</a>
              <a href="index.html#partners" data-nav="partners" style="display: flex; align-items: center; gap: .3rem;"><i class="fa-solid fa-handshake fa-sm" style="color: var(--primary);"></i> Partners</a>
              <a href="about.html" data-nav="about" style="display: flex; align-items: center; gap: .3rem;"><i class="fa-solid fa-circle-info fa-sm" style="color: var(--primary);"></i> About</a>
              <a href="contact.html" data-nav="contact" style="display: flex; align-items: center; gap: .3rem;"><i class="fa-solid fa-envelope fa-sm" style="color: var(--primary);"></i> Contact</a>
            </nav>
            <div class="nav-actions" style="display: flex; align-items: center; gap: .7rem;">
              <a href="order-status.html" class="order-status-link" style="display: flex; align-items: center; gap: .3rem; font-size: .98rem; text-decoration: none; color: var(--primary-2); font-weight: 600;">
                <i class="fa-solid fa-truck-fast fa-sm" style="margin-right: .2rem;"></i>Order Status
              </a>
              <span class="phone-info" style="display: flex; align-items: center; gap: .2rem; font-size: .98rem; color: var(--primary-2); font-weight: 500;">
                <i class="fa-solid fa-phone fa-xs" style="margin-right: .1rem;"></i>
                <a href="tel:+61413689518" style="color: var(--primary-2); font-weight: 700; text-decoration: underline;">0413 689 518</a>
              </span>
              <button class="cart-btn" id="cartBtn" aria-label="Open cart" style="padding: .35rem .7rem; font-size: .98rem; gap: .3rem;">
                <i class="fa-solid fa-cart-shopping fa-sm" style="margin-right: .3rem;"></i>Cart
                <span class="cart-count" id="cartCount">0</span>
              </button>
              <button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false">☰</button>
            </div>
          </div>
        </div>
      </header>
    `;
  }

  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="site-footer" id="contact">
        <div class="container footer-grid">
          <div>
            <h3>Max Auto Retail (Max Hickey)</h3>
            <p>Vehicle spares-focused supply partner with grouped apparel and footwear support.</p>
            <p>Trading since August 2020, registered in January 2026. Based in Victoria, Australia.</p>
            <p>Service number: <a href="tel:+61413689518">0413 689 518</a></p>
          </div>
          <div>
            <h4>Categories</h4>
            <!-- Engine Service Parts link removed -->
            <a href="explore.html#brakes-steering">Brakes & Steering</a>
            <a href="explore.html#electrical-lighting">Electrical & Lighting</a>
          </div>
          <div>
            <h4>Online Shops</h4>
            <a href="about.html#online-shops">Fleet Programs</a>
            <a href="explore.html#towing-4x4">4x4 Build Programs</a>
            <a href="about.html#online-shops">Trade Account Support</a>
          </div>
          <div>
            <h4>Information</h4>
            <a href="#" class="footer-info-link" data-info="refund">Refund Policy</a>
            <a href="#" class="footer-info-link" data-info="terms">Terms & Conditions</a>
          </div>
          <div>
            <h4>Contact Us</h4>
            <p>Max Auto Retail (Max Hickey)</p>
            <p>17 Philip Street, Melton South, VIC 3338, Australia</p>
            <p>Email: <a href="mailto:max.hickey@maxautoretail.com">max.hickey@maxautoretail.com</a></p>
            <a href="tel:+61413689518">0413 689 518</a>
          </div>
        </div>
        <div class="copyright">
          <p>© 2026 Max Auto Retail (Max Hickey). All Rights Reserved.</p>
          <a href="${currentFile}#top">Back to top ↑</a>
        </div>
      </footer>
    `;
  }

  if (overlayHost) {
    overlayHost.innerHTML = `
      <aside class="cart-drawer" id="cartDrawer" aria-hidden="true">
        <div class="drawer-head">
          <h3 style="font-size: 1.18rem; font-weight: 800; letter-spacing: .2px; margin: 0;">Your Cart</h3>
          <button id="closeCart" aria-label="Close cart" style="font-size: 1.2rem; background: none; border: none; cursor: pointer;">✕</button>
        </div>
        <div class="cart-items" id="cartItems"></div>
        <div class="cart-summary">
          <p><span>Subtotal</span> <span id="cartSubtotal">$0.00</span></p>
        </div>
        <div class="cart-actions">
          <button class="btn" id="drawerCheckoutBtn">Checkout</button>
          <button class="btn" id="clearCartBtn" style="background: #f3f4f6; color: #1e293b;">Clear Cart</button>
        </div>
      </aside>
    `;
  }

  const activeLink = document.querySelector(`.main-nav a[data-nav="${currentPage}"]`);
  if (activeLink) {
    activeLink.classList.add('active');
  }
})();
