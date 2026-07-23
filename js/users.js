/* ===========================
   User Management (Admin)
   Handles user listing, filtering, stats, and admin actions
=========================== */

function getUserStats() {
  const users = getUsers();
  let totalUsers = users.length;
  let totalAdmins = 0;
  let totalActive = 0;
  let totalBlocked = 0;

  for (let i = 0; i < users.length; i++) {
    const user = normalizeUser(users[i]);

    if (user.role === 'admin') {
      totalAdmins = totalAdmins + 1;
    }

    if (user.status === 'active') {
      totalActive = totalActive + 1;
    }

    if (user.status === 'blocked') {
      totalBlocked = totalBlocked + 1;
    }
  }

  return {
    totalUsers: totalUsers,
    totalAdmins: totalAdmins,
    totalActive: totalActive,
    totalBlocked: totalBlocked
  };
}

function filterUsers(query, roleFilter, statusFilter) {
  let users = getUsers();

  if (query) {
    const searchText = query.toLowerCase();
    users = users.filter(function (user) {
      return user.name.toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText);
    });
  }

  if (roleFilter && roleFilter !== 'all') {
    users = users.filter(function (user) {
      return user.role === roleFilter;
    });
  }

  if (statusFilter && statusFilter !== 'all') {
    users = users.filter(function (user) {
      return normalizeUser(user).status === statusFilter;
    });
  }

  users.sort(function (a, b) {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return users;
}

function renderUserStatsCards() {
  const stats = getUserStats();

  return '<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">' +
    '<div class="bg-white dark:bg-[#1a242f] rounded-xl p-5 border border-slate-200 dark:border-slate-800">' +
    '<p class="text-sm text-gray-500">Total Users</p>' +
    '<p id="user-stat-total" class="text-2xl font-bold text-primary mt-1">' + stats.totalUsers + '</p></div>' +
    '<div class="bg-white dark:bg-[#1a242f] rounded-xl p-5 border border-slate-200 dark:border-slate-800">' +
    '<p class="text-sm text-gray-500">Total Admins</p>' +
    '<p id="user-stat-admins" class="text-2xl font-bold text-primary mt-1">' + stats.totalAdmins + '</p></div>' +
    '<div class="bg-white dark:bg-[#1a242f] rounded-xl p-5 border border-slate-200 dark:border-slate-800">' +
    '<p class="text-sm text-gray-500">Active Users</p>' +
    '<p id="user-stat-active" class="text-2xl font-bold text-green-600 mt-1">' + stats.totalActive + '</p></div>' +
    '<div class="bg-white dark:bg-[#1a242f] rounded-xl p-5 border border-slate-200 dark:border-slate-800">' +
    '<p class="text-sm text-gray-500">Blocked Users</p>' +
    '<p id="user-stat-blocked" class="text-2xl font-bold text-red-500 mt-1">' + stats.totalBlocked + '</p></div>' +
    '</div>';
}

function updateUserStatsCards() {
  const stats = getUserStats();
  const totalEl = document.getElementById('user-stat-total');
  const adminsEl = document.getElementById('user-stat-admins');
  const activeEl = document.getElementById('user-stat-active');
  const blockedEl = document.getElementById('user-stat-blocked');

  if (totalEl) totalEl.textContent = stats.totalUsers;
  if (adminsEl) adminsEl.textContent = stats.totalAdmins;
  if (activeEl) activeEl.textContent = stats.totalActive;
  if (blockedEl) blockedEl.textContent = stats.totalBlocked;
}

function renderUserRow(user, currentUserId) {
  const normalized = normalizeUser(user);
  const avatarSrc = getUserAvatar(user);
  const isSelf = user.id === currentUserId;
  const isLast = isLastAdmin(user.id);

  let statusClass = 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
  if (normalized.status === 'blocked') {
    statusClass = 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
  }

  let roleSelect = '';
  if (isSelf || isLast) {
    roleSelect = '<span class="text-xs font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary capitalize">' + normalized.role + '</span>';
  } else {
    roleSelect = '<select class="role-select text-xs rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 py-1 px-2" data-id="' + user.id + '" aria-label="Change role for ' + escapeHtml(user.name) + '">' +
      '<option value="user"' + (normalized.role === 'user' ? ' selected' : '') + '>User</option>' +
      '<option value="admin"' + (normalized.role === 'admin' ? ' selected' : '') + '>Admin</option>' +
      '</select>';
  }

  let actionsHtml = '';

  if (!isSelf) {
    actionsHtml += '<button class="edit-user text-primary hover:underline mr-2" data-id="' + user.id + '" aria-label="Edit ' + escapeHtml(user.name) + '">Edit</button>';

    if (normalized.status === 'active') {
      actionsHtml += '<button class="block-user text-amber-600 hover:underline mr-2" data-id="' + user.id + '">Block</button>';
    } else {
      actionsHtml += '<button class="unblock-user text-green-600 hover:underline mr-2" data-id="' + user.id + '">Unblock</button>';
    }

    if (!isLast) {
      actionsHtml += '<button class="delete-user text-red-500 hover:underline" data-id="' + user.id + '">Delete</button>';
    } else {
      actionsHtml += '<span class="text-gray-400 text-xs">Protected</span>';
    }
  } else {
    actionsHtml = '<span class="text-gray-400 text-xs">You</span>';
  }

  return '<tr class="border-t border-slate-200 dark:border-slate-700">' +
    '<td class="p-3">' +
    '<img src="' + avatarSrc + '" alt="' + escapeHtml(user.name) + ' avatar" class="size-10 rounded-full object-cover" loading="lazy">' +
    '</td>' +
    '<td class="p-3 font-medium">' + escapeHtml(user.name) + '</td>' +
    '<td class="p-3">' + escapeHtml(user.email) + '</td>' +
    '<td class="p-3">' + roleSelect + '</td>' +
    '<td class="p-3"><span class="text-xs font-semibold px-2 py-1 rounded-full capitalize ' + statusClass + '">' + normalized.status + '</span></td>' +
    '<td class="p-3 text-gray-500 text-xs">' + formatDate(user.createdAt) + '</td>' +
    '<td class="p-3 text-gray-500 text-xs">' + formatDateTime(normalized.lastLogin) + '</td>' +
    '<td class="p-3 text-right whitespace-nowrap">' + actionsHtml + '</td>' +
    '</tr>';
}

function renderUsersTableContent(users, currentUserId) {
  if (users.length === 0) {
    return '<p class="text-gray-500 py-8 text-center">No users found matching your filters.</p>';
  }

  let html = '<div class="overflow-x-auto">' +
    '<table class="w-full text-sm bg-white dark:bg-[#1a242f] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">' +
    '<thead class="bg-slate-50 dark:bg-slate-800"><tr>' +
    '<th class="text-left p-3">Avatar</th>' +
    '<th class="text-left p-3">Name</th>' +
    '<th class="text-left p-3">Email</th>' +
    '<th class="text-left p-3">Role</th>' +
    '<th class="text-left p-3">Status</th>' +
    '<th class="text-left p-3">Join Date</th>' +
    '<th class="text-left p-3">Last Login</th>' +
    '<th class="text-right p-3">Actions</th>' +
    '</tr></thead><tbody>';

  users.forEach(function (user) {
    html += renderUserRow(user, currentUserId);
  });

  html += '</tbody></table></div>';
  return html;
}

function bindUserTableActions(container, currentUserId, onUpdate) {
  if (!container) {
    return;
  }

  container.querySelectorAll('.role-select').forEach(function (select) {
    select.addEventListener('change', function () {
      const result = changeUserRole(select.dataset.id, select.value, currentUserId);
      const toastType = result.success ? 'success' : 'error';
      showToast(result.message, toastType);
      if (onUpdate) {
        onUpdate();
      }
    });
  });

  container.querySelectorAll('.edit-user').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openEditUserModal(btn.dataset.id);
    });
  });

  container.querySelectorAll('.block-user').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const result = toggleUserBlock(btn.dataset.id, currentUserId);
      const toastType = result.success ? 'success' : 'error';
      showToast(result.message, toastType);
      if (onUpdate) {
        onUpdate();
      }
    });
  });

  container.querySelectorAll('.unblock-user').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const result = toggleUserBlock(btn.dataset.id, currentUserId);
      const toastType = result.success ? 'success' : 'error';
      showToast(result.message, toastType);
      if (onUpdate) {
        onUpdate();
      }
    });
  });

  container.querySelectorAll('.delete-user').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        const result = deleteUser(btn.dataset.id, currentUserId);
        const toastType = result.success ? 'success' : 'error';
        showToast(result.message, toastType);
        if (onUpdate) {
          onUpdate();
        }
      }
    });
  });
}

