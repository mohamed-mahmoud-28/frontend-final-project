/* ===========================
   Admin Dashboard
   Manages products, users, orders, messages, and statistics
=========================== */

var selectedProductImage = null;
var existingProductImage = null;
var productImageUpload = null;

var productSearchQuery = '';
var productCategoryFilter = 'all';
var productCurrentPage = 1;
var productPerPage = 8;

var userSearchQuery = '';
var userRoleFilter = 'all';
var userStatusFilter = 'all';
var userCurrentPage = 1;
var userPerPage = 8;

function switchTab(tab) {
  var panels = document.querySelectorAll('.admin-panel');
  panels.forEach(function (panel) {
    panel.classList.add('hidden');
  });

  document.getElementById('tab-' + tab).classList.remove('hidden');

  var tabButtons = document.querySelectorAll('.admin-tab');
  tabButtons.forEach(function (btn) {
    btn.classList.remove('bg-primary/10', 'text-primary');
    btn.classList.add('text-slate-600', 'dark:text-slate-400');
  });

  var activeBtn = document.querySelector('.admin-tab[data-tab="' + tab + '"]');
  if (activeBtn) {
    activeBtn.classList.add('bg-primary/10', 'text-primary');
    activeBtn.classList.remove('text-slate-600', 'dark:text-slate-400');
  }

  var mobileSelect = document.getElementById('mobile-tab-select');
  if (mobileSelect) {
    mobileSelect.value = tab;
  }
}

function refreshDashboardStats() {
  var products = getProducts();
  var users = getUsers();
  var orders = getOrders();
  var revenue = 0;

  orders.forEach(function (order) {
    revenue = revenue + order.total;
  });

  document.getElementById('stat-products').textContent = products.length;
  document.getElementById('stat-users').textContent = users.length;
  document.getElementById('stat-orders').textContent = orders.length;
  document.getElementById('stat-revenue').textContent = formatPrice(revenue);
}

window.refreshDashboardStats = refreshDashboardStats;

/* ===========================
   Product Management Panel
   Table with search, filter, and pagination
=========================== */

function filterAdminProducts() {
  var products = getProducts();

  if (productSearchQuery) {
    var searchText = productSearchQuery.toLowerCase();
    products = products.filter(function (product) {
      return product.name.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText);
    });
  }

  if (productCategoryFilter && productCategoryFilter !== 'all') {
    products = products.filter(function (product) {
      return product.category === productCategoryFilter;
    });
  }

  products.sort(function (a, b) {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return products;
}

function renderProductsTable() {
  var allProducts = filterAdminProducts();
  var totalPages = Math.ceil(allProducts.length / productPerPage) || 1;

  if (productCurrentPage > totalPages) {
    productCurrentPage = totalPages;
  }

  var start = (productCurrentPage - 1) * productPerPage;
  var products = allProducts.slice(start, start + productPerPage);
  var container = document.getElementById('products-table');

  if (allProducts.length === 0) {
    container.innerHTML = '<p class="text-gray-500 py-8 text-center">No products found. Click "Add Product" to create one.</p>';
    document.getElementById('products-pagination').innerHTML = '';
    return;
  }

  var html = '<div class="overflow-x-auto">' +
    '<table class="w-full text-sm bg-white dark:bg-[#1a242f] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">' +
    '<thead class="bg-slate-50 dark:bg-slate-800"><tr>' +
    '<th class="text-left p-3">Product</th>' +
    '<th class="text-left p-3">Category</th>' +
    '<th class="text-left p-3">Price</th>' +
    '<th class="text-left p-3">Stock</th>' +
    '<th class="text-right p-3">Actions</th></tr></thead><tbody>';

  products.forEach(function (product) {
    var imageSrc = getProductImage(product);
    html += '<tr class="border-t border-slate-200 dark:border-slate-700">' +
      '<td class="p-3 flex items-center gap-3">' +
      '<img src="' + imageSrc + '" alt="' + escapeHtml(product.name) + '" class="size-10 rounded object-cover" loading="lazy">' +
      '<span class="font-medium">' + escapeHtml(product.name) + '</span></td>' +
      '<td class="p-3">' + escapeHtml(product.category) + '</td>' +
      '<td class="p-3">' + formatPrice(product.price) + '</td>' +
      '<td class="p-3">' + product.stock + '</td>' +
      '<td class="p-3 text-right whitespace-nowrap">' +
      '<button class="edit-product text-primary hover:underline mr-3" data-id="' + product.id + '">Edit</button>' +
      '<button class="delete-product text-red-500 hover:underline" data-id="' + product.id + '">Delete</button>' +
      '</td></tr>';
  });

  html += '</tbody></table></div>';
  container.innerHTML = html;

  container.querySelectorAll('.edit-product').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openProductForm(btn.dataset.id);
    });
  });

  container.querySelectorAll('.delete-product').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (confirm('Delete this product?')) {
        deleteProduct(btn.dataset.id);
        showToast('Product deleted.', 'success');
        renderProductsTable();
        refreshDashboardStats();
      }
    });
  });

  renderProductPagination(totalPages);
}

