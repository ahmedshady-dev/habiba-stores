// HTML for every page of the storefront.
//
// The build script renders these once from the database into public/, so the
// live site is plain HTML: fast, and it works on any static host. The same
// templates are used by the Express server for the 404 page.

const esc = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const money = (value) => `EGP ${Number(value).toLocaleString('en-EG')}`;

// Bumped by the build with a hash of the CSS and JS, so a redeploy is picked up
// even though the file names stay the same.
const assets = { version: '1' };
export function setAssetVersion(version) {
  assets.version = version;
}

const ICONS = {
  arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrowUp: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  chevron: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  cart: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg>',
  search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  truck: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z"/><circle cx="6" cy="18.5" r="1.4"/><circle cx="17" cy="18.5" r="1.4"/></svg>',
  leaf: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 20c0-8 5-14 16-16 0 11-6 16-16 16z"/><path d="M4 20c4-4 7-6 11-8"/></svg>',
  ruler: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 15 12-12 6 6-12 12z"/><path d="M7 11h2M10 8h2M13 5h2"/></svg>',
};

function demoBanner() {
  return `
  <div class="demo-banner" role="note">
    <p><strong>Demo site.</strong> Habiba Stores is a student portfolio project by Ahmed Shady, not a real shop. The products, the prices and the delivery terms are sample data, and no order is placed or delivered.</p>
  </div>`;
}

function header(categories, active) {
  const links = categories
    .map(
      (category) => `
          <a href="/category/${esc(category.slug)}.html">
            ${esc(category.name)}
            <span>${esc(category.product_count)}</span>
          </a>`
    )
    .join('');

  return `
  <header class="site-header" data-header>
    <div class="wrap header-inner">
      <a class="brand" href="/" aria-label="Habiba Stores, home">
        <span>Habiba</span><span class="brand-sub">Stores</span>
      </a>

      <nav class="nav" aria-label="Main">
        <a href="/shop.html"${active === 'shop' ? ' aria-current="page"' : ''}>Shop</a>
        <div class="nav-drop" data-drop>
          <button type="button" aria-expanded="false" aria-haspopup="true">
            Categories ${ICONS.chevron}
          </button>
          <div class="drop-panel">${links}
          </div>
        </div>
        <a href="/about.html"${active === 'about' ? ' aria-current="page"' : ''}>About</a>
      </nav>

      <div class="header-actions">
        <a class="cart-button" href="/cart.html">
          ${ICONS.cart}
          <span class="cart-button__label">Cart</span>
          <span class="cart-count" data-cart-count>0</span>
        </a>
        <button class="menu-toggle" type="button" data-menu-toggle aria-label="Open menu" aria-expanded="false">
          <span></span>
        </button>
      </div>
    </div>
  </header>

  <div class="mobile-menu" data-mobile-menu aria-hidden="true">
    <button class="mobile-menu__close" type="button" data-menu-close aria-label="Close menu">&times;</button>
    <a href="/shop.html">Shop all</a>
    ${categories.map((c) => `<a href="/category/${esc(c.slug)}.html">${esc(c.name)}</a>`).join('\n    ')}
    <a href="/about.html">About the store</a>
    <a href="/cart.html">Cart</a>
  </div>`;
}

function footer(categories, store) {
  return `
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-top">
        <div class="footer-brand">
          <span class="footer-wordmark">Habiba Stores</span>
          <p>${esc(store.tagline)}</p>
          <p class="footer-meta">${esc(store.city)} &middot; ${esc(store.country)}<br>Managed by ${esc(store.manager)}</p>
        </div>

        <div class="footer-col">
          <h3>Shop</h3>
          <ul>
            ${categories.map((c) => `<li><a href="/category/${esc(c.slug)}.html">${esc(c.name)}</a></li>`).join('\n            ')}
          </ul>
        </div>

        <div class="footer-col">
          <h3>Store</h3>
          <ul>
            <li><a href="/about.html">About</a></li>
            <li><a href="/shop.html">Everything</a></li>
            <li><a href="/cart.html">Cart</a></li>
            <li><a href="${esc(store.portfolio)}" target="_blank" rel="noopener">Portfolio ${ICONS.arrowUp}</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Delivery</h3>
          <ul>
            <li>Flat ${money(store.shipping)} inside Egypt</li>
            <li>Free over ${money(store.freeShippingOver)}</li>
            <li>Curtains made to measure</li>
            <li>Sample terms, no real delivery</li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} Habiba Stores &middot; a student portfolio project by Ahmed Shady, not a real shop: orders are not placed or processed.</p>
        <p>Site by <a href="${esc(store.portfolio)}" target="_blank" rel="noopener">Ahmed Shady</a></p>
      </div>
    </div>
  </footer>

  <div class="toast" data-toast role="status" aria-live="polite"></div>`;
}

