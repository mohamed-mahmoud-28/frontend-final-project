/* ===========================
   Shopping Cart Logic
   Adds, removes, and updates cart items in LocalStorage
=========================== */

function addToCart(productId, quantity) {
  if (!quantity) {
    quantity = 1;
  }

  const product = getProductById(productId);

  if (!product) {
    showToast('Product not found.', 'error');
    return false;
  }

  if (product.stock <= 0) {
    showToast('Product is out of stock.', 'error');
    return false;
  }

  const cart = getCart();
  let existingItem = null;

  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId === productId) {
      existingItem = cart[i];
      break;
    }
  }

  if (existingItem) {
    if (existingItem.quantity + quantity > product.stock) {
      showToast('Not enough stock available.', 'error');
      return false;
    }
    existingItem.quantity = existingItem.quantity + quantity;
  } else {
    cart.push({ productId: productId, quantity: quantity });
  }

  saveCart(cart);
  updateCartBadge();
  showToast('Added to cart!', 'success');
  return true;
}

function removeFromCart(productId) {
  const cart = getCart();
  const filtered = cart.filter(function (item) {
    return item.productId !== productId;
  });

  saveCart(filtered);
  updateCartBadge();
  showToast('Removed from cart.', 'info');
}

function updateCartQuantity(productId, quantity) {
  quantity = parseInt(quantity);

  if (quantity < 1) {
    removeFromCart(productId);
    return;
  }

  const product = getProductById(productId);
  if (product && quantity > product.stock) {
    showToast('Not enough stock available.', 'error');
    return;
  }

  const cart = getCart();
  let cartItem = null;

  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId === productId) {
      cartItem = cart[i];
      break;
    }
  }

  if (cartItem) {
    cartItem.quantity = quantity;
    saveCart(cart);
    updateCartBadge();
  }
}

function clearCart() {
  saveCart([]);
  updateCartBadge();
  showToast('Cart cleared.', 'info');
}

function getCartTotal() {
  const cart = getCart();
  let total = 0;

  cart.forEach(function (item) {
    const product = getProductById(item.productId);
    if (product) {
      total = total + product.price * item.quantity;
    }
  });

  return total;
}

function getCartCount() {
  const cart = getCart();
  let count = 0;

  for (let i = 0; i < cart.length; i++) {
    count = count + cart[i].quantity;
  }

  return count;
}

/* ===========================
   Checkout and Orders
   Creates orders from cart items and updates product stock
=========================== */

async function checkout(userId) {
  const cart = getCart();

  if (cart.length === 0) {
    return { success: false, message: 'Your cart is empty.' };
  }

  let total = 0;
  const items = [];

  for (let i = 0; i < cart.length; i++) {
    const cartItem = cart[i];
    const product = getProductById(cartItem.productId);

    if (!product) {
      continue;
    }

    if (product.stock < cartItem.quantity) {
      return { success: false, message: product.name + ' does not have enough stock.' };
    }

    items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      image: getProductImage(product)
    });

    total = total + product.price * cartItem.quantity;
  }

  const products = getProducts();

  items.forEach(function (item) {
    for (let i = 0; i < products.length; i++) {
      if (products[i].id === item.productId) {
        products[i].stock = products[i].stock - item.quantity;
        break;
      }
    }
  });

  saveProducts(products);

  const order = {
    id: generateId(),
    userId: userId,
    items: items,
    total: total,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);

  try {
    await apiCreateCart(userId, cart);
  } catch (error) {
    console.warn('Unable to sync cart to remote API.', error);
  }

  saveCart([]);
  updateCartBadge();

  return { success: true, message: 'Order placed successfully!', order: order };
}

function getOrdersByUser(userId) {
  const orders = getOrders();
  const userOrders = [];

  for (let i = 0; i < orders.length; i++) {
    if (orders[i].userId === userId) {
      userOrders.push(orders[i]);
    }
  }

  return userOrders;
}

function updateOrderStatus(orderId, status) {
  const orders = getOrders();
  let order = null;

  for (let i = 0; i < orders.length; i++) {
    if (orders[i].id === orderId) {
      order = orders[i];
      break;
    }
  }

  if (!order) {
    return { success: false, message: 'Order not found.' };
  }

  order.status = status;
  saveOrders(orders);
  return { success: true, message: 'Order status updated.' };
}

/* ===========================
   Favorites
   Saves and removes liked products for the current browser
=========================== */

function toggleFavorite(productId) {
  const product = getProductById(productId);
  if (!product) {
    showToast('Product not found.', 'error');
    return;
  }

  let favorites = getFavorites();
  let foundIndex = -1;

  for (let i = 0; i < favorites.length; i++) {
    if (favorites[i] === productId) {
      foundIndex = i;
      break;
    }
  }

  if (foundIndex > -1) {
    favorites.splice(foundIndex, 1);
    showToast('Removed from favorites.', 'info');
  } else {
    favorites.push(productId);
    showToast('Added to favorites!', 'success');
  }

  saveFavorites(favorites);
  updateFavoritesBadge();
}

function isFavorite(productId) {
  const favorites = getFavorites();
  return favorites.includes(productId);
}

function getFavoriteProducts() {
  const favorites = getFavorites();
  const products = getProducts();
  const favoriteProducts = [];

  for (let i = 0; i < products.length; i++) {
    if (favorites.includes(products[i].id)) {
      favoriteProducts.push(products[i]);
    }
  }

  return favoriteProducts;
}

function updateFavoritesBadge() {
  const badge = document.getElementById('favorites-badge');
  if (!badge) {
    return;
  }

  const count = getFavorites().length;
  badge.textContent = count;

  if (count === 0) {
    badge.classList.add('hidden');
  } else {
    badge.classList.remove('hidden');
  }
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) {
    return;
  }

  const count = getCartCount();
  badge.textContent = count;

  if (count === 0) {
    badge.classList.add('hidden');
  } else {
    badge.classList.remove('hidden');
  }
}