function renderProductPagination(totalPages) {
  var pagination = document.getElementById('products-pagination');
  pagination.innerHTML = '';

  if (totalPages <= 1) {
    return;
  }

  for (var i = 1; i <= totalPages; i++) {
    var btn = document.createElement('button');
    btn.textContent = i;
    btn.className = 'px-3 py-1 rounded-lg text-sm font-medium ' +
      (i === productCurrentPage ? 'bg-primary text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-primary/10');

    btn.addEventListener('click', (function (page) {
      return function () {
        productCurrentPage = page;
        renderProductsTable();
      };
    })(i));

    pagination.appendChild(btn);
  }
}

function resetProductImageFields() {
  selectedProductImage = null;
  existingProductImage = null;
  if (productImageUpload) {
    productImageUpload.reset();
  }
}

function openProductForm(id) {
  var modal = document.getElementById('product-form-modal');
  var form = document.getElementById('product-form');
  form.reset();
  document.getElementById('product-id').value = '';
  resetProductImageFields();

  if (id) {
    var product = getProductById(id);
    if (!product) {
      return;
    }

    document.getElementById('product-form-title').textContent = 'Edit Product';
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-desc').value = product.description || '';
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-rating').value = product.rating;
    document.getElementById('product-reviews').value = product.reviews;

    existingProductImage = getProductImage(product);
    if (product.image && product.image !== PLACEHOLDER_IMAGE) {
      productImageUpload.setPreview(existingProductImage);
    }
  } else {
    document.getElementById('product-form-title').textContent = 'Add Product';
  }

  modal.classList.remove('hidden');
}

function closeProductForm() {
  document.getElementById('product-form-modal').classList.add('hidden');
  resetProductImageFields();
}

function saveProductForm(event) {
  event.preventDefault();

  var productImage = PLACEHOLDER_IMAGE;

  if (selectedProductImage) {
    productImage = selectedProductImage;
  } else if (existingProductImage) {
    productImage = existingProductImage;
  }

  var data = {
    name: document.getElementById('product-name').value,
    description: document.getElementById('product-desc').value,
    price: document.getElementById('product-price').value,
    stock: document.getElementById('product-stock').value,
    category: document.getElementById('product-category').value,
    image: productImage,
    rating: document.getElementById('product-rating').value,
    reviews: document.getElementById('product-reviews').value
  };

  var id = document.getElementById('product-id').value;
  var result = null;

  if (id) {
    result = updateProduct(id, data);
  } else {
    result = addProduct(data);
  }

  if (result.success) {
    showToast(result.message, 'success');
    closeProductForm();
    renderProductsTable();
    refreshDashboardStats();
  } else {
    showToast(result.message, 'error');
  }
}

