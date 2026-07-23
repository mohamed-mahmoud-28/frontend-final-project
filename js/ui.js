/* ===========================
   Header Navigation
   Builds the main site header with search, cart, and auth links
=========================== */

function renderHeader(activePage) {
  const user = getCurrentUser();
  let isAdminUser = false;

  if (user && user.role === 'admin') {
    isAdminUser = true;
  }

  let authLinks = '';

  if (user) {
    const avatarSrc = getUserAvatar(user);
    const avatarHtml = '<img src="' + avatarSrc + '" alt="' + escapeHtml(user.name) + ' avatar" class="size-5 rounded-full object-cover">';

    authLinks =
      '<a href="profile.html" class="hidden sm:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors" aria-label="Profile">' +
      avatarHtml +
      '<span>' + escapeHtml(user.name.split(' ')[0]) + '</span>' +
      '</a>' +
      '<button id="logout-btn" class="hidden sm:block text-sm font-medium text-gray-500 hover:text-red-500 transition-colors">Logout</button>';
  } else {
    authLinks =
      '<a href="login.html" class="hidden sm:flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors">' +
      '<span class="material-symbols-outlined text-[20px]">login</span> Login</a>' +
      '<a href="register.html" class="hidden sm:block text-sm font-medium bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors">Register</a>';
  }

  let adminLink = '';
  if (isAdminUser) {
    adminLink =
      '<a href="dashboard.html" class="hidden lg:flex items-center gap-2 text-sm font-semibold text-primary px-3 py-2 rounded-lg hover:bg-primary/10 transition-colors">' +
      '<span class="material-symbols-outlined text-[20px]">dashboard</span> Admin</a>';
  }

  const navItems = [
    { href: 'index.html', label: 'Home', id: 'home' },
    { href: 'products.html', label: 'Products', id: 'products' },
    { href: 'about.html', label: 'About', id: 'about' },
    { href: 'contact.html', label: 'Contact', id: 'contact' }
  ];

  let navHtml = '';
  navItems.forEach(function (item) {
    let linkClass = 'text-gray-600 dark:text-gray-400 hover:text-primary transition-colors text-sm font-medium whitespace-nowrap';

    if (activePage === item.id) {
      linkClass = 'text-primary border-b-2 border-primary pb-3 -mb-3 text-sm font-medium whitespace-nowrap';
    }

    navHtml += '<a href="' + item.href + '" class="' + linkClass + '">' + item.label + '</a>';
  });

  return '<header class="sticky top-0 z-50 bg-white dark:bg-[#1a242f] border-b border-gray-200 dark:border-gray-800">' +
    '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
    '<div class="flex items-center justify-between h-16 gap-4">' +
    '<a href="index.html" class="flex items-center gap-2 shrink-0" aria-label="' + SITE.name + ' Home">' +
    '<div class="size-8 bg-primary rounded-lg flex items-center justify-center text-white">' +
    '<span class="material-symbols-outlined">shopping_bag</span></div>' +
    '<span class="text-xl font-bold tracking-tight">' + SITE.name + '</span></a>' +
    '<form id="header-search-form" class="flex-1 max-w-2xl hidden md:block" role="search">' +
    '<div class="relative group">' +
    '<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary">' +
    '<span class="material-symbols-outlined text-[20px]">search</span></div>' +
    '<input id="header-search" class="block w-full pl-10 pr-3 py-2 border-none bg-background-light dark:bg-background-dark rounded-lg focus:ring-2 focus:ring-primary text-sm transition-all" ' +
    'placeholder="Search products..." type="search" aria-label="Search products"></div></form>' +
    '<div class="flex items-center gap-2 sm:gap-3">' +
    adminLink +
    '<a href="favorites.html" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 relative" aria-label="Favorites">' +
    '<span class="material-symbols-outlined">favorite</span>' +
    '<span id="favorites-badge" class="absolute top-1 right-1 size-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full font-bold hidden">0</span></a>' +
    '<a href="cart.html" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 relative" aria-label="Shopping cart">' +
    '<span class="material-symbols-outlined">shopping_cart</span>' +
    '<span id="cart-badge" class="absolute top-1 right-1 size-4 bg-primary text-white text-[10px] flex items-center justify-center rounded-full font-bold hidden">0</span></a>' +
    authLinks +
    '<button id="mobile-menu-btn" class="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Open menu" aria-expanded="false">' +
    '<span class="material-symbols-outlined">menu</span></button>' +
    '</div></div></div>' +
    '<nav class="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#1a242f]" aria-label="Main navigation">' +
    '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto">' +
    '<div class="flex items-center gap-6 sm:gap-8 py-3">' + navHtml + '</div></div></nav>' +
    '<div id="mobile-menu" class="hidden md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#1a242f] px-4 py-4 space-y-3">' +
    '<a href="login.html" class="block text-sm font-medium sm:hidden">Login</a>' +
    '<a href="register.html" class="block text-sm font-medium sm:hidden">Register</a>' +
    '<a href="profile.html" class="block text-sm font-medium sm:hidden">Profile</a>' +
    '</div></header>';
}

