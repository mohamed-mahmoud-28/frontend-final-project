/* ===========================
   Product Management
   CRUD operations and product display helpers
=========================== */

function getProductById(id) {
  const products = getProducts();
  const normalizedId = String(id);

  for (let i = 0; i < products.length; i++) {
    if (String(products[i].id) === normalizedId) {
      return products[i];
    }
  }

  return null;
}

async function ensureProductsLoaded() {
  let products = getProducts();

  if (products && products.length > 0) {
    return products;
  }

  try {
    const apiProducts = await loadApiProducts();
    saveProducts(apiProducts);
    return apiProducts;
  } catch (error) {
    console.error('Failed to load products from API.', error);
    return products;
  }
}

function addProduct(data) {
  if (!data.name || !data.price || !data.category) {
    return { success: false, message: 'Name, price, and category are required.' };
  }

  let productImage = PLACEHOLDER_IMAGE;
  if (data.image) {
    productImage = data.image;
  }

  const product = {
    id: generateId(),
    name: data.name.trim(),
    description: (data.description || '').trim(),
    price: parseFloat(data.price),
    category: data.category,
    image: productImage,
    stock: parseInt(data.stock) || 0,
    rating: parseFloat(data.rating) || 0,
    reviews: parseInt(data.reviews) || 0,
    createdAt: new Date().toISOString()
  };

  const products = getProducts();
  products.push(product);
  saveProducts(products);

  return { success: true, message: 'Product added successfully!', product: product };
}

function updateProduct(id, data) {
  const products = getProducts();
  let productIndex = -1;

  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      productIndex = i;
      break;
    }
  }

  if (productIndex === -1) {
    return { success: false, message: 'Product not found.' };
  }

  const currentProduct = products[productIndex];
  let updatedImage = currentProduct.image;

  if (data.image) {
    updatedImage = data.image;
  }

  products[productIndex] = {
    id: currentProduct.id,
    name: data.name !== undefined ? data.name.trim() : currentProduct.name,
    description: data.description !== undefined ? data.description.trim() : currentProduct.description,
    price: data.price !== undefined ? parseFloat(data.price) : currentProduct.price,
    category: data.category || currentProduct.category,
    image: updatedImage,
    stock: data.stock !== undefined ? parseInt(data.stock) : currentProduct.stock,
    rating: data.rating !== undefined ? parseFloat(data.rating) : currentProduct.rating,
    reviews: data.reviews !== undefined ? parseInt(data.reviews) : currentProduct.reviews,
    createdAt: currentProduct.createdAt
  };

  saveProducts(products);
  return { success: true, message: 'Product updated successfully!', product: products[productIndex] };
}

function deleteProduct(id) {
  const products = getProducts();
  const filtered = products.filter(function (product) {
    return product.id !== id;
  });
  saveProducts(filtered);

  const favorites = getFavorites().filter(function (favId) {
    return favId !== id;
  });
  saveFavorites(favorites);

  const cart = getCart().filter(function (item) {
    return item.productId !== id;
  });
  saveCart(cart);

  return { success: true, message: 'Product deleted successfully.' };
}

function searchProducts(query, filters) {
  if (!filters) {
    filters = {};
  }

  let products = getProducts();

  if (query) {
    const searchText = query.toLowerCase();
    products = products.filter(function (product) {
      return product.name.toLowerCase().includes(searchText) ||
        product.description.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText);
    });
  }

  if (filters.category && filters.category !== 'all') {
    products = products.filter(function (product) {
      return product.category === filters.category;
    });
  }

  if (filters.minPrice) {
    products = products.filter(function (product) {
      return product.price >= filters.minPrice;
    });
  }

  if (filters.maxPrice) {
    products = products.filter(function (product) {
      return product.price <= filters.maxPrice;
    });
  }

  const sort = filters.sort || 'newest';

  if (sort === 'price-low') {
    products.sort(function (a, b) {
      return a.price - b.price;
    });
  } else if (sort === 'price-high') {
    products.sort(function (a, b) {
      return b.price - a.price;
    });
  } else if (sort === 'name') {
    products.sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
  } else {
    products.sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  return products;
}