/* ===========================
   Users Management Panel
   Stats, search, filters, and paginated table
=========================== */

function renderUsersPanel() {
  var statsContainer = document.getElementById('users-stats');
  if (statsContainer) {
    statsContainer.innerHTML = renderUserStatsCards();
  }

  var allUsers = filterUsers(userSearchQuery, userRoleFilter, userStatusFilter);
  var totalPages = Math.ceil(allUsers.length / userPerPage) || 1;

  if (userCurrentPage > totalPages) {
    userCurrentPage = totalPages;
  }

  var start = (userCurrentPage - 1) * userPerPage;
  var pageUsers = allUsers.slice(start, start + userPerPage);
  var currentAdmin = getCurrentUser();

  var tableContainer = document.getElementById('users-table');
  tableContainer.innerHTML = renderUsersTableContent(pageUsers, currentAdmin.id);
  bindUserTableActions(tableContainer, currentAdmin.id, refreshUsersPanel);

  renderUserPagination(totalPages, allUsers.length);
}

function renderUserPagination(totalPages, totalCount) {
  var pagination = document.getElementById('users-pagination');
  var countEl = document.getElementById('users-count');

  if (countEl) {
    countEl.textContent = totalCount + ' user' + (totalCount !== 1 ? 's' : '') + ' found';
  }

  pagination.innerHTML = '';

  if (totalPages <= 1) {
    return;
  }

  for (var i = 1; i <= totalPages; i++) {
    var btn = document.createElement('button');
    btn.textContent = i;
    btn.className = 'px-3 py-1 rounded-lg text-sm font-medium ' +
      (i === userCurrentPage ? 'bg-primary text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-primary/10');

    btn.addEventListener('click', (function (page) {
      return function () {
        userCurrentPage = page;
        renderUsersPanel();
      };
    })(i));

    pagination.appendChild(btn);
  }
}

function refreshUsersPanel() {
  renderUsersPanel();
  refreshDashboardStats();
}

window.refreshUsersPanel = refreshUsersPanel;

/* ===========================
   Orders and Messages Panels
   Displays order list and contact form submissions
=========================== */

function renderOrdersTable() {
  var orders = getOrders();
  var container = document.getElementById('orders-table');

  if (orders.length === 0) {
    container.innerHTML = '<p class="text-gray-500 py-8 text-center">No orders yet.</p>';
    return;
  }

  container.innerHTML = '';
  var reversedOrders = orders.slice().reverse();

  reversedOrders.forEach(function (order) {
    var user = null;
    var allUsers = getUsers();

    for (var i = 0; i < allUsers.length; i++) {
      if (allUsers[i].id === order.userId) {
        user = allUsers[i];
        break;
      }
    }

    var userName = 'Unknown';
    if (user) {
      userName = escapeHtml(user.name);
    }

    var div = document.createElement('div');
    div.className = 'bg-white dark:bg-[#1a242f] rounded-xl p-4 border border-slate-200 dark:border-slate-800';
    div.innerHTML = '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">' +
      '<div><p class="font-semibold">Order #' + order.id.slice(-6).toUpperCase() + '</p>' +
      '<p class="text-xs text-gray-500">' + userName + ' — ' + new Date(order.createdAt).toLocaleString() + '</p></div>' +
      '<select class="order-status text-sm rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800" data-id="' + order.id + '" aria-label="Order status">' +
      '<option value="pending"' + (order.status === 'pending' ? ' selected' : '') + '>Pending</option>' +
      '<option value="processing"' + (order.status === 'processing' ? ' selected' : '') + '>Processing</option>' +
      '<option value="shipped"' + (order.status === 'shipped' ? ' selected' : '') + '>Shipped</option>' +
      '<option value="delivered"' + (order.status === 'delivered' ? ' selected' : '') + '>Delivered</option>' +
      '<option value="cancelled"' + (order.status === 'cancelled' ? ' selected' : '') + '>Cancelled</option>' +
      '</select></div>' +
      '<p class="font-bold text-primary">Total: ' + formatPrice(order.total) + ' (' + order.items.length + ' items)</p>';

    container.appendChild(div);
  });

  container.querySelectorAll('.order-status').forEach(function (select) {
    select.addEventListener('change', function () {
      updateOrderStatus(select.dataset.id, select.value);
      showToast('Order status updated.', 'success');
    });
  });
}