/* ===========================
   Site Footer
   Shared footer with links and contact details
=========================== */

function renderFooter() {
  return '<footer class="bg-gray-900 text-white pt-16 pb-8" role="contentinfo">' +
    '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
    '<div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">' +
    '<div><div class="flex items-center gap-2 mb-6">' +
    '<div class="size-8 bg-primary rounded-lg flex items-center justify-center text-white">' +
    '<span class="material-symbols-outlined">shopping_bag</span></div>' +
    '<span class="text-xl font-bold">' + SITE.name + '</span></div>' +
    '<p class="text-gray-400 text-sm leading-relaxed">Your one-stop destination for the latest in tech, fashion, and home essentials.</p></div>' +
    '<div><h2 class="font-bold mb-6 text-base">Quick Links</h2>' +
    '<ul class="space-y-3 text-sm text-gray-400">' +
    '<li><a href="products.html" class="hover:text-primary transition-colors">Shop All</a></li>' +
    '<li><a href="favorites.html" class="hover:text-primary transition-colors">Favorites</a></li>' +
    '<li><a href="cart.html" class="hover:text-primary transition-colors">Shopping Cart</a></li>' +
    '<li><a href="dashboard.html" class="hover:text-primary transition-colors">Admin Dashboard</a></li>' +
    '</ul></div>' +
    '<div><h2 class="font-bold mb-6 text-base">Customer Service</h2>' +
    '<ul class="space-y-3 text-sm text-gray-400">' +
    '<li><a href="about.html" class="hover:text-primary transition-colors">About Us</a></li>' +
    '<li><a href="contact.html" class="hover:text-primary transition-colors">Contact Us</a></li>' +
    '<li><a href="profile.html" class="hover:text-primary transition-colors">My Account</a></li>' +
    '</ul></div>' +
    '<div><h2 class="font-bold mb-6 text-base">Contact</h2>' +
    '<ul class="space-y-3 text-sm text-gray-400">' +
    '<li>' + SITE.email + '</li><li>' + SITE.phone + '</li>' +
    '<li>' + SITE.address + '</li></ul></div></div>' +
    '<div class="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">' +
    '<p>&copy; 2026 ' + SITE.name + '. All rights reserved.</p></div></div></footer>';
}

/* ===========================
   Layout Initialization
   Injects header and footer and wires shared page events
=========================== */

function initLayout(activePage) {
  const headerEl = document.getElementById('site-header');
  const footerEl = document.getElementById('site-footer');

  if (headerEl) {
    headerEl.innerHTML = renderHeader(activePage);
  }

  if (footerEl) {
    footerEl.innerHTML = renderFooter();
  }

  updateCartBadge();
  updateFavoritesBadge();

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  const searchForm = document.getElementById('header-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const query = document.getElementById('header-search').value.trim();
      let url = 'products.html';

      if (query) {
        url = 'products.html?q=' + encodeURIComponent(query);
      }

      window.location.href = url;
    });
  }

  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', function () {
      const isOpen = !mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');

      if (isOpen) {
        mobileBtn.setAttribute('aria-expanded', 'false');
      } else {
        mobileBtn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  hideLoader();
}

function showLoader() {
  if (document.getElementById('page-loader')) {
    return;
  }

  const loader = document.createElement('div');
  loader.id = 'page-loader';
  loader.className = 'page-loader';
  loader.innerHTML = '<div class="loader-spinner" role="status" aria-label="Loading"></div>';
  document.body.prepend(loader);
}

function hideLoader() {
  const loader = document.getElementById('page-loader');
  if (loader) {
    loader.classList.add('hidden');
    setTimeout(function () {
      loader.remove();
    }, 300);
  }
}

