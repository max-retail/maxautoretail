(() => {
  const blocks = {
    cta: `
      <article class="cta-panel">
        <div>
          <p class="eyebrow">Need a Tailored Supply Program?</p>
          <h2>Get Expert Help With Vehicle Spares & Auto Essentials</h2>
          <p class="lead">Share your required spare parts, quantity, and timeline, and the Max Auto Retail (Max Hickey) team will guide you through practical supply options.</p>
        </div>
        <a class="btn" href="contact.html">Request Quote</a>
      </article>
    `,
    subscribe: `
      <div class="subscribe">
        <h2>Subscribe Today</h2>
        <p class="lead">Receive catalogue updates, new garment releases, and seasonal ordering reminders.</p>
        <form id="subscribeForm">
          <label for="subscribeEmail" class="sr-only">Email</label>
          <input id="subscribeEmail" name="email" type="email" placeholder="Enter your email" required />
          <button type="submit" class="btn">Subscribe</button>
        </form>
        <p id="subscribeMessage" aria-live="polite"></p>
      </div>
    `
  };

  document.querySelectorAll('[data-shared-block]').forEach((node) => {
    const key = node.getAttribute('data-shared-block');
    if (key && blocks[key]) {
      node.innerHTML = blocks[key];
    }
  });
})();
