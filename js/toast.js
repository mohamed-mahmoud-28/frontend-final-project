/* ===========================
   Toast Notifications
   Shows short feedback messages after user actions
=========================== */

function showToast(message, type) {
  if (!type) {
    type = 'info';
  }

  let container = document.getElementById('toast-container');

  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed top-4 right-4 z-[9999] flex flex-col gap-2';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  let colorClass = 'bg-primary';

  if (type === 'success') {
    colorClass = 'bg-green-600';
  } else if (type === 'error') {
    colorClass = 'bg-red-600';
  } else if (type === 'warning') {
    colorClass = 'bg-amber-500';
  }

  const toast = document.createElement('div');
  toast.className = colorClass + ' text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium transform transition-all duration-300 translate-x-full opacity-0';
  toast.textContent = message;
  toast.setAttribute('role', 'alert');
  container.appendChild(toast);

  requestAnimationFrame(function () {
    toast.classList.remove('translate-x-full', 'opacity-0');
  });

  setTimeout(function () {
    toast.classList.add('translate-x-full', 'opacity-0');
    setTimeout(function () {
      toast.remove();
    }, 300);
  }, 3000);
}