function renderMessages() {
  var messages = getMessages().slice().reverse();
  var container = document.getElementById('messages-list');

  if (messages.length === 0) {
    container.innerHTML = '<p class="text-gray-500 py-8 text-center">No messages yet.</p>';
    return;
  }

  var html = '';
  messages.forEach(function (message) {
    html += '<div class="bg-white dark:bg-[#1a242f] rounded-xl p-4 border border-slate-200 dark:border-slate-800">' +
      '<div class="flex justify-between items-start mb-2">' +
      '<div><p class="font-semibold">' + escapeHtml(message.name) + '</p>' +
      '<p class="text-xs text-gray-500">' + escapeHtml(message.email) + ' — ' + new Date(message.createdAt).toLocaleString() + '</p></div>' +
      '<span class="text-xs font-medium text-primary">' + escapeHtml(message.subject) + '</span></div>' +
      '<p class="text-sm text-gray-600 dark:text-gray-400">' + escapeHtml(message.message) + '</p></div>';
  });

  container.innerHTML = html;
}

/* ===========================
   Dashboard Initialization
   Sets up tabs, forms, and loads all panels
=========================== */

function initDashboard() {
  var categorySelect = document.getElementById('product-category');
  populateCategorySelect(categorySelect, false);

  var productFilterSelect = document.getElementById('product-filter-category');
  if (productFilterSelect) {
    populateCategorySelect(productFilterSelect, true);
  }

  productImageUpload = initImageUploadZone({
    inputId: 'product-image-file',
    dropzoneId: 'product-image-dropzone',
    selectedId: 'product-image-selected',
    previewId: 'product-image-preview',
    errorId: 'product-image-error',
    removeBtnId: 'product-image-remove',
    onImageReady: function (base64) {
      selectedProductImage = base64;
      if (base64 === null) {
        existingProductImage = '';
      }
    }
  });

  document.querySelectorAll('.admin-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTab(btn.dataset.tab);
    });
  });

  document.getElementById('mobile-tab-select').addEventListener('change', function () {
    switchTab(this.value);
  });

  document.getElementById('admin-logout').addEventListener('click', logout);

  document.getElementById('add-product-btn').addEventListener('click', function () {
    openProductForm(null);
  });

  document.getElementById('cancel-product-form').addEventListener('click', closeProductForm);
  document.getElementById('product-form').addEventListener('submit', saveProductForm);

  document.getElementById('product-search').addEventListener('input', function () {
    productSearchQuery = this.value.trim();
    productCurrentPage = 1;
    renderProductsTable();
  });

  document.getElementById('product-filter-category').addEventListener('change', function () {
    productCategoryFilter = this.value;
    productCurrentPage = 1;
    renderProductsTable();
  });

  document.getElementById('user-search').addEventListener('input', function () {
    userSearchQuery = this.value.trim();
    userCurrentPage = 1;
    renderUsersPanel();
  });

  document.getElementById('user-filter-role').addEventListener('change', function () {
    userRoleFilter = this.value;
    userCurrentPage = 1;
    renderUsersPanel();
  });

  document.getElementById('user-filter-status').addEventListener('change', function () {
    userStatusFilter = this.value;
    userCurrentPage = 1;
    renderUsersPanel();
  });

  document.getElementById('edit-user-form').addEventListener('submit', saveEditUserForm);
  document.getElementById('cancel-edit-user').addEventListener('click', closeEditUserModal);

  refreshDashboardStats();
  renderProductsTable();
  renderUsersPanel();
  renderOrdersTable();
  renderMessages();
}