export function layout({ title, description, content, categories, store, active = '', script = '', bodyClass = '', jsonLd = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#f5efe4">
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/style.css?v=${assets.version}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Habiba Stores">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="/assets/img/og.jpg">
  <script>document.documentElement.classList.add('js')</script>
  ${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body class="${esc(bodyClass)}">
  <a class="skip-link" href="#main">Skip to content</a>
  ${header(categories, active)}
  ${demoBanner()}

  <main id="main">
${content}
  </main>

  ${footer(categories, store)}
  <script src="/assets/js/store.js?v=${assets.version}" defer></script>
  ${script ? `<script src="${script}?v=${assets.version}" defer></script>` : ''}
</body>
</html>
`;
}

// ------------------------------------------------------------------ pieces

export function productCard(product, index = 0) {
  const firstSize = String(product.sizes || '').split(',')[0].trim();
  const badge = product.badge
    ? `<span class="card-badge${product.badge === 'Sale' ? ' card-badge--sale' : ''}">${esc(product.badge)}</span>`
    : product.compare_at
      ? '<span class="card-badge card-badge--sale">Sale</span>'
      : '';

  return `
        <article class="card" data-reveal style="--d:${Math.min(index, 6) * 70}ms"
          data-slug="${esc(product.slug)}" data-name="${esc(product.name)}"
          data-category="${esc(product.category_name)}" data-price="${product.price}" data-order="${index}">
          <a class="card-media" href="/product/${esc(product.slug)}.html">
            <img src="/assets/img/products/${esc(product.slug)}.webp" alt="${esc(product.name)}" width="900" height="1125" loading="lazy" decoding="async">
            ${badge}
          </a>
          <div class="card-body">
            <p class="card-cat">${esc(product.category_name)}</p>
            <h3 class="card-name" dir="auto"><a href="/product/${esc(product.slug)}.html">${esc(product.name)}</a></h3>
            <p class="card-price">${money(product.price)}${
              product.compare_at ? ` <s>${money(product.compare_at)}</s>` : ''
            }</p>
            <button class="card-add" type="button" data-add-to-cart
              data-slug="${esc(product.slug)}"
              data-name="${esc(product.name)}"
              data-price="${product.price}"
              data-size="${esc(firstSize)}"
              data-image="/assets/img/products/${esc(product.slug)}.webp">
              Add to cart ${ICONS.arrow}
            </button>
          </div>
        </article>`;
}

export function productGrid(products) {
  return `<div class="grid-products">
${products.map((product, i) => productCard(product, i)).join('\n')}
      </div>`;
}

function tile(category, index) {
  return `
        <a class="tile" href="/category/${esc(category.slug)}.html" data-reveal style="--d:${index * 60}ms">
          <img src="/assets/img/categories/${esc(category.slug)}.webp" alt="${esc(category.name)} at Habiba Stores" width="900" height="1125" loading="lazy" decoding="async">
          <div class="tile-body">
            <h3>${esc(category.name)}</h3>
            <p>${esc(category.tagline)}</p>
            <span class="tile-link">Shop ${esc(category.product_count)} pieces ${ICONS.arrow}</span>
          </div>
        </a>`;
}

function marquee() {
  const items = [
    'Seven categories',
    'Twenty-eight sample pieces',
    'Arabic product names',
    'Prices are placeholders',
    'Built with Express and SQLite',
  ];
  const run = `<span>${items.map((item) => `${esc(item)} <i></i>`).join(' ')}</span>`;
  return `
  <div class="marquee" aria-hidden="true">
    <div class="marquee-track">${run}${run}</div>
  </div>`;
}

// ------------------------------------------------------------------- pages

export function homePage({ categories, featured, store }) {
  const featuredGrid = productGrid(featured.slice(0, 8));
  const story = featured.find((p) => p.slug === 'layla-sateen-sheet-set') || featured[0];

  const content = `
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Furniture &amp; home textiles &middot; Tanta</p>
        <h1>Home,<br><em>made warm.</em></h1>
        <p class="lede">Cotton, linen and wool, warm colour and rooms set up to be lived in. A sample storefront for a furniture and home-textiles shop in Tanta: a catalogue, a cart, and a database behind them.</p>
        <div class="hero-actions">
          <a class="btn" href="/shop.html"><span>Shop the collection</span></a>
          <a class="btn btn--ghost" href="/about.html"><span>Our story</span></a>
        </div>
        <div class="hero-meta">
          <span>${ICONS.truck} Free delivery over ${money(store.freeShippingOver)}</span>
          <span>${ICONS.ruler} Curtains made to measure</span>
          <span>${ICONS.leaf} Natural fibres</span>
        </div>
      </div>
      <div class="hero-media">
        <img src="/assets/img/hero-home.webp" alt="A warm sitting room with a sofa, cushions and a rug from Habiba Stores" width="1900" height="1250" fetchpriority="high">
        <a class="hero-tag" href="/product/${esc(story.slug)}.html">
          <span>In this room</span>
          <strong dir="auto">${esc(story.name)}</strong>
          ${ICONS.arrow}
        </a>
      </div>
    </section>

    ${marquee()}

    <section class="section" id="categories">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div>
            <p class="eyebrow">Shop by category</p>
            <h2>Everything a house needs, kept apart.</h2>
          </div>
          <div class="section-head__aside">
            <a class="link-arrow" href="/shop.html">Shop everything ${ICONS.arrow}</a>
          </div>
        </div>
        <div class="mosaic">
${categories.map((category, i) => tile(category, i)).join('\n')}
        </div>
      </div>
    </section>

    <section class="section section--paper">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div>
            <p class="eyebrow">Picked this month</p>
            <h2>The pieces we keep pointing at.</h2>
          </div>
          <div class="section-head__aside">
            <a class="link-arrow" href="/shop.html">All pieces ${ICONS.arrow}</a>
          </div>
        </div>
        ${featuredGrid}
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="values">
          <div class="value" data-reveal>
            <span class="value-num">01</span>
            <h3>Seven categories, one catalogue</h3>
            <p>Towels, bed sheets, cushions, curtains, sofas, rugs and table linen, with Arabic product names and English copy. Every piece has its own page with sizes, material notes and care notes.</p>
          </div>
          <div class="value" data-reveal style="--d:90ms">
            <span class="value-num">02</span>
            <h3>Prices are sample data</h3>
            <p>The prices, the flat delivery fee and the free-delivery threshold are placeholder numbers written for this demo. Nothing is charged, nothing ships, and no order is fulfilled.</p>
          </div>
          <div class="value" data-reveal style="--d:180ms">
            <span class="value-num">03</span>
            <h3>A cart with a database behind it</h3>
            <p>The cart posts to an Express API that prices the order from SQLite and checks stock. On this public static build it falls back to a preview kept in your browser.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--paper">
      <div class="wrap">
        <div class="story">
          <div class="story-media" data-reveal>
            <img src="/assets/img/hero-about.webp" alt="A window seat with linen cushions and sheer curtains" width="1500" height="1100" loading="lazy">
          </div>
          <div class="story-copy" data-reveal style="--d:120ms">
            <p class="eyebrow">About this demo</p>
            <h2>A storefront, built to be looked at.</h2>
            <p>Habiba Stores is a made-up shop. The name, the manager credit and the seven Arabic category names are the facts the brief gave; the rest of the words on these pages are sample copy, written to show how a real storefront would read.</p>
            <p>What is real is the build: pages generated from a SQLite catalogue, a cart that talks to an Express API, and photography from Unsplash standing in for product shots.</p>
            <div class="story-signature">
              <div>
                <strong>${esc(store.manager)}</strong>
                <span>Manager, Habiba Stores</span>
              </div>
            </div>
            <div>
              <a class="link-arrow" href="/about.html">Read more about the demo ${ICONS.arrow}</a>
            </div>
          </div>
        </div>
      </div>
    </section>

  `;

  return layout({
    title: 'Habiba Stores - furniture and home textiles in Tanta',
    description:
      'Habiba Stores: Egyptian cotton towels, bed sheets, cushions, curtains, sofas, rugs and table linen. Managed by Shady Eid, Tanta.',
    content,
    categories,
    store,
    active: 'home',
  });
}

export function shopPage({ categories, products, store }) {
  const content = `
    <section class="shop-hero">
      <img src="/assets/img/hero-shop.webp" alt="" width="1900" height="760" fetchpriority="high">
      <div class="wrap">
        <p class="eyebrow" style="color:var(--sand)">The whole shop</p>
        <h1>Every piece, in one place.</h1>
        <p>Filter by room, search by material, or sort by price. ${products.length} pieces in stock right now.</p>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        <div class="filters" data-shop-filters>
          <div class="chips">
            <a class="chip is-active" href="/shop.html">All</a>
            ${categories
              .map(
                (c) =>
                  `<a class="chip" href="/category/${esc(c.slug)}.html">${esc(c.name)} <span class="muted">${c.product_count}</span></a>`
              )
              .join('\n            ')}
          </div>
          <div class="filters-right">
            <label class="search">
              <span class="sr-only" hidden>Search products</span>
              ${ICONS.search}
              <input type="search" placeholder="Search the shop" data-search aria-label="Search products">
            </label>
            <select class="sort" data-sort aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
              <option value="name">Name, A to Z</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        <p class="result-count" data-result-count>${products.length} pieces</p>
        <div data-product-list>
          ${productGrid(products)}
        </div>
        <div class="empty" data-empty hidden>
          <h3>Nothing matches that yet.</h3>
          <p class="muted">Try a different word, or clear the search to see the whole shop.</p>
          <button class="btn btn--ghost" type="button" data-clear-search><span>Clear search</span></button>
        </div>
      </div>
    </section>`;

  return layout({
    title: 'Shop all - Habiba Stores',
    description: 'Every towel, sheet, cushion, curtain, sofa, rug and tablecloth in the Habiba Stores range.',
    content,
    categories,
    store,
    active: 'shop',
    script: '/assets/js/shop.js',
    bodyClass: 'hero-dark',
  });
}

export function categoryPage({ category, products, categories, store }) {
  const others = categories.filter((c) => c.slug !== category.slug);
  const content = `
    <section class="page-hero">
      <div class="wrap page-hero__grid">
        <div class="page-hero__copy">
          <nav class="crumbs" aria-label="Breadcrumb">
            <a href="/">Home</a> <span>/</span> <a href="/shop.html">Shop</a> <span>/</span> <span>${esc(category.name)}</span>
          </nav>
          <p class="eyebrow">${esc(category.tagline)}</p>
          <h1 dir="auto">${esc(category.name)}</h1>
          <p class="lede">${esc(category.intro)}</p>
          <div>
            <a class="link-arrow" href="/shop.html">Shop everything ${ICONS.arrow}</a>
          </div>
        </div>
        <div class="page-hero__media">
          <img src="/assets/img/categories/${esc(category.slug)}.webp" alt="${esc(category.name)} at Habiba Stores" width="900" height="1125" fetchpriority="high">
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        <p class="result-count">${products.length} pieces in ${esc(category.name)}</p>
        ${productGrid(products)}
      </div>
    </section>

    <section class="section section--tight section--paper">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div>
            <p class="eyebrow">Keep looking</p>
            <h2>The rest of the shop.</h2>
          </div>
        </div>
        <div class="chips">
          ${others.map((c) => `<a class="chip" href="/category/${esc(c.slug)}.html">${esc(c.name)}</a>`).join('\n          ')}
        </div>
      </div>
    </section>`;

  return layout({
    title: `${category.name} - Habiba Stores`,
    description: `${category.tagline}. ${category.intro}`,
    content,
    categories,
    store,
    active: 'shop',
  });
}

export function productPage({ product, related, categories, store }) {
  const sizes = String(product.sizes)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const firstSize = sizes[0];
  const save = product.compare_at ? product.compare_at - product.price : 0;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.summary,
    image: [`/assets/img/products/${product.slug}.webp`],
    brand: { '@type': 'Brand', name: 'Habiba Stores' },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'EGP',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  }).replaceAll('</', '<\\/');

  const content = `
    <section class="section section--tight" style="padding-top:clamp(6.5rem,11vw,9rem)">
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb" style="margin-bottom:2rem">
          <a href="/">Home</a> <span>/</span>
          <a href="/shop.html">Shop</a> <span>/</span>
          <a href="/category/${esc(product.category_slug)}.html">${esc(product.category_name)}</a> <span>/</span>
          <span>${esc(product.name)}</span>
        </nav>

        <div class="product">
          <div class="gallery">
            <div class="gallery-main">
              <img data-gallery-main src="/assets/img/products/${esc(product.slug)}.webp" alt="${esc(product.name)}" width="900" height="1125" fetchpriority="high">
            </div>
            <div class="gallery-thumbs">
              <img class="is-active" data-gallery-thumb src="/assets/img/products/${esc(product.slug)}.webp" alt="${esc(product.name)}, full view" width="900" height="1125" loading="lazy">
              <img data-gallery-thumb src="/assets/img/products/${esc(product.slug)}-detail.webp" alt="${esc(product.name)}, close up of the fabric" width="900" height="700" loading="lazy">
            </div>
          </div>

          <div class="product-info">
            <p class="eyebrow">${esc(product.category_name)}</p>
            <h1 dir="auto">${esc(product.name)}</h1>
            <div class="price-row">
              <span>${money(product.price)}</span>
              ${product.compare_at ? `<s>${money(product.compare_at)}</s><span class="save">Save ${money(save)}</span>` : ''}
            </div>
            <p>${esc(product.summary)}</p>

            <div>
              <p class="option-label">Size</p>
              <div class="options" data-options>
                ${sizes
                  .map(
                    (size, i) =>
                      `<button class="option${i === 0 ? ' is-active' : ''}" type="button" data-size-option="${esc(size)}">${esc(size)}</button>`
                  )
                  .join('\n                ')}
              </div>
            </div>

            <div class="buy-row">
              <div class="qty">
                <button type="button" data-qty-down aria-label="One less">&minus;</button>
                <input type="number" value="1" min="1" max="${product.stock}" data-qty aria-label="Quantity">
                <button type="button" data-qty-up aria-label="One more">+</button>
              </div>
              <button class="btn" type="button" data-add-to-cart
                data-slug="${esc(product.slug)}"
                data-name="${esc(product.name)}"
                data-price="${product.price}"
                data-size="${esc(firstSize)}"
                data-image="/assets/img/products/${esc(product.slug)}.webp"
                data-qty-source="[data-qty]">
                <span>Add to cart</span>
              </button>
            </div>

            <p class="stock-note">${
              product.stock > 0
                ? `<strong>In stock</strong> &middot; ${product.stock} left &middot; delivered in 2 to 5 days`
                : 'Out of stock right now'
            }</p>

            <div class="accordion">
              <details open>
                <summary>Details</summary>
                <p>${esc(product.description)}</p>
              </details>
              <details>
                <summary>Material &amp; care</summary>
                <p>${esc(product.material)}. ${esc(product.care)}.</p>
              </details>
              <details>
                <summary>Delivery &amp; returns</summary>
                <p>Flat ${money(store.shipping)} delivery anywhere in Egypt, free over ${money(
                  store.freeShippingOver
                )}. Made-to-measure curtains take 7 to 10 days. Fourteen days to return anything unused, in its packaging.</p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--paper">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div>
            <p class="eyebrow">Goes with</p>
            <h2>More from ${esc(product.category_name)}.</h2>
          </div>
          <div class="section-head__aside">
            <a class="link-arrow" href="/category/${esc(product.category_slug)}.html">All ${esc(product.category_name.toLowerCase())} ${ICONS.arrow}</a>
          </div>
        </div>
        ${productGrid(related)}
      </div>
    </section>`;

  return layout({
    title: `${product.name} - Habiba Stores`,
    description: product.summary,
    content,
    categories,
    store,
    active: 'shop',
    script: '/assets/js/product.js',
    jsonLd,
  });
}

export function aboutPage({ categories, store }) {
  const content = `
    <section class="page-hero">
      <div class="wrap page-hero__grid">
        <div class="page-hero__copy">
          <nav class="crumbs" aria-label="Breadcrumb">
            <a href="/">Home</a> <span>/</span> <span>About</span>
          </nav>
          <p class="eyebrow">About this demo</p>
          <h1>A small shop, built as a demo.</h1>
          <p class="lede">Habiba Stores is a sample furniture and home-textiles storefront for ${esc(store.city)}: seven categories, twenty-eight pieces, and the copy that goes with them. It is a portfolio project, not a trading shop.</p>
        </div>
        <div class="page-hero__media">
          <img src="/assets/img/hero-about.webp" alt="A window seat with linen cushions and sheer curtains" width="1500" height="1100" fetchpriority="high">
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        <div class="story">
          <div class="story-copy" data-reveal>
            <p class="eyebrow">What is real, and what is sample</p>
            <h2>Three facts, and a lot of sample copy.</h2>
            <p>The brief for this project gave three things: the store name, the manager's name, and the request for an English site with Arabic product names. Those are the only facts on the site.</p>
            <p>Everything else is written to show the shape of a real store: category pages, product pages with sizes and care notes, a cart, and an order book behind it. The products, the prices and the delivery terms are sample data.</p>
            <p>Nothing here is a quote from anyone, an offer, or a promise to sell or deliver. ${esc(
              store.manager
            )} is the manager credited in the brief; the shop, its stock and its history are invented for the demo.</p>
          </div>
          <div class="story-media" data-reveal style="--d:120ms">
            <img src="/assets/img/categories/towels.webp" alt="Folded towels on the shelves at Habiba Stores" width="900" height="1125" loading="lazy">
          </div>
        </div>
      </div>
    </section>

    <section class="section section--paper">
      <div class="wrap">
        <div class="values">
          <div class="value" data-reveal>
            <span class="value-num">01</span>
            <h3>What the catalogue holds</h3>
            <p>Towels, bed sheets, pillows and cushions, curtains, sofas and seating, rugs, and table linen. Seven categories, each on its own page, with material and care notes written out as sample copy.</p>
          </div>
          <div class="value" data-reveal style="--d:90ms">
            <span class="value-num">02</span>
            <h3>Delivery terms are placeholders</h3>
            <p>Flat ${money(store.shipping)} anywhere in Egypt and free over ${money(
              store.freeShippingOver
            )} are demo numbers, as are made-to-measure curtains and assembled furniture. No delivery is arranged and no order is taken.</p>
          </div>
          <div class="value" data-reveal style="--d:180ms">
            <span class="value-num">03</span>
            <h3>Who is credited</h3>
            <p>${esc(store.manager)} is the manager named in the brief. The shop itself, its stock and its history are sample copy, and the site is a student portfolio project.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <div>
            <p class="eyebrow">Behind the site</p>
            <h2>Built as a portfolio project.</h2>
            <p class="lede">Habiba Stores is a student project by Ahmed Shady, a computer science student at the Egyptian Chinese University. The storefront, the API and the database are all in one repository.</p>
          </div>
          <div class="section-head__aside">
            <a class="link-arrow" href="${esc(store.portfolio)}" target="_blank" rel="noopener">Ahmed's portfolio ${ICONS.arrowUp}</a>
          </div>
        </div>
        <div class="values" style="border-top:0;padding-top:0">
          <div class="value">
            <h3>Front end</h3>
            <p>HTML, CSS and plain JavaScript. Pages are generated from the database, the cart lives in the browser, and the whole site works without a framework.</p>
          </div>
          <div class="value">
            <h3>Back end</h3>
            <p>An Express API that prices every order from the database, checks stock, and stores the order in SQLite. No price comes from the browser.</p>
          </div>
          <div class="value">
            <h3>Design</h3>
            <p>Fraunces and Manrope, a warm cream and clay palette, and motion that stays out of the way: scroll reveals, slow image zooms, one marquee.</p>
          </div>
        </div>
      </div>
    </section>`;

  return layout({
    title: 'About - Habiba Stores',
    description: 'Habiba Stores, Tanta: a small furniture and home-textiles shop managed by Shady Eid.',
    content,
    categories,
    store,
    active: 'about',
  });
}

export function cartPage({ categories, store }) {
  const content = `
    <section class="page-head">
      <div class="wrap page-head__inner">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="/">Home</a> <span>/</span> <span>Cart</span>
        </nav>
        <h1>Your cart</h1>
        <p class="lede">This is a demo checkout. No order is placed, nothing is charged and nothing is delivered: the form and the totals show how a cart would talk to the store's database.</p>
      </div>
    </section>

    <section class="section section--tight" style="padding-top:0">
      <div class="wrap">
        <div data-cart-root>
          <div class="empty" data-cart-empty hidden>
            <h3>Your cart is empty.</h3>
            <p class="muted">Start with the towels. Everyone starts with the towels.</p>
            <a class="btn" href="/shop.html"><span>Shop the collection</span></a>
          </div>

          <div class="cart-layout" data-cart-body hidden>
            <div>
              <div class="cart-list" data-cart-list></div>

              <form class="checkout-form" data-checkout novalidate>
                <p class="eyebrow">Delivery details</p>
                <h2 style="font-size:var(--step-2);margin-bottom:1.25rem">Where is it going?</h2>
                <p class="notice" style="margin-bottom:1.75rem"><strong>Demo checkout.</strong> Submitting this form places no order and takes no payment. The prices and the delivery fee are sample data.</p>
                <div class="field-row">
                  <div class="field">
                    <label for="customer_name">Full name</label>
                    <input id="customer_name" name="customer_name" autocomplete="name" required>
                  </div>
                  <div class="field">
                    <label for="phone">Phone</label>
                    <input id="phone" name="phone" type="tel" autocomplete="tel" placeholder="01xxxxxxxxx" required>
                  </div>
                </div>
                <div class="field-row">
                  <div class="field">
                    <label for="city">City</label>
                    <input id="city" name="city" autocomplete="address-level2" required>
                  </div>
                  <div class="field">
                    <label for="email">Email (optional)</label>
                    <input id="email" name="email" type="email" autocomplete="email">
                  </div>
                </div>
                <div class="field">
                  <label for="address">Address</label>
                  <input id="address" name="address" autocomplete="street-address" placeholder="Street, building, floor" required>
                </div>
                <div class="field">
                  <label for="notes">Anything we should know? (optional)</label>
                  <textarea id="notes" name="notes" placeholder="Landmark, delivery time, curtain measurements..."></textarea>
                </div>
                <p class="notice" data-demo-note hidden></p>
                <button class="btn btn--block" type="submit" data-checkout-submit><span>Place the order</span></button>
                <p class="summary-note">Nothing is charged and nothing is sent: this is a demo of a checkout, not a live order.</p>
              </form>
            </div>

            <aside class="summary">
              <h2>Order summary</h2>
              <div class="summary-row"><span>Subtotal</span><span data-summary-subtotal>EGP 0</span></div>
              <div class="summary-row"><span>Delivery</span><span data-summary-shipping>EGP 0</span></div>
              <div class="summary-row summary-row--total"><span>Total</span><span data-summary-total>EGP 0</span></div>
              <p class="summary-note" data-shipping-note></p>
            </aside>
          </div>

          <div class="order-confirm" data-order-confirm hidden>
            <p class="eyebrow">Demo checkout</p>
            <h2>Preview only. No order was placed.</h2>
            <p class="code" data-order-code>HS-000000</p>
            <p class="muted" data-order-message></p>
            <a class="btn btn--ghost" href="/shop.html"><span>Keep shopping</span></a>
          </div>
        </div>
      </div>
    </section>`;

  return layout({
    title: 'Cart - Habiba Stores',
    description: 'Your Habiba Stores cart and delivery details.',
    content,
    categories,
    store,
    active: 'cart',
    script: '/assets/js/cart.js',
  });
}

export function adminPage({ categories, store }) {
  const content = `
    <section class="page-head">
      <div class="wrap page-head__inner">
        <p class="eyebrow">Store room</p>
        <h1>Orders</h1>
        <p class="lede">The orders the API has stored, newest first. This page talks to the Express server, so it works when the site is running with <code>npm start</code>.</p>
      </div>
    </section>

    <section class="section section--tight" style="padding-top:0">
      <div class="wrap">
        <div class="admin-bar">
          <div class="field">
            <label for="admin_key">Admin key</label>
            <input id="admin_key" type="password" placeholder="from .env or the default" autocomplete="off">
          </div>
          <button class="btn" type="button" data-load-orders><span>Load orders</span></button>
        </div>
        <p class="notice" data-admin-note hidden></p>
        <div data-orders-root></div>
      </div>
    </section>`;

  return layout({
    title: 'Orders - Habiba Stores',
    description: 'Order list for the store.',
    content,
    categories,
    store,
    active: 'admin',
    script: '/assets/js/admin.js',
    bodyClass: 'admin',
  });
}

export function notFoundPage({ categories, store }) {
  const content = `
    <section class="page-head">
      <div class="wrap page-head__inner">
        <p class="eyebrow">404</p>
        <h1>That page has been sold.</h1>
        <p class="lede">The link is broken or the piece has left the shop. The rest of the range is still here.</p>
        <div><a class="btn" href="/shop.html"><span>Back to the shop</span></a></div>
      </div>
    </section>`;

  return layout({
    title: 'Page not found - Habiba Stores',
    description: 'That page could not be found.',
    content,
    categories,
    store,
  });
}

export { money, esc };