/* ===========================
   SEO Helpers
   Updates page title, meta tags, and structured data
=========================== */

function getSeoTags(page) {
  const pages = {
    home: {
      title: SITE.name + ' | Modern E-commerce Store',
      description: 'Shop the latest electronics, fashion, home decor, beauty, and sports products at ' + SITE.name + '. Free shipping on orders over $100.',
      keywords: 'online shopping, ecommerce, electronics, fashion, home decor, beauty, sports',
      path: '/'
    },
    products: {
      title: 'Products | ' + SITE.name,
      description: 'Browse our full catalog of products. Filter by category, price, and sort by popularity or price at ' + SITE.name + '.',
      keywords: 'products, shop, catalog, categories, filter, sort',
      path: '/products.html'
    },
    'product-details': {
      title: 'Product Details | ' + SITE.name,
      description: 'View product details, reviews, and add to cart at ' + SITE.name + '.',
      keywords: 'product details, reviews, add to cart',
      path: '/product-details.html'
    },
    about: {
      title: 'About Us | ' + SITE.name,
      description: 'Learn about ' + SITE.name + ' — our mission, values, and commitment to quality shopping experiences.',
      keywords: 'about us, company, mission, values',
      path: '/about.html'
    },
    contact: {
      title: 'Contact Us | ' + SITE.name,
      description: 'Get in touch with ' + SITE.name + '. We are here to help with orders, returns, and any questions.',
      keywords: 'contact, support, help, customer service',
      path: '/contact.html'
    },
    login: {
      title: 'Login | ' + SITE.name,
      description: 'Sign in to your ' + SITE.name + ' account to manage orders, favorites, and profile.',
      keywords: 'login, sign in, account',
      path: '/login.html'
    },
    register: {
      title: 'Register | ' + SITE.name,
      description: 'Create a new account at ' + SITE.name + ' and start shopping today.',
      keywords: 'register, sign up, create account',
      path: '/register.html'
    },
    profile: {
      title: 'My Profile | ' + SITE.name,
      description: 'Manage your profile, view order history, and update account settings at ' + SITE.name + '.',
      keywords: 'profile, account, orders, settings',
      path: '/profile.html'
    },
    cart: {
      title: 'Shopping Cart | ' + SITE.name,
      description: 'Review items in your shopping cart and proceed to checkout at ' + SITE.name + '.',
      keywords: 'cart, shopping cart, checkout',
      path: '/cart.html'
    },
    favorites: {
      title: 'Favorites | ' + SITE.name,
      description: 'View and manage your favorite products at ' + SITE.name + '.',
      keywords: 'favorites, wishlist, saved products',
      path: '/favorites.html'
    },
    dashboard: {
      title: 'Admin Dashboard | ' + SITE.name,
      description: 'Manage products, users, orders, and view statistics in the admin dashboard.',
      keywords: 'admin, dashboard, management',
      path: '/dashboard.html'
    },
    '404': {
      title: 'Page Not Found | ' + SITE.name,
      description: 'The page you are looking for does not exist.',
      keywords: '404, not found',
      path: '/404.html'
    }
  };

  if (pages[page]) {
    return pages[page];
  }

  return pages.home;
}

function injectSeo(page) {
  const seo = getSeoTags(page);
  const url = SITE.url + seo.path;

  document.title = seo.title;

  setMeta('description', seo.description);
  setMeta('keywords', seo.keywords);
  setMeta('og:title', seo.title, 'property');
  setMeta('og:description', seo.description, 'property');
  setMeta('og:url', url, 'property');
  setMeta('og:type', 'website', 'property');
  setMeta('og:site_name', SITE.name, 'property');
  setMeta('twitter:card', 'summary_large_image');
  setMeta('twitter:title', seo.title);
  setMeta('twitter:description', seo.description);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}

function setMeta(name, content, attr) {
  if (!attr) {
    attr = 'name';
  }

  let el = document.querySelector('meta[' + attr + '="' + name + '"]');
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function injectOrganizationSchema() {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
    email: SITE.email,
    telephone: SITE.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address
    }
  });
  document.head.appendChild(script);
}

function injectProductSchema(product) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: getProductImage(product),
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
    }
  });
  document.head.appendChild(script);
}

function injectWebPageSchema(name, description) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: name,
    description: description,
    url: window.location.href
  });
  document.head.appendChild(script);
}

function loadScripts(callback) {
  showLoader();
  if (callback) {
    callback();
  }
}
