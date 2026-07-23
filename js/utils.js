/* ===========================
   Helper Functions
   Small tools used across the whole website
=========================== */

function generateId() {
  const timePart = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 8);
  return timePart + randomPart;
}

function formatPrice(price) {
  const amount = Number(price);
  return '$' + amount.toFixed(2);
}

function formatDate(dateString) {
  if (!dateString) {
    return 'Never';
  }
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatDateTime(dateString) {
  if (!dateString) {
    return 'Never';
  }
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function validateEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

function validatePassword(password) {
  if (password.length >= 6) {
    return true;
  }
  return false;
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* ===========================
   Category Images
   Default images for category cards on the home page
=========================== */

function getCategoryImage(category) {
  const images = {
    'Electronics': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop',
    'Fashion': 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=400&fit=crop',
    'Home & Living': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop',
    'Beauty': 'https://images.unsplash.com/photo-1596462502278-27bfdd403348?w=400&h=400&fit=crop',
    'Sports': 'https://images.unsplash.com/photo-1461896836934-ffe7768e296a?w=400&h=400&fit=crop'
  };

  if (images[category]) {
    return images[category];
  }

  return PLACEHOLDER_IMAGE;
}

function populateCategorySelect(selectElement, includeAll) {
  if (!selectElement) {
    return;
  }

  if (includeAll) {
    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Categories';
    selectElement.appendChild(allOption);
  }

  for (let i = 0; i < CATEGORIES.length; i++) {
    const option = document.createElement('option');
    option.value = CATEGORIES[i];
    option.textContent = CATEGORIES[i];
    selectElement.appendChild(option);
  }
}

/* ===========================
   Image Upload Helpers
   Validates and converts uploaded images to Base64 for LocalStorage
=========================== */

function validateImageFile(file) {
  if (!file) {
    return { valid: false, message: 'No file selected.' };
  }

  let typeAllowed = false;
  for (let i = 0; i < ALLOWED_IMAGE_TYPES.length; i++) {
    if (file.type === ALLOWED_IMAGE_TYPES[i]) {
      typeAllowed = true;
      break;
    }
  }

  if (!typeAllowed) {
    return { valid: false, message: 'Please upload a PNG, JPG, GIF, or WebP image.' };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return { valid: false, message: 'Image must be smaller than 2 MB.' };
  }

  return { valid: true, message: '' };
}

function readImageAsBase64(file, callback) {
  const reader = new FileReader();

  reader.onload = function (event) {
    callback(event.target.result);
  };

  reader.onerror = function () {
    callback(null);
  };

  reader.readAsDataURL(file);
}

function getProductImage(product) {
  if (product && product.image) {
    return product.image;
  }
  return PLACEHOLDER_IMAGE;
}

function getUserAvatar(user) {
  if (user && user.avatar) {
    return user.avatar;
  }
  return AVATAR_PLACEHOLDER;
}

function hasUserAvatar(user) {
  if (user && user.avatar) {
    return true;
  }
  return false;
}

/* ===========================
   Image Upload Zone
   Modern drag-and-drop upload area with preview and validation
=========================== */

function initImageUploadZone(options) {
  const fileInput = document.getElementById(options.inputId);
  const dropzone = document.getElementById(options.dropzoneId);
  const selectedPanel = document.getElementById(options.selectedId);
  const preview = document.getElementById(options.previewId);
  const errorEl = document.getElementById(options.errorId);
  const removeBtn = options.removeBtnId ? document.getElementById(options.removeBtnId) : null;

  let currentImage = null;

  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
    dropzone.classList.remove('border-red-500', 'bg-red-50', 'dark:bg-red-900/20');
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
    dropzone.classList.remove('hidden');
    selectedPanel.classList.add('hidden');
    dropzone.classList.add('border-red-500', 'bg-red-50', 'dark:bg-red-900/20');
    fileInput.value = '';
  }

  function showEmptyState() {
    clearError();
    currentImage = null;
    dropzone.classList.remove('hidden');
    selectedPanel.classList.add('hidden');
    preview.src = '';
    preview.classList.remove('image-fade-in');
    fileInput.value = '';

    if (options.onImageReady) {
      options.onImageReady(null);
    }
  }

  function showPreviewState(imageSrc) {
    clearError();
    currentImage = imageSrc;
    dropzone.classList.add('hidden');
    selectedPanel.classList.remove('hidden');
    preview.src = imageSrc;
    preview.classList.remove('image-fade-in');
    void preview.offsetWidth;
    preview.classList.add('image-fade-in');
  }

  function processFile(file) {
    clearError();

    if (!file) {
      return;
    }

    const validation = validateImageFile(file);
    if (!validation.valid) {
      showError(validation.message);
      return;
    }

    readImageAsBase64(file, function (base64) {
      if (!base64) {
        showError('Could not read the image file. Please try another file.');
        return;
      }

      showPreviewState(base64);

      if (options.onImageReady) {
        options.onImageReady(base64);
      }
    });
  }

  fileInput.addEventListener('change', function () {
    processFile(fileInput.files[0]);
  });

  dropzone.addEventListener('dragover', function (event) {
    event.preventDefault();
    dropzone.classList.add('border-primary', 'bg-slate-100', 'dark:bg-slate-800');
  });

  dropzone.addEventListener('dragleave', function (event) {
    event.preventDefault();
    dropzone.classList.remove('border-primary', 'bg-slate-100', 'dark:bg-slate-800');
  });

  dropzone.addEventListener('drop', function (event) {
    event.preventDefault();
    dropzone.classList.remove('border-primary', 'bg-slate-100', 'dark:bg-slate-800');
    processFile(event.dataTransfer.files[0]);
  });

  if (removeBtn) {
    removeBtn.addEventListener('click', function (event) {
      event.preventDefault();
      showEmptyState();
    });
  }

  return {
    reset: showEmptyState,
    setPreview: function (imageSrc) {
      if (imageSrc) {
        showPreviewState(imageSrc);
        if (options.onImageReady) {
          options.onImageReady(imageSrc);
        }
      } else {
        showEmptyState();
      }
    },
    getCurrentImage: function () {
      return currentImage;
    }
  };
}
