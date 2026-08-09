/* ===========================
   API Integration Layer
   Connects the RetailStore UI to the DummyJSON free e-commerce API
=========================== */

const API_BASE_URL = 'https://dummyjson.com';
const API_SESSION_KEY = 'rs_api_session';

const API_CATEGORY_MAP = {
  'smartphones': 'Electronics',
  'laptops': 'Electronics',
  'home-decoration': 'Home & Living',
  'furniture': 'Home & Living',
  'groceries': 'Home & Living',
  'lighting': 'Home & Living',
  'tops': 'Fashion',
  'womens-dresses': 'Fashion',
  'womens-shoes': 'Fashion',
  'mens-shirts': 'Fashion',
  'mens-shoes': 'Fashion',
  'mens-watches': 'Fashion',
  'womens-watches': 'Fashion',
  'sunglasses': 'Fashion',
  'beauty': 'Beauty',
  'fragrances': 'Beauty',
  'skincare': 'Beauty',
  'sports-accessories': 'Sports',
  'automotive': 'Sports',
  'motorcycle': 'Sports'
};

function apiFetch(path, options) {
  const url = API_BASE_URL + path;
  const config = {
    credentials: 'include',
    ...options
  };

  config.headers = config.headers || {};

  try {
    var sessionToken = apiGetSessionToken();
    if (sessionToken) {
      config.headers['Authorization'] = 'Bearer ' + sessionToken;
    }
  } catch (error) {
    // Ignore if auth helper is not loaded yet.
  }

  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
    config.headers['Content-Type'] = 'application/json';
  }

  return fetch(url, config).then(async function (response) {
    const contentType = response.headers.get('content-type') || '';
    let data = null;

    if (contentType.includes('application/json')) {
      data = await response.json();
    }

    if (!response.ok) {
      const message = (data && (data.message || data.error)) ? (data.message || data.error) : 'Server request failed.';
      throw new Error(message);
    }

    return data;
  });
}

function saveApiSession(session) {
  try {
    setData(API_SESSION_KEY, session);
  } catch (error) {
    console.error('Failed to save API session.', error);
  }
}

function getApiSession() {
  return getData(API_SESSION_KEY);
}

function clearApiSession() {
  localStorage.removeItem(API_SESSION_KEY);
}

function formatApiAddress(address) {
  if (!address) {
    return '';
  }

  if (typeof address === 'string') {
    return address;
  }

  return [address.address, address.city, address.state, address.postalCode, address.country].filter(Boolean).join(', ');
}

