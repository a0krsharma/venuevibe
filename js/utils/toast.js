/**
 * Toast Notification Utility
 * Provides simple toast notifications for user feedback
 */

// Toast container element
let toastContainer;

// Initialize the toast container if it doesn't exist
function initToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.style.position = 'fixed';
    toastContainer.style.top = '20px';
    toastContainer.style.right = '20px';
    toastContainer.style.zIndex = '1000';
    toastContainer.style.display = 'flex';
    toastContainer.style.flexDirection = 'column';
    toastContainer.style.gap = '10px';
    document.body.appendChild(toastContainer);
  }
}

/**
 * Show a toast notification
 * @param {string} message - The message to display
 * @param {string} type - The type of toast (success, error, warning, info)
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
function showToast(message, type = 'info', duration = 3000) {
  // Initialize container if needed
  initToastContainer();

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.style.padding = '12px 20px';
  toast.style.borderRadius = '4px';
  toast.style.color = 'white';
  toast.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
  toast.style.transition = 'opacity 0.3s, transform 0.3s';
  toast.style.transform = 'translateX(100%)';
  toast.style.opacity = '0';
  toast.textContent = message;

  // Set background color based on type
  const colors = {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6'
  };
  toast.style.backgroundColor = colors[type] || colors.info;

  // Add to container
  toastContainer.appendChild(toast);

  // Trigger reflow
  void toast.offsetWidth;

  // Animate in
  toast.style.transform = 'translateX(0)';
  toast.style.opacity = '1';

  // Remove after duration
  const timer = setTimeout(() => {
    toast.style.transform = 'translateX(100%)';
    toast.style.opacity = '0';
    
    // Remove from DOM after animation
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);

  // Return function to dismiss the toast
  return () => {
    clearTimeout(timer);
    toast.style.transform = 'translateX(100%)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  };
}

// Add helper methods for different toast types
showToast.success = (message, duration) => showToast(message, 'success', duration);
showToast.error = (message, duration) => showToast(message, 'error', duration);
showToast.warning = (message, duration) => showToast(message, 'warning', duration);
showToast.info = (message, duration) => showToast(message, 'info', duration);

// Export the showToast function
export { showToast };
