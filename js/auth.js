/* ===========================
   User Authentication
   Handles login, registration, and profile updates using LocalStorage
=========================== */

function getSession() {
  return getData(STORAGE_KEYS.session);
}

function setSession(user, remember) {
  let expiresAt = Date.now() + 24 * 60 * 60 * 1000;

  if (remember) {
    expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
  }

  const session = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    expiresAt: expiresAt
  };

  setData(STORAGE_KEYS.session, session);
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
}

function normalizeUser(user) {
  if (!user.status) {
    user.status = 'active';
  }
  if (user.lastLogin === undefined) {
    user.lastLogin = null;
  }
  return user;
}

function getCurrentUser() {
  const session = getSession();
  if (!session) {
    return null;
  }

  if (session.expiresAt && Date.now() > session.expiresAt) {
    clearSession();
    return null;
  }

  const users = getUsers();
  let foundUser = null;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === session.userId) {
      foundUser = normalizeUser(users[i]);
      break;
    }
  }

  if (!foundUser) {
    clearSession();
    return null;
  }

  if (foundUser.status === 'blocked') {
    clearSession();
    return null;
  }

  return foundUser;
}

function isLoggedIn() {
  const user = getCurrentUser();
  if (user) {
    return true;
  }
  return false;
}

function isAdmin() {
  const user = getCurrentUser();
  if (user && user.role === 'admin') {
    return true;
  }
  return false;
}

function getAdminCount() {
  const users = getUsers();
  let count = 0;

  for (let i = 0; i < users.length; i++) {
    if (users[i].role === 'admin') {
      count = count + 1;
    }
  }

  return count;
}

function isLastAdmin(userId) {
  const users = getUsers();
  let targetUser = null;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      targetUser = users[i];
      break;
    }
  }

  if (!targetUser || targetUser.role !== 'admin') {
    return false;
  }

  return getAdminCount() <= 1;
}

function register(name, email, password) {
  if (!name || !email || !password) {
    return { success: false, message: 'All fields are required.' };
  }

  if (!validateEmail(email)) {
    return { success: false, message: 'Please enter a valid email address.' };
  }

  if (!validatePassword(password)) {
    return { success: false, message: 'Password must be at least 6 characters.' };
  }

  const users = getUsers();
  let emailExists = false;

  for (let i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === email.toLowerCase()) {
      emailExists = true;
      break;
    }
  }

  if (emailExists) {
    return { success: false, message: 'An account with this email already exists.' };
  }

  const newUser = {
    id: generateId(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: password,
    role: 'user',
    status: 'active',
    phone: '',
    address: '',
    avatar: '',
    createdAt: new Date().toISOString(),
    lastLogin: null
  };

  users.push(newUser);
  saveUsers(users);
  setSession(newUser, false);

  return { success: true, message: 'Account created successfully!', user: newUser };
}

function login(email, password, remember) {
  if (!email || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  const users = getUsers();
  let foundUser = null;
  let userIndex = -1;

  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    if (user.email.toLowerCase() === email.trim().toLowerCase() && user.password === password) {
      foundUser = normalizeUser(user);
      userIndex = i;
      break;
    }
  }

  if (!foundUser) {
    return { success: false, message: 'Invalid email or password.' };
  }

  if (foundUser.status === 'blocked') {
    return { success: false, message: 'Your account has been blocked. Contact support.' };
  }

  foundUser.lastLogin = new Date().toISOString();
  users[userIndex] = foundUser;
  saveUsers(users);

  setSession(foundUser, remember);
  return { success: true, message: 'Welcome back, ' + foundUser.name + '!', user: foundUser };
}

function logout() {
  clearSession();
  showToast('You have been logged out.', 'info');
  window.location.href = 'index.html';
}

function updateProfile(userId, data) {
  const users = getUsers();
  let userIndex = -1;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      userIndex = i;
      break;
    }
  }

  if (userIndex === -1) {
    return { success: false, message: 'User not found.' };
  }

  if (data.email) {
    for (let i = 0; i < users.length; i++) {
      if (users[i].email.toLowerCase() === data.email.toLowerCase() && users[i].id !== userId) {
        return { success: false, message: 'Email is already in use.' };
      }
    }
  }

  const currentUser = normalizeUser(users[userIndex]);
  const updatedUser = {
    id: currentUser.id,
    name: data.name || currentUser.name,
    email: data.email || currentUser.email,
    password: currentUser.password,
    role: currentUser.role,
    status: currentUser.status,
    phone: data.phone !== undefined ? data.phone : currentUser.phone,
    address: data.address !== undefined ? data.address : currentUser.address,
    avatar: data.avatar !== undefined ? data.avatar : currentUser.avatar,
    createdAt: currentUser.createdAt,
    lastLogin: currentUser.lastLogin
  };

  if (data.password) {
    if (!validatePassword(data.password)) {
      return { success: false, message: 'Password must be at least 6 characters.' };
    }
    updatedUser.password = data.password;
  }

  users[userIndex] = updatedUser;
  saveUsers(users);

  const session = getSession();
  if (session && session.userId === userId) {
    setSession(updatedUser, true);
  }

  return { success: true, message: 'Profile updated successfully!', user: updatedUser };
}