function generateApiUsername(name, email) {
  let base = '';

  if (name) {
    base = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  if (!base && email) {
    base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  if (!base) {
    base = 'user';
  }

  base = base.slice(0, 12);
  base += Math.floor(Math.random() * 9000 + 1000);
  return base;
}

function normalizeApiUser(data) {
  if (!data) {
    return null;
  }

  const firstName = data.firstName || data.username || data.name || '';
  const lastName = data.lastName || '';
  const name = [firstName, lastName].filter(Boolean).join(' ').trim() || data.email || 'RetailStore User';

  return {
    id: String(data.id || ''),
    name: name,
    email: data.email || '',
    role: data.role || 'user',
    status: 'active',
    phone: data.phone || '',
    address: formatApiAddress(data.address),
    avatar: data.image || data.thumbnail || '',
    createdAt: data.birthDate ? new Date(data.birthDate).toISOString() : new Date().toISOString(),
    lastLogin: new Date().toISOString()
  };
}

function mapApiCategory(category) {
  if (!category) {
    return 'Other';
  }

  const key = category.toString().toLowerCase();
  if (API_CATEGORY_MAP[key]) {
    return API_CATEGORY_MAP[key];
  }

  return category.replace(/[-_]/g, ' ').replace(/\b\w/g, function (chr) {
    return chr.toUpperCase();
  });
}

function mapApiProduct(product) {
  if (!product) {
    return null;
  }

  const imageUrl = product.thumbnail || (Array.isArray(product.images) && product.images[0]) || PLACEHOLDER_IMAGE;

  return {
    id: String(product.id),
    name: product.title || product.name || 'Product',
    description: product.description || '',
    price: Number(product.price) || 0,
    category: mapApiCategory(product.category),
    image: imageUrl,
    stock: Number(product.stock) || 0,
    rating: Number(product.rating) || 0,
    reviews: Number(product.reviews) || Math.max(0, Math.round((Number(product.rating) || 0) * 20)),
    createdAt: new Date().toISOString(),
    images: Array.isArray(product.images) ? product.images : [imageUrl]
  };
}

async function loadApiProducts() {
  if (window.apiProductsCache && window.apiProductsCache.length) {
    return window.apiProductsCache;
  }

  try {
    const response = await apiFetch('/products?limit=100');
    const products = (response.products || []).map(mapApiProduct);
    window.apiProductsCache = products;
    return products;
  } catch (error) {
    console.error('Unable to load products from API.', error);
    throw error;
  }
}

async function apiGetProductById(id) {
  if (!id) {
    return null;
  }

  if (window.apiProductsCache) {
    const found = window.apiProductsCache.find(function (product) {
      return String(product.id) === String(id);
    });
    if (found) {
      return found;
    }
  }

  try {
    const response = await apiFetch('/products/' + encodeURIComponent(id));
    const product = mapApiProduct(response);

    if (product) {
      window.apiProductsCache = window.apiProductsCache || [];
      const exists = window.apiProductsCache.some(function (entry) {
        return String(entry.id) === String(product.id);
      });
      if (!exists) {
        window.apiProductsCache.push(product);
      }
    }

    return product;
  } catch (error) {
    console.error('Product fetch failed for id:', id, error);
    return null;
  }
}

async function apiFindUserByEmail(email) {
  if (!email) {
    return null;
  }

  const query = email.trim().toLowerCase();

  try {
    const searchResponse = await apiFetch('/users/search?q=' + encodeURIComponent(query));
    let users = searchResponse.users || [];

    if (!users.length) {
      const response = await apiFetch('/users?limit=100');
      users = response.users || [];
    }

    return users.find(function (user) {
      const userEmail = (user.email || '').toString().toLowerCase();
      const userName = (user.username || '').toString().toLowerCase();
      return userEmail === query || userName === query;
    }) || null;
  } catch (error) {
    console.error('Unable to search users by email.', error);
    return null;
  }
}

async function apiLogin(email, password, remember) {
  if (!email || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  const query = email.trim();
  const user = await apiFindUserByEmail(query);
  if (!user) {
    return { success: false, message: 'Invalid email or password.' };
  }

  try {
    const response = await apiFetch('/auth/login', {
      method: 'POST',
      body: {
        username: user.username,
        password: password
      }
    });

    const apiUser = normalizeApiUser(Object.assign({}, user, response));
    const sessionToken = response.accessToken || null;

    const users = getUsers();
    const localUserIndex = users.findIndex(function (existing) {
      return String(existing.id) === String(apiUser.id) || existing.email.toLowerCase() === apiUser.email.toLowerCase();
    });

    const localUser = Object.assign({}, apiUser, { password: password });

    if (localUserIndex > -1) {
      users[localUserIndex] = localUser;
    } else {
      users.push(localUser);
    }

    saveUsers(users);
    setSession(apiUser, remember, sessionToken);
    saveApiSession({ token: sessionToken, user: apiUser });

    return {
      success: true,
      message: 'Welcome back, ' + apiUser.name.split(' ')[0] + '!',
      user: apiUser
    };
  } catch (error) {
    return { success: false, message: 'Invalid email or password.' };
  }
}

async function apiRegister(name, email, password) {
  if (!name || !email || !password) {
    return { success: false, message: 'All fields are required.' };
  }

  if (!validateEmail(email)) {
    return { success: false, message: 'Please enter a valid email address.' };
  }

  if (!validatePassword(password)) {
    return { success: false, message: 'Password must be at least 6 characters.' };
  }

  const username = generateApiUsername(name, email);
  const parts = name.trim().split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ') || '';

  try {
    const response = await apiFetch('/users/add', {
      method: 'POST',
      body: {
        firstName: firstName,
        lastName: lastName,
        username: username,
        email: email,
        password: password
      }
    });

    const apiUser = normalizeApiUser(response);

    let sessionToken = null;
    let loggedInUser = apiUser;

    try {
      const authResponse = await apiFetch('/auth/login', {
        method: 'POST',
        body: {
          username: response.username || username,
          password: password
        }
      });

      sessionToken = authResponse.accessToken || null;
      loggedInUser = normalizeApiUser(Object.assign({}, response, authResponse));
    } catch (authError) {
      console.warn('Auto-login after registration failed:', authError);
    }

    setSession(loggedInUser, false, sessionToken);
    saveApiSession({ token: sessionToken, user: loggedInUser });

    return { success: true, message: 'Account created successfully!', user: loggedInUser };
  } catch (error) {
    return { success: false, message: 'Registration failed. Please try again.' };
  }
}

async function apiCreateCart(userId, cartItems) {
  if (!cartItems || !cartItems.length) {
    return { success: false, message: 'Cart is empty.' };
  }

  const products = cartItems.map(function (item) {
    return {
      id: Number(item.productId),
      quantity: Number(item.quantity)
    };
  });

  try {
    const response = await apiFetch('/carts/add', {
      method: 'POST',
      body: {
        userId: Number(userId) || 1,
        products: products
      }
    });

    return { success: true, cart: response };
  } catch (error) {
    return { success: false, message: 'Unable to submit cart. Please try again.' };
  }
}

function getApiProductByCachedId(id) {
  if (!window.apiProductsCache) {
    return null;
  }

  return window.apiProductsCache.find(function (product) {
    return String(product.id) === String(id);
  }) || null;
}

function apiGetSessionToken() {
  const session = getSession();
  return session ? session.token : null;
}

function apiClearSession() {
  clearApiSession();
  clearSession();
}
