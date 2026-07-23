/* ===========================
   Site Configuration
   Global settings used across the website
=========================== */

const SITE = {
  name: 'RetailStore',
  url: 'https://retailstore.com',
  email: 'support@retailstore.com',
  phone: '+1 (555) 123-4567',
  address: '123 Commerce Street, New York, NY 10001'
};

const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Living',
  'Beauty',
  'Sports'
];

/* ===========================
   LocalStorage Keys
   Names for each data collection saved in the browser
=========================== */

const STORAGE_KEYS = {
  users: 'rs_users',
  products: 'rs_products',
  cart: 'rs_cart',
  favorites: 'rs_favorites',
  orders: 'rs_orders',
  messages: 'rs_messages',
  session: 'rs_session'
};

/* ===========================
   Default Admin Account
   Created on first visit so the admin panel can be tested
=========================== */

const DEFAULT_ADMIN = {
  id: 'admin-001',
  name: 'Admin',
  email: 'admin@gmail.com',
  password: 'Admin@123',
  role: 'admin',
  status: 'active',
  phone: '',
  address: '',
  avatar: '',
  createdAt: new Date().toISOString(),
  lastLogin: null
};

/* ===========================
   Default Images
   Placeholders when no image was uploaded
=========================== */

const PLACEHOLDER_IMAGE = 'https://placehold.co/400x500/e2e8f0/64748b?text=No+Image';
const AVATAR_PLACEHOLDER = 'https://placehold.co/100x100/e2e8f0/64748b?text=User';

const USER_ROLES = ['user', 'admin'];
const USER_STATUSES = ['active', 'blocked'];

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