/* ===========================
   Admin User Actions
   Role changes, blocking, and deletion with security checks
=========================== */

function deleteUser(userId, currentUserId) {
  if (userId === currentUserId) {
    return { success: false, message: 'You cannot delete your own account.' };
  }

  const users = getUsers();
  let userToDelete = null;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      userToDelete = users[i];
      break;
    }
  }

  if (!userToDelete) {
    return { success: false, message: 'User not found.' };
  }

  if (isLastAdmin(userId)) {
    return { success: false, message: 'Cannot delete the last admin account.' };
  }

  const filtered = users.filter(function (user) {
    return user.id !== userId;
  });

  saveUsers(filtered);
  return { success: true, message: 'User deleted successfully.' };
}

function changeUserRole(userId, newRole, currentUserId) {
  if (userId === currentUserId) {
    return { success: false, message: 'You cannot change your own role.' };
  }

  if (newRole !== 'user' && newRole !== 'admin') {
    return { success: false, message: 'Invalid role selected.' };
  }

  const users = getUsers();
  let userIndex = -1;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      userIndex = i;
      break;
    }
  }

  if (userIndex === -1) {
    return { success: false, message: 'User not found.' };
  }

  const targetUser = users[userIndex];

  if (targetUser.role === 'admin' && newRole === 'user' && isLastAdmin(userId)) {
    return { success: false, message: 'Cannot change role of the last admin.' };
  }

  users[userIndex].role = newRole;
  saveUsers(users);

  return { success: true, message: 'Role updated to ' + newRole + '.', user: users[userIndex] };
}

function toggleUserBlock(userId, currentUserId) {
  if (userId === currentUserId) {
    return { success: false, message: 'You cannot block your own account.' };
  }

  const users = getUsers();
  let userIndex = -1;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      userIndex = i;
      break;
    }
  }

  if (userIndex === -1) {
    return { success: false, message: 'User not found.' };
  }

  const targetUser = normalizeUser(users[userIndex]);
  let newStatus = 'blocked';
  let message = 'User has been blocked.';

  if (targetUser.status === 'blocked') {
    newStatus = 'active';
    message = 'User has been unblocked.';
  }

  if (targetUser.role === 'admin' && newStatus === 'blocked' && isLastAdmin(userId)) {
    return { success: false, message: 'Cannot block the last admin account.' };
  }

  users[userIndex].status = newStatus;
  saveUsers(users);

  return { success: true, message: message, user: users[userIndex] };
}

function adminUpdateUser(userId, data, currentUserId) {
  const users = getUsers();
  let userIndex = -1;

  for (let i = 0; i < users.length; i++) {
    if (users[i].id === userId) {
      userIndex = i;
      break;
    }
  }

  if (userIndex === -1) {
    return { success: false, message: 'User not found.' };
  }

  const currentUser = normalizeUser(users[userIndex]);

  if (!data.name || !data.name.trim()) {
    return { success: false, message: 'Name is required.' };
  }

  if (!data.email || !validateEmail(data.email)) {
    return { success: false, message: 'Please enter a valid email.' };
  }

  for (let i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === data.email.toLowerCase() && users[i].id !== userId) {
      return { success: false, message: 'Email is already in use.' };
    }
  }

  if (data.role && data.role !== currentUser.role) {
    if (userId === currentUserId) {
      return { success: false, message: 'You cannot change your own role.' };
    }

    if (currentUser.role === 'admin' && data.role === 'user' && isLastAdmin(userId)) {
      return { success: false, message: 'Cannot change role of the last admin.' };
    }
  }

  if (data.status === 'blocked' && userId === currentUserId) {
    return { success: false, message: 'You cannot block your own account.' };
  }

  if (data.status === 'blocked' && currentUser.role === 'admin' && isLastAdmin(userId)) {
    return { success: false, message: 'Cannot block the last admin account.' };
  }

  const updatedUser = {
    id: currentUser.id,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    password: currentUser.password,
    role: data.role || currentUser.role,
    status: data.status || currentUser.status,
    phone: currentUser.phone,
    address: currentUser.address,
    avatar: data.avatar !== undefined ? data.avatar : currentUser.avatar,
    createdAt: currentUser.createdAt,
    lastLogin: currentUser.lastLogin
  };

  users[userIndex] = updatedUser;
  saveUsers(users);

  return { success: true, message: 'User updated successfully.', user: updatedUser };
}

function requireAuth(redirectUrl) {
  if (!isLoggedIn()) {
    const page = redirectUrl || window.location.pathname;
    window.location.href = 'login.html?redirect=' + encodeURIComponent(page);
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!isAdmin()) {
    showToast('Admin access required.', 'error');
    window.location.href = 'index.html';
    return false;
  }
  return true;
}
