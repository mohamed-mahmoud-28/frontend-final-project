/* ===========================
   LocalStorage Helpers
   Read and write JSON data from the browser storage
=========================== */

function getData(key) {
  try {
    const data = localStorage.getItem(key);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    console.error('Storage read error:', key, error);
    return null;
  }
}

function setData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Storage write error:', key, error);
    return false;
  }
}

/* ===========================
   Storage Initialization
   Creates empty collections when the app runs for the first time
=========================== */

function migrateUsers(users) {
  let changed = false;

  for (let i = 0; i < users.length; i++) {
    if (!users[i].status) {
      users[i].status = 'active';
      changed = true;
    }
    if (users[i].lastLogin === undefined) {
      users[i].lastLogin = null;
      changed = true;
    }
  }

  if (changed) {
    saveUsers(users);
  }

  return users;
}

function initStorage() {
  let users = getData(STORAGE_KEYS.users);

  if (!users || users.length === 0) {
    setData(STORAGE_KEYS.users, [DEFAULT_ADMIN]);
  } else {
    migrateUsers(users);
  }

  if (!getData(STORAGE_KEYS.products)) {
    setData(STORAGE_KEYS.products, []);
  }

  if (!getData(STORAGE_KEYS.cart)) {
    setData(STORAGE_KEYS.cart, []);
  }

  if (!getData(STORAGE_KEYS.favorites)) {
    setData(STORAGE_KEYS.favorites, []);
  }

  if (!getData(STORAGE_KEYS.orders)) {
    setData(STORAGE_KEYS.orders, []);
  }

  if (!getData(STORAGE_KEYS.messages)) {
    setData(STORAGE_KEYS.messages, []);
  }
}

/* ===========================
   Data Access Functions
   Get and save each collection stored in LocalStorage
=========================== */

function getUsers() {
  const users = getData(STORAGE_KEYS.users);
  if (users) {
    return users;
  }
  return [];
}

function saveUsers(users) {
  return setData(STORAGE_KEYS.users, users);
}

function getProducts() {
  const products = getData(STORAGE_KEYS.products);
  if (products) {
    return products;
  }
  return [];
}

function saveProducts(products) {
  return setData(STORAGE_KEYS.products, products);
}

function getCart() {
  const cart = getData(STORAGE_KEYS.cart);
  if (cart) {
    return cart;
  }
  return [];
}

function saveCart(cart) {
  return setData(STORAGE_KEYS.cart, cart);
}

function getFavorites() {
  const favorites = getData(STORAGE_KEYS.favorites);
  if (favorites) {
    return favorites;
  }
  return [];
}

function saveFavorites(favorites) {
  return setData(STORAGE_KEYS.favorites, favorites);
}

function getOrders() {
  const orders = getData(STORAGE_KEYS.orders);
  if (orders) {
    return orders;
  }
  return [];
}

function saveOrders(orders) {
  return setData(STORAGE_KEYS.orders, orders);
}

function getMessages() {
  const messages = getData(STORAGE_KEYS.messages);
  if (messages) {
    return messages;
  }
  return [];
}

function saveMessages(messages) {
  return setData(STORAGE_KEYS.messages, messages);
}

initStorage();
