// ...existing code...
// (Removed duplicate IIFE and misplaced add-to-cart handler)
(() => {
  const filters = document.getElementById('exploreFilters');
  const grid = document.getElementById('exploreCategoryGrid');
  const sections = document.getElementById('exploreSections');
  const pageSize = 3;
  const fallbackImages = [
    '/assets/products/MUC-13602_01_IM_01_SS_Ford_Mustang_Summer_Print_Crew_Tee_Charcoal.jpg',
    '/assets/products/MUC-13596_01_IM_01_SS_Evel_Knievel_Classic_Print_Crew_Tee_White.jpg',
    '/assets/products/Jeanswest%20Mens%20Ss%20Evel%20Knievel%20All%20American%20Print%20Crew%20Tee%20Black.jpg',
    '/assets/products/TREAD%20LITE%20MOC%20TOE%20LACE%20UP%20SNEAKER.jpg',
    '/assets/products/Rush_black_a1.jpg',
  ];

  function hashString(value) {
    return [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  }

  function resolveImage(image, fallbackSeed = '') {
    const chosenImage = image || fallbackSeed;
    if (!chosenImage) return fallbackImages[0];
    if (chosenImage.includes('images.unsplash.com')) {
      const index = hashString(chosenImage) % fallbackImages.length;
      return fallbackImages[index];
    }
    return chosenImage;
  }

  function normalizeProduct(product) {
    if (typeof product === 'string') {
      return { name: product, image: '', images: [], description: '', fitCategory: '' };
    }

    const imageList = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
    const primaryImage = product.image || imageList[0] || '';

    return {
      name: product.name || '',
      image: primaryImage,
      images: imageList.length ? imageList : (primaryImage ? [primaryImage] : []),
      subtitle: product.subtitle || '',
      description: product.description || '',
      fitCategory: product.fitCategory || '',
      price: Number(product.price) || 0,
      priceLabel: product.priceLabel || '',
      shippingLabel: product.shippingLabel || '',
      promoLabel: product.promoLabel || '',
      reviewCountLabel: product.reviewCountLabel || '',
      refundNotice: product.refundNotice || '',
      specs: Array.isArray(product.specs) ? product.specs.filter(Boolean) : [],
    };
  }

  function derivePrice(categoryId, productName, explicitPrice, itemIndex) {
    if (explicitPrice > 0) return explicitPrice;

    const categoryBase = {
      // 'engine-service-parts': 79, (removed)
      'brakes-steering': 129,
      'suspension-driveline': 159,
      'filters-fluids': 49,
      'electrical-lighting': 89,
      'body-trim': 139,
      'towing-4x4': 199,
      'performance-tuners': 249,
      'apparel-footwear-hub': 59,
    };

    const hash = hashString(`${categoryId}:${productName}`) % 11;
    const base = categoryBase[categoryId] || 99;
    const computed = base + itemIndex * 7 + hash;
    return Number((computed + 0.99).toFixed(2));
  }

  function getProductId(categoryId, productName) {
    const normalizedName = String(productName || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    return `${categoryId}-${normalizedName || 'item'}`;
  }

  function getShortName(name) {
    const words = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (words.length <= 4) return words.join(' ');
    return `${words.slice(0, 4).join(' ')}...`;
  }

  function getProductReviews(productName) {
    const reviewSeed = hashString(productName || '') % 3;
    const reviewSets = [
      [
        { name: 'Liam R.', rating: 5, text: 'Excellent product quality and straightforward install. Highly recommended.' },
        { name: 'Jordan T.', rating: 5, text: 'Worked exactly as expected and delivery was quick.' },
        { name: 'Chris P.', rating: 4, text: 'Great value and performance. Will order again.' },
      ],
      [
        { name: 'Mason W.', rating: 5, text: 'Solid build quality and reliable results in daily use.' },
        { name: 'Ava D.', rating: 4, text: 'Very happy overall. Setup was simple and support was helpful.' },
        { name: 'Noah H.', rating: 5, text: 'Perfect fit for our setup and runs smoothly.' },
      ],
      [
        { name: 'Ethan K.', rating: 4, text: 'Great product with clear improvements straight away.' },
        { name: 'Olivia M.', rating: 5, text: 'Top quality and dependable performance.' },
        { name: 'Harper S.', rating: 4, text: 'Looks good, performs well, and easy to use.' },
      ],
    ];

    return reviewSets[reviewSeed];
  }

  function formatStars(rating) {
    const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
    return `${'★'.repeat(safeRating)}${'☆'.repeat(5 - safeRating)}`;
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(Number(value) || 0);
  }

  if (!filters || !grid || !sections) return;

  async function loadCatalog() {
    // Always use static data for catalog
    if (!window.CATALOG_DATA || !Array.isArray(window.CATALOG_DATA) || window.CATALOG_DATA.length === 0) {
      console.error('window.CATALOG_DATA is missing or empty:', window.CATALOG_DATA);
      alert('Catalog data is missing or failed to load. Please check product-data.js for errors.');
      return [];
    }
    console.log('Loaded CATALOG_DATA:', window.CATALOG_DATA);
    return window.CATALOG_DATA;
  }

  async function initializeExplore() {
    const data = await loadCatalog();
    const productDetailsById = new Map();

    let productModal = document.getElementById('productDetailModal');
    if (!productModal) {
      productModal = document.createElement('dialog');
      productModal.id = 'productDetailModal';
      productModal.className = 'product-modal';
      productModal.innerHTML = `
        <article class="product-modal-card">
          <div class="product-modal-head">
            <h3 id="productModalTitle">Product Details</h3>
            <button id="closeProductModal" aria-label="Close product details">✕</button>
          </div>
          <div class="product-modal-body">
            <div class="product-modal-media">
              <img id="productModalImage" src="" alt="Product image" />
              <div id="productModalGallery" class="product-modal-gallery"></div>
            </div>
            <div>
              <p id="productModalMeta" class="product-modal-meta"></p>
              <p id="productModalSubtitle" class="product-modal-subtitle"></p>
              <div id="productModalBadges" class="product-modal-badges"></div>
              <p id="productModalDescription" class="product-modal-description"></p>
              <ul id="productModalSpecs" class="product-modal-specs"></ul>
              <p id="productModalRefund" class="product-modal-refund"></p>
              <div id="productModalRating" class="product-modal-rating"></div>
              <div id="productModalReviews" class="product-modal-reviews"></div>
              <div style="margin-top:1em;text-align:center;">
                <a href="checkout.html" class="btn btn-primary" id="checkoutBtn" style="margin-top:0.5em;">Checkout</a>
              </div>
            </div>
          </div>
        </article>
      `;
      document.body.appendChild(productModal);
    }

    const productModalTitle = document.getElementById('productModalTitle');
    const productModalImage = document.getElementById('productModalImage');
    const productModalGallery = document.getElementById('productModalGallery');
    const productModalMeta = document.getElementById('productModalMeta');
    const productModalSubtitle = document.getElementById('productModalSubtitle');
    const productModalBadges = document.getElementById('productModalBadges');
    const productModalDescription = document.getElementById('productModalDescription');
    const productModalSpecs = document.getElementById('productModalSpecs');
    const productModalRefund = document.getElementById('productModalRefund');
    const productModalRating = document.getElementById('productModalRating');
    const productModalReviews = document.getElementById('productModalReviews');
    const closeProductModalBtn = document.getElementById('closeProductModal');
    let productGalleryImages = [];
    let productGalleryIndex = 0;
    let productGalleryTimer;

    function stopProductGallery() {
      clearInterval(productGalleryTimer);
      productGalleryTimer = undefined;
    }

    function setProductGalleryImage(index) {
      if (!productModalImage || !productModalGallery || !productGalleryImages.length) return;

      productGalleryIndex = (index + productGalleryImages.length) % productGalleryImages.length;
      const activeImage = productGalleryImages[productGalleryIndex];
      productModalImage.src = encodeURI(resolveImage(activeImage, 'Product image'));

      [...productModalGallery.querySelectorAll('.product-modal-thumb')].forEach((thumb, thumbIndex) => {
        thumb.classList.toggle('active', thumbIndex === productGalleryIndex);
      });
    }

    function startProductGallery(detail) {
      if (!productModalGallery || !productModalImage) return;

      stopProductGallery();
      productGalleryImages = (detail.images || []).length ? detail.images : [detail.image];
      const shouldAutoSlide = detail.category === 'Performance Chips, Power Programmers & Tuners' && productGalleryImages.length > 1;

      productModalGallery.innerHTML = productGalleryImages.map((image, index) => `
        <button
          class="product-modal-thumb ${index === 0 ? 'active' : ''}"
          type="button"
          data-gallery-index="${index}"
          aria-label="Show product image ${index + 1}"
        >
          <img src="${encodeURI(resolveImage(image, detail.name))}" alt="${detail.name} thumbnail ${index + 1}" />
        </button>
      `).join('');
      productModalGallery.hidden = productGalleryImages.length <= 1;

      setProductGalleryImage(0);

      if (shouldAutoSlide) {
        productGalleryTimer = setInterval(() => {
          setProductGalleryImage(productGalleryIndex + 1);
        }, 2500);
      }
    }

    function closeProductModal() {
      stopProductGallery();
      if (productModal?.open) productModal.close();
    }

    function openProductModal(detail) {
      if (!productModal || !productModalTitle || !productModalImage || !productModalDescription || !productModalRating || !productModalReviews || !productModalMeta || !productModalSubtitle || !productModalBadges || !productModalSpecs || !productModalRefund || !productModalGallery) return;

      productModalTitle.textContent = detail.name;
      productModalImage.alt = detail.name;
      startProductGallery(detail);
      const isWholesaleDetail = detail.category === 'Apparel & Footwear';
      productModalMeta.textContent = isWholesaleDetail
        ? `${detail.category}${detail.fitCategory ? ` · ${detail.fitCategory}` : ''} · Wholesale Bulk Order — Min. $950`
        : `${detail.category} · ${detail.priceLabel || formatCurrency(detail.price)}${detail.fitCategory ? ` · ${detail.fitCategory}` : ''}`;
      productModalSubtitle.textContent = detail.subtitle || '';
      productModalSubtitle.hidden = !detail.subtitle;
      productModalBadges.innerHTML = [detail.promoLabel, detail.shippingLabel, detail.reviewCountLabel]
        .filter(Boolean)
        .map((label) => `<span class="product-badge">${label}</span>`)
        .join('');
      productModalBadges.hidden = productModalBadges.innerHTML.trim() === '';
      productModalDescription.textContent = detail.description || 'No description available.';
      productModalSpecs.innerHTML = (detail.specs || []).map((spec) => `<li>${spec}</li>`).join('');
      productModalSpecs.hidden = productModalSpecs.innerHTML.trim() === '';
      productModalRefund.textContent = detail.refundNotice || '';
      productModalRefund.hidden = !detail.refundNotice;

      const reviews = detail.reviews || [];
      const average = reviews.length
        ? (reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / reviews.length)
        : 0;
      const roundedAverage = Math.round(average);
      productModalRating.innerHTML = `<strong>${formatStars(roundedAverage)}</strong><span>${average.toFixed(1)} / 5 from ${reviews.length} reviews</span>`;

      productModalReviews.innerHTML = reviews.map((review) => `
        <article class="product-review">
          <p class="product-review-head"><strong>${review.name}</strong> <span>${formatStars(review.rating)}</span></p>
          <p>${review.text}</p>
        </article>
      `).join('');

      productModal.showModal();
    }

    closeProductModalBtn?.addEventListener('click', closeProductModal);
    productModalGallery?.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const button = target.closest('.product-modal-thumb');
      if (!(button instanceof HTMLButtonElement)) return;

      const nextIndex = Number(button.dataset.galleryIndex || 0);
      stopProductGallery();
      setProductGalleryImage(nextIndex);
    });
    productModal?.addEventListener('click', (event) => {
      const rect = productModal.getBoundingClientRect();
      const inDialog =
        rect.top <= event.clientY
        && event.clientY <= rect.top + rect.height
        && rect.left <= event.clientX
        && event.clientX <= rect.left + rect.width;

      if (!inDialog) closeProductModal();
    });

    console.group('Max Auto Retail (Max Hickey) Catalog');
    console.log('Company: Max Auto Retail (Max Hickey)');
    console.log('Categories:');
    data.forEach((category, index) => {
      console.log(`${index + 1}. ${category.name} (${category.id})`);
    });
    console.groupEnd();

    if (!data.length) {
      sections.innerHTML = '<article class="explore-section"><p>No catalog data available right now.</p></article>';
      return;
    }

    const filterItems = [{ id: 'all', name: 'All Categories' }, ...data.map((category) => ({ id: category.id, name: category.name }))];

    filters.innerHTML = filterItems.map((filter, index) => `
      <button class="filter-btn ${index === 0 ? 'active' : ''}" data-filter="${filter.id}">${filter.name}</button>
    `).join('');

    grid.innerHTML = data.map((category) => `
      <article class="card" data-category="${category.id}">
        <img src="${encodeURI(resolveImage((category.products && category.products[1] && (category.products[1].image || (category.products[1].images && category.products[1].images[0]))) || category.image, category.name))}" alt="${category.name}" />
        <h3>${category.name}</h3>
        <a href="#${category.id}" data-category-link="${category.id}">Explore Items</a>
      </article>
    `).join('');

    sections.innerHTML = data.map((category) => {
      const isPerformanceCategory = category.id === 'performance-tuners';
      const isIgnitionCategory = category.id === 'ignition-systems';
      // Apparel & Footwear category removed
      const sectionHeading = isPerformanceCategory
        ? 'About Performance Chips'
        : isIgnitionCategory
          ? 'About Ignition Systems'
          : 'Featured Items To Explore';
      const sectionBody = isPerformanceCategory
        ? `
          <div class="performance-about">
            <p>Enhance your vehicle’s performance with high-quality engine tuning solutions designed to deliver increased power, improved torque, and greater efficiency. Our range of performance chips, tuners, and monitoring systems is sourced from trusted manufacturers, ensuring reliability and optimal results for a wide variety of vehicles.</p>
            <p>Whether you’re looking to boost everyday driving performance or fine-tune a modified setup, our products provide a simple and effective solution. Most performance chips can be installed within minutes and offer immediate improvements, including enhanced horsepower, better throttle response, and in some cases, improved fuel economy.</p>
            <p>Our selection includes advanced tuning options that allow adjustments to key engine parameters such as timing and shift points, helping your vehicle perform at its best. Many devices also offer the flexibility to revert to factory settings when needed.</p>
            <p>We understand that choosing the right performance upgrade can be challenging. That’s why we provide clear product information and dedicated support to help you select the best solution for your vehicle and driving needs.</p>
            <p>Browse our collection, choose the product that suits you, and add to cart for a quick quote or supply.</p>
          </div>
        `
        : isIgnitionCategory
          ? `
          <div class="performance-about">
            <p>Your high-performance engine's power potential truly comes down to a tiny spark. Maximize your engine's capabilities with Ignition Systems and Spark Plugs. Choose your ride with our Vehicle Selector, and we'll only show the ignition coils and systems that are custom-tuned to your exact engine.</p>
            <p>All that tire-burning power and checkered-flag-winning performance you crave really starts with a tiny spark in your engine. Your ignition is what sets off the air/fuel explosions that make your vehicle go, so make sure you're getting the most power out of your cylinders with our Ignition Systems and Ignition Parts.</p>
            <p>Our Ignition Boxes and Ignition Controllers utilize advanced analog and digital microprocessor technology to supply more power to your spark plugs without drawing excessive current. By properly handling spark plug firing and rev limits, these controllers optimize your ignition to coax crucial extra power from your engine.</p>
            <p>Don't forget about upgrading the spark plugs themselves. Our Performance Spark Plugs feature top-shelf materials like platinum and iridium, with premium designs that ensure a huge, powerful spark with every pull of the pistons. Whether you're looking to maximize your power potential or simply replacing some worn-out plugs, these spark plugs improve everything from your power output to your fuel efficiency.</p>
            <p>When upgrading your engine's performance, don't skimp on the spark. Take your speed and power to the next level with Ignition Systems and Ignition Parts from Max Auto Retail (Max Hickey).</p>
          </div>
        `
        : `
          <p class="lead">${category.description || ''}</p>
          <ul class="category-points">
            ${(category.highlights || []).map((point) => `<li>${point}</li>`).join('')}
          </ul>
        `;

      return `
      <article class="explore-section" id="${category.id}" data-category="${category.id}">
        <div class="section-head">
          <p class="eyebrow">${category.name}</p>
          <h2>${sectionHeading}</h2>
          ${sectionBody}
        </div>
        <div class="product-grid" id="product-grid-${category.id}"></div>
        <div class="pagination-controls" id="pagination-${category.id}"></div>
      </article>
    `;
    }).join('');

    const pageState = Object.fromEntries(data.map((category) => [category.id, 1]));

  function renderCategoryProducts(categoryId) {
    const category = data.find((entry) => entry.id === categoryId);
    if (!category) return;

    const totalPages = Math.max(1, Math.ceil(category.products.length / pageSize));
    const currentPage = Math.min(pageState[categoryId] || 1, totalPages);
    pageState[categoryId] = currentPage;

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const items = category.products.slice(start, end).map(normalizeProduct);

    const gridNode = document.getElementById(`product-grid-${categoryId}`);
    const paginationNode = document.getElementById(`pagination-${categoryId}`);
    if (!gridNode || !paginationNode) return;

    gridNode.innerHTML = items.map((productItem, index) => {
      const productName = productItem.name;
      const shortName = getShortName(productName);
      const image = resolveImage(productItem.image || category.image, productName);
      const encodedImage = encodeURI(image);
      const unitPrice = derivePrice(category.id, productName, productItem.price, start + index);
      const productId = getProductId(category.id, productName);
      const thumbnailStrip = (productItem.images || [])
        .slice(0, 6)
        .map((img) => `<img class="product-thumb" src="${encodeURI(resolveImage(img, productName))}" alt="${productName} alternate view" loading="lazy" />`)
        .join('');

      productDetailsById.set(productId, {
        id: productId,
        name: productName,
        shortName,
        category: category.name,
        image,
        images: productItem.images || (image ? [image] : []),
        price: unitPrice,
        subtitle: productItem.subtitle || '',
        priceLabel: productItem.priceLabel || '',
        shippingLabel: productItem.shippingLabel || '',
        promoLabel: productItem.promoLabel || '',
        reviewCountLabel: productItem.reviewCountLabel || '',
        refundNotice: productItem.refundNotice || '',
        specs: productItem.specs || [],
        fitCategory: productItem.fitCategory || '',
        description: productItem.description || '',
        reviews: getProductReviews(productName),
      });

      const isWholesaleCategory = category.id === 'apparel-footwear';

      const visibleBadges = [productItem.promoLabel, productItem.shippingLabel, productItem.reviewCountLabel, productItem.refundNotice]
        .filter(Boolean)
        .map((label) => `<span class="product-badge">${label}</span>`)
        .join('');

      return `
        <article class="content-card product-card" data-preview-id="${productId}" role="button" tabindex="0" aria-label="View details for ${productName}">
          <img src="${encodedImage}" alt="${productName}" loading="lazy" />
          <div class="product-card-body">
            <h3>${shortName}</h3>
            <p class="product-open-hint">Click card for full details ↗</p>
            ${visibleBadges ? `<div class="product-card-badges">${visibleBadges}</div>` : ''}
            ${isWholesaleCategory ? '' : `<p class="product-price">${productItem.priceLabel || formatCurrency(unitPrice)}</p>`}
            ${thumbnailStrip ? `<div class="product-thumbs">${thumbnailStrip}</div>` : ''}
            ${isWholesaleCategory
              ? `<div style="text-align:center; margin-bottom: 0.5em;"><span class="product-badge" style="background:#f7c948;color:#222;">Minimum order $950</span></div><a class="btn" href="contact.html" style="text-align:center;">Request Quote</a>`
              : `<button
              class="btn add-to-cart-btn"
              type="button"
              data-product-id="${encodeURIComponent(productId)}"
              data-product-name="${encodeURIComponent(productName)}"
              data-product-category="${encodeURIComponent(category.name)}"
              data-product-image="${encodeURIComponent(image)}"
              data-product-price="${unitPrice}"
            >Add to Cart</button>`
            }
          </div>
        </article>
      `;
    }).join('');

    if (totalPages <= 1) {
      paginationNode.innerHTML = '';
      return;
    }

    paginationNode.innerHTML = `
      <button class="page-btn" data-page-action="prev" data-category="${categoryId}" ${currentPage === 1 ? 'disabled' : ''}>Prev</button>
      ${Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return `<button class="page-btn ${page === currentPage ? 'active' : ''}" data-page="${page}" data-category="${categoryId}">${page}</button>`;
      }).join('')}
      <button class="page-btn" data-page-action="next" data-category="${categoryId}" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>
    `;
  }

    data.forEach((category) => renderCategoryProducts(category.id));

    const filterButtons = [...filters.querySelectorAll('.filter-btn')];
    const categoryCards = [...grid.querySelectorAll('[data-category]')];
    const categorySections = [...sections.querySelectorAll('[data-category]')];

  function applyFilter(filterId) {
    filterButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.filter === filterId);
    });

    const showAll = filterId === 'all';

    categoryCards.forEach((card) => {
      const shouldShow = showAll || card.getAttribute('data-category') === filterId;
      card.classList.toggle('is-hidden', !shouldShow);
    });

    categorySections.forEach((section) => {
      const shouldShow = showAll || section.getAttribute('data-category') === filterId;
      section.classList.toggle('is-hidden', !shouldShow);
    });
  }

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filterId = button.dataset.filter || 'all';
        applyFilter(filterId);
        if (filterId !== 'all') {
          window.location.hash = filterId;
        }
      });
    });

    grid.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLAnchorElement)) return;

      const categoryId = target.dataset.categoryLink;
      if (!categoryId) return;

      applyFilter(categoryId);
    });

    const initialHash = window.location.hash.replace('#', '');
    const hasMatchingHash = data.some((category) => category.id === initialHash);
    applyFilter(hasMatchingHash ? initialHash : 'all');

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      const isKnown = data.some((category) => category.id === hash);
      applyFilter(isKnown ? hash : 'all');
    });

    const scrollCategoryIntoView = (categoryId) => {
      const sectionNode = document.getElementById(categoryId);
      if (sectionNode) {
        sectionNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const handlePaginationButton = (button) => {
      const categoryId = button.dataset.category;
      if (!categoryId) return;

      const category = data.find((entry) => entry.id === categoryId);
      if (!category) return;

      const previousPage = pageState[categoryId] || 1;
      const totalPages = Math.max(1, Math.ceil(category.products.length / pageSize));
      const explicitPage = Number(button.dataset.page || 0);

      if (explicitPage > 0) {
        pageState[categoryId] = explicitPage;
        renderCategoryProducts(categoryId);
        if (pageState[categoryId] !== previousPage) {
          scrollCategoryIntoView(categoryId);
        }
        return;
      }

      const action = button.dataset.pageAction;
      if (action === 'prev') {
        pageState[categoryId] = Math.max(1, (pageState[categoryId] || 1) - 1);
        renderCategoryProducts(categoryId);
        if (pageState[categoryId] !== previousPage) {
          scrollCategoryIntoView(categoryId);
        }
      }
      if (action === 'next') {
        pageState[categoryId] = Math.min(totalPages, (pageState[categoryId] || 1) + 1);
        renderCategoryProducts(categoryId);
        if (pageState[categoryId] !== previousPage) {
          scrollCategoryIntoView(categoryId);
        }
      }
    };

    sections.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      const pageButton = target.closest('.page-btn');
      if (pageButton instanceof HTMLButtonElement) {
        handlePaginationButton(pageButton);
        return;
      }

      if (target.closest('.add-to-cart-btn')) return;

      const card = target.closest('.product-card[data-preview-id]');
      if (card instanceof HTMLElement) {
        const previewId = card.getAttribute('data-preview-id') || '';
        const detail = productDetailsById.get(previewId);
        if (detail) {
          openProductModal(detail);
          return;
        }
      }
    });

    sections.addEventListener('keydown', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;

      if ((event.key === 'Enter' || event.key === ' ') && target.classList.contains('product-card')) {
        event.preventDefault();
        const previewId = target.getAttribute('data-preview-id') || '';
        const detail = productDetailsById.get(previewId);
        if (detail) {
          openProductModal(detail);
        }
        return;
      }

      if (!(target instanceof HTMLButtonElement)) return;
      if (!target.classList.contains('page-btn')) return;

      handlePaginationButton(target);
    });
  }

  initializeExplore();
})();