function getProductsByCategory(category) {
  return searchProducts('', { category: category });
}

/* ===========================
   Product Card Rendering
   Builds HTML for product listings on the store pages
=========================== */

function renderStars(rating) {
  let html = '';

  for (let i = 1; i <= 5; i++) {
    if (rating >= i) {
      html += '<span class="material-symbols-outlined text-sm">star</span>';
    } else if (rating >= i - 0.5) {
      html += '<span class="material-symbols-outlined text-sm">star_half</span>';
    } else {
      html += '<span class="material-symbols-outlined text-sm">star_outline</span>';
    }
  }

  return html;
}

function renderProductCard(product) {
  const favorites = getFavorites();
  let isFav = false;

  for (let i = 0; i < favorites.length; i++) {
    if (favorites[i] === product.id) {
      isFav = true;
      break;
    }
  }

  const imageSrc = getProductImage(product);
  let favClass = '';
  if (isFav) {
    favClass = 'text-red-500';
  }

  return '<article class="group flex flex-col product-card" data-id="' + product.id + '">' +
    '<div class="relative aspect-[4/5] bg-background-light dark:bg-background-dark rounded-xl overflow-hidden mb-4">' +
    '<a href="product-details.html?id=' + product.id + '" aria-label="View ' + escapeHtml(product.name) + '">' +
    '<img class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" ' +
    'src="' + imageSrc + '" alt="' + escapeHtml(product.name) + '" loading="lazy" width="400" height="500">' +
    '</a>' +
    '<button class="favorite-btn absolute top-3 right-3 p-2 bg-white/90 dark:bg-gray-800/90 rounded-full shadow-sm hover:text-red-500 transition-colors ' +
    favClass + '" data-id="' + product.id + '" aria-label="Toggle favorite">' +
    '<span class="material-symbols-outlined text-[20px]">favorite</span>' +
    '</button>' +
    '<div class="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform bg-white/10 backdrop-blur-md">' +
    '<button class="add-to-cart-btn w-full bg-primary text-white py-2 rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors" data-id="' + product.id + '">Add to Cart</button>' +
    '</div>' +
    '</div>' +
    '<a href="product-details.html?id=' + product.id + '" class="hover:text-primary transition-colors">' +
    '<h3 class="font-semibold text-base line-clamp-1 mb-1">' + escapeHtml(product.name) + '</h3>' +
    '</a>' +
    '<div class="flex items-center gap-2 mb-2">' +
    '<div class="flex text-yellow-400">' + renderStars(product.rating) + '</div>' +
    '<span class="text-xs text-gray-500">(' + product.reviews + ')</span>' +
    '</div>' +
    '<p class="text-lg font-bold text-primary">' + formatPrice(product.price) + '</p>' +
    '</article>';
}

function renderEmptyProducts(message) {
  if (!message) {
    message = 'No products found.';
  }

  return '<div class="col-span-full flex flex-col items-center justify-center py-16 text-center">' +
    '<span class="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-4">inventory_2</span>' +
    '<h3 class="text-xl font-bold mb-2">' + message + '</h3>' +
    '<p class="text-gray-500 mb-6">Check back later or browse other categories.</p>' +
    '<a href="products.html" class="bg-primary text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-colors">Browse Products</a>' +
    '</div>';
}

function bindProductActions(container) {
  if (!container) {
    return;
  }

  const addButtons = container.querySelectorAll('.add-to-cart-btn');
  addButtons.forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      addToCart(btn.dataset.id);
    });
  });

  const favButtons = container.querySelectorAll('.favorite-btn');
  favButtons.forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      toggleFavorite(btn.dataset.id);
      btn.classList.toggle('text-red-500');
    });
  });
}