/* ===========================
   Edit User Modal
   Opens a modal to edit user details from the admin panel
=========================== */

var editUserAvatarUpload = null;
var editUserSelectedAvatar = null;
var editUserExistingAvatar = null;

function openEditUserModal(userId) {
  const users = getUsers();
  let user = null;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      user = normalizeUser(users[i]);
      break;
    }
  }

  if (!user) {
    showToast('User not found.', 'error');
    return;
  }

  const modal = document.getElementById('edit-user-modal');
  const currentAdmin = getCurrentUser();
  const isSelf = user.id === currentAdmin.id;
  const isLast = isLastAdmin(user.id);

  document.getElementById('edit-user-id').value = user.id;
  document.getElementById('edit-user-name').value = user.name;
  document.getElementById('edit-user-email').value = user.email;

  const roleSelect = document.getElementById('edit-user-role');
  roleSelect.value = user.role;
  roleSelect.disabled = isSelf || isLast;

  const statusSelect = document.getElementById('edit-user-status');
  statusSelect.value = user.status;
  statusSelect.disabled = isSelf || isLast;

  editUserSelectedAvatar = null;
  editUserExistingAvatar = user.avatar || '';

  if (!editUserAvatarUpload) {
    editUserAvatarUpload = initImageUploadZone({
      inputId: 'edit-user-avatar-file',
      dropzoneId: 'edit-user-avatar-dropzone',
      selectedId: 'edit-user-avatar-selected',
      previewId: 'edit-user-avatar-preview',
      errorId: 'edit-user-avatar-error',
      removeBtnId: 'edit-user-avatar-remove',
      onImageReady: function (base64) {
        editUserSelectedAvatar = base64;
        if (base64 === null) {
          editUserExistingAvatar = '';
        }
      }
    });
  }

  if (user.avatar) {
    editUserAvatarUpload.setPreview(user.avatar);
  } else {
    editUserAvatarUpload.reset();
  }

  modal.classList.remove('hidden');
}

function closeEditUserModal() {
  document.getElementById('edit-user-modal').classList.add('hidden');
  editUserSelectedAvatar = null;
  editUserExistingAvatar = null;

  if (editUserAvatarUpload) {
    editUserAvatarUpload.reset();
  }
}

function saveEditUserForm(event) {
  event.preventDefault();

  const userId = document.getElementById('edit-user-id').value;
  const currentAdmin = getCurrentUser();

  let avatar = editUserExistingAvatar;
  if (editUserSelectedAvatar) {
    avatar = editUserSelectedAvatar;
  }

  const data = {
    name: document.getElementById('edit-user-name').value,
    email: document.getElementById('edit-user-email').value,
    role: document.getElementById('edit-user-role').value,
    status: document.getElementById('edit-user-status').value,
    avatar: avatar
  };

  const result = adminUpdateUser(userId, data, currentAdmin.id);
  const toastType = result.success ? 'success' : 'error';
  showToast(result.message, toastType);

  if (result.success) {
    closeEditUserModal();
    if (window.refreshUsersPanel) {
      window.refreshUsersPanel();
    }
    if (window.refreshDashboardStats) {
      window.refreshDashboardStats();
    }
  }
}
