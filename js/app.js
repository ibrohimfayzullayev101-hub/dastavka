(function () {
  const DATA = window.SEVERYANKA_DATA;
  const isSubPage = window.location.pathname.includes('/pages/');
  const rootPrefix = isSubPage ? '../' : '';
  const pagesPrefix = isSubPage ? '' : 'pages/';

  const Storage = {
    getCart: () => JSON.parse(localStorage.getItem('sev_cart') || '[]'),
    setCart: (cart) => {
      localStorage.setItem('sev_cart', JSON.stringify(cart));
      updateHeaderBadges();
    },
    getFavs: () => JSON.parse(localStorage.getItem('sev_favs') || '[]'),
    setFavs: (favs) => {
      localStorage.setItem('sev_favs', JSON.stringify(favs));
      updateHeaderBadges();
    },
    getUser: () => JSON.parse(localStorage.getItem('sev_user') || 'null'),
    setUser: (user) => localStorage.setItem('sev_user', JSON.stringify(user)),
    getOrders: () => JSON.parse(localStorage.getItem('sev_orders') || '[]'),
    addOrder: (order) => {
      const orders = Storage.getOrders();
      orders.unshift(order);
      localStorage.setItem('sev_orders', JSON.stringify(orders));
    }
  };

  window.SevApp = {
    addToCart(id) {
      const cart = Storage.getCart();
      const item = cart.find(i => i.id === id);
      if (item) item.qty += 1;
      else cart.push({ id, qty: 1 });
      Storage.setCart(cart);
      rerenderDynamicSections();
    },
    changeQty(id, delta) {
      let cart = Storage.getCart();
      const item = cart.find(i => i.id === id);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
      Storage.setCart(cart);
      rerenderDynamicSections();
    },
    removeFromCart(id) {
      const cart = Storage.getCart().filter(i => i.id !== id);
      Storage.setCart(cart);
      rerenderDynamicSections();
    },
    clearCart() {
      Storage.setCart([]);
      rerenderDynamicSections();
    },
    toggleFav(id) {
      let favs = Storage.getFavs();
      if (favs.includes(id)) favs = favs.filter(f => f !== id);
      else favs.push(id);
      Storage.setFavs(favs);
      rerenderDynamicSections();
    },
    formatPrice(val) {
      return Number(val).toFixed(2).replace('.', ',') + ' ₽';
    },
    imgPath(file) {
      return `${rootPrefix}images/${encodeURI(file)}`;
    },
    pageUrl(file) {
      return `${pagesPrefix}${file}`;
    },
    homeUrl() {
      return `${rootPrefix}index.html`;
    }
  };

  function renderLayoutChrome() {
    const user = Storage.getUser();
    const headerEl = document.getElementById('app-header');
    if (headerEl) {
      headerEl.innerHTML = `
        <header class="header">
          <div class="container header__inner">
            <a href="${SevApp.homeUrl()}" class="logo" aria-label="Северянка">
              <img src="${SevApp.imgPath('logo (1).png')}" alt="Северянка">
            </a>

            <button class="catalog-btn" id="catalogToggleBtn" type="button">
              <span>☰ Каталог</span>
            </button>

            <div class="search-box">
              <input type="search" id="globalSearchInput" placeholder="Найти товар в Северянке..." autocomplete="off">
              <button type="button" id="globalSearchBtn" title="Найти">🔍</button>
              <div class="search-dropdown" id="searchDropdown"></div>
            </div>

            <nav class="header__actions">
              <a href="${SevApp.pageUrl('избраное.html')}" class="header__action">
                <span>♡</span>
                <span>Избранное</span>
                <span class="badge" id="favBadge">0</span>
              </a>
              <a href="${SevApp.pageUrl('все-продукты.html')}" class="header__action">
                <span>📦</span>
                <span>Все товары</span>
              </a>
              <a href="${SevApp.pageUrl('корзина.html')}" class="header__action">
                <span>🛒</span>
                <span>Корзина</span>
                <span class="badge" id="cartBadge">0</span>
              </a>
              <a href="${SevApp.pageUrl('главная-авториция.html')}" class="user-pill">
                <span class="user-pill__avatar">${user ? user.name[0].toUpperCase() : '👤'}</span>
                <span>${user ? user.name : 'Войти'}</span>
              </a>
            </nav>
          </div>

          <div class="mega-menu" id="megaMenu">
            <div class="container">
              <div class="mega-menu__grid">
                ${DATA.categories.map(cat => `
                  <a href="${SevApp.pageUrl('каталог2.html')}?cat=${cat.id}" class="mega-menu__item">
                    <img src="${SevApp.imgPath(cat.image)}" alt="${cat.name}">
                    <span>${cat.name}</span>
                  </a>
                `).join('')}
              </div>
            </div>
          </div>
        </header>

        <nav class="mobile-nav">
          <a href="${SevApp.homeUrl()}"><span>🏠</span>Главная</a>
          <a href="${SevApp.pageUrl('каталог.html')}"><span>☰</span>Каталог</a>
          <a href="${SevApp.pageUrl('избраное.html')}"><span>♡</span>Избранное<span class="badge" id="favBadgeMobile">0</span></a>
          <a href="${SevApp.pageUrl('корзина.html')}"><span>🛒</span>Корзина<span class="badge" id="cartBadgeMobile">0</span></a>
          <a href="${SevApp.pageUrl('главная-авториция.html')}"><span>👤</span>${user ? user.name : 'Профиль'}</a>
        </nav>
      `;
    }

    const footerEl = document.getElementById('app-footer');
    if (footerEl) {
      footerEl.innerHTML = `
        <footer class="footer">
          <div class="container footer__inner">
            <a href="${SevApp.homeUrl()}" class="logo">
              <img src="${SevApp.imgPath('logo (1).png')}" alt="Северянка">
            </a>
            <div class="footer__links">
              <a href="${SevApp.pageUrl('о-нас.html')}">О компании</a>
              <a href="${SevApp.pageUrl('контакты.html')}">Контакты</a>
              <a href="${SevApp.pageUrl('вакансия.html')}">Вакансии</a>
              <a href="${SevApp.pageUrl('статьи.html')}">Статьи</a>
              <a href="${SevApp.pageUrl('каталог.html')}">Каталог</a>
            </div>
            <div>
              <strong>📞 8 800 777 33 33</strong>
              <div style="font-size:12px;color:#8F8F8F;">Доставка продуктов ежедневно 08:00–23:00</div>
            </div>
          </div>
        </footer>
      `;
    }

    bindHeaderEvents();
    updateHeaderBadges();
  }

  function bindHeaderEvents() {
    const toggleBtn = document.getElementById('catalogToggleBtn');
    const megaMenu = document.getElementById('megaMenu');
    if (toggleBtn && megaMenu) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        megaMenu.classList.toggle('open');
      });
      document.addEventListener('click', (e) => {
        if (!megaMenu.contains(e.target) && e.target !== toggleBtn) {
          megaMenu.classList.remove('open');
        }
      });
    }

    const searchInput = document.getElementById('globalSearchInput');
    const searchBtn = document.getElementById('globalSearchBtn');
    const dropdown = document.getElementById('searchDropdown');
    if (searchInput && dropdown) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          dropdown.classList.remove('open');
          return;
        }
        const found = DATA.products.filter(p => p.title.toLowerCase().includes(q)).slice(0, 6);
        if (!found.length) {
          dropdown.innerHTML = `<div style="padding:14px;color:#8F8F8F;">Ничего не найдено по запросу «${searchInput.value}»</div>`;
        } else {
          dropdown.innerHTML = found.map(p => `
            <a href="${SevApp.pageUrl('товар.html')}?id=${p.id}" class="search-dropdown__item">
              <img src="${SevApp.imgPath(p.image)}" alt="${p.title}">
              <div style="flex:1;">
                <div style="font-size:14px;font-weight:500;">${p.title}</div>
                <div style="font-size:13px;color:#FF6633;font-weight:700;">${SevApp.formatPrice(p.cardPrice)}</div>
              </div>
            </a>
          `).join('');
        }
        dropdown.classList.add('open');
      });

      const goSearch = () => {
        const q = encodeURIComponent(searchInput.value.trim());
        window.location.href = `${SevApp.pageUrl('все-продукты.html')}?q=${q}`;
      };

      searchBtn?.addEventListener('click', goSearch);
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') goSearch();
      });
    }
  }

  function updateHeaderBadges() {
    const cartCount = Storage.getCart().reduce((s, i) => s + i.qty, 0);
    const favCount = Storage.getFavs().length;
    ['cartBadge', 'cartBadgeMobile'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = cartCount;
    });
    ['favBadge', 'favBadgeMobile'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = favCount;
    });
  }

  window.renderProductCard = function (product) {
    const cart = Storage.getCart();
    const favs = Storage.getFavs();
    const inCart = cart.find(i => i.id === product.id);
    const isFav = favs.includes(product.id);

    return `
      <article class="product-card">
        <div class="product-card__media">
          <a href="${SevApp.pageUrl('товар.html')}?id=${product.id}">
            <img src="${SevApp.imgPath(product.image)}" alt="${product.title}" loading="lazy">
          </a>
          ${product.discount ? `<span class="product-card__discount">-${product.discount}%</span>` : ''}
          <button class="fav-btn ${isFav ? 'active' : ''}" type="button" onclick="SevApp.toggleFav(${product.id})" title="В избранное">
            ${isFav ? '♥' : '♡'}
          </button>
        </div>
        <div class="product-card__body">
          <div class="product-card__prices">
            <div class="price-card">${SevApp.formatPrice(product.cardPrice)}<span>С картой</span></div>
            <div class="price-regular">${SevApp.formatPrice(product.price)}<span>Обычная</span></div>
          </div>
          <a href="${SevApp.pageUrl('товар.html')}?id=${product.id}" class="product-card__title">${product.title}</a>
          <div class="product-card__rating">★★★★★ <span style="color:#8F8F8F;">(${product.reviews})</span></div>
          ${inCart ? `
            <div class="qty-control">
              <button type="button" onclick="SevApp.changeQty(${product.id}, -1)">−</button>
              <strong>${inCart.qty} шт</strong>
              <button type="button" onclick="SevApp.changeQty(${product.id}, 1)">+</button>
            </div>
          ` : `
            <button class="btn-cart" type="button" onclick="SevApp.addToCart(${product.id})">В корзину</button>
          `}
        </div>
      </article>
    `;
  };

  function rerenderDynamicSections() {
    if (typeof window.onSevStateChange === 'function') {
      window.onSevStateChange();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderLayoutChrome();
    rerenderDynamicSections();
  });
})();