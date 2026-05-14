export function $(selector) {
  return document.querySelector(selector);
}

export function $$(selector) {
  return document.querySelectorAll(selector);
}

export function createElement(tag, className = '', innerHTML = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (innerHTML) element.innerHTML = innerHTML;
  return element;
}

export function addClass(element, className) {
  if (element) element.classList.add(className);
}

export function removeClass(element, className) {
  if (element) element.classList.remove(className);
}

export function toggleClass(element, className) {
  if (element) element.classList.toggle(className);
}

export function hasClass(element, className) {
  return element ? element.classList.contains(className) : false;
}

export function show(element) {
  if (element) removeClass(element, 'hidden');
}

export function hide(element) {
  if (element) addClass(element, 'hidden');
}

export function toggle(element) {
  if (element) toggleClass(element, 'hidden');
}

export function setHTML(element, html) {
  if (element) element.innerHTML = html;
}

export function setText(element, text) {
  if (element) element.textContent = text;
}

export function getValue(element) {
  return element ? element.value : '';
}

export function setValue(element, value) {
  if (element) element.value = value;
}

export function setAttribute(element, attribute, value) {
  if (element) element.setAttribute(attribute, value);
}

export function getAttribute(element, attribute) {
  return element ? element.getAttribute(attribute) : null;
}

export function on(element, event, handler) {
  if (element) element.addEventListener(event, handler);
}

export function off(element, event, handler) {
  if (element) element.removeEventListener(event, handler);
}

export function onAll(elements, event, handler) {
  elements.forEach(element => on(element, event, handler));
}

export function clearElement(element) {
  if (element) element.innerHTML = '';
}

export function appendChild(parent, child) {
  if (parent && child) parent.appendChild(child);
}

export function showLoading(message = 'Loading...') {
  const overlay = $('#loading-overlay');
  const text = $('#loading-text');
  
  if (text) setText(text, message);
  if (overlay) show(overlay);
}

export function hideLoading() {
  const overlay = $('#loading-overlay');
  if (overlay) hide(overlay);
}

export function showToast(message, type = 'info', duration = 3000) {
  const container = $('#toast-container');
  if (!container) return;

  const toast = createElement('div', `toast toast-${type}`);
  
  const iconMap = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-circle',
    warning: 'fa-exclamation-triangle',
    info: 'fa-info-circle'
  };

  toast.innerHTML = `
    <i class="fas ${iconMap[type] || iconMap.info}"></i>
    <span>${message}</span>
  `;

  appendChild(container, toast);

  setTimeout(() => addClass(toast, 'show'), 10);

  setTimeout(() => {
    removeClass(toast, 'show');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

export function showAlert(options) {
  if (typeof Swal !== 'undefined') {
    return Swal.fire(options);
  } else {
    alert(options.text || options.title);
  }
}

export function showConfirm(title, text) {
  if (typeof Swal !== 'undefined') {
    return Swal.fire({
      title: title,
      text: text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });
  } else {
    return Promise.resolve({ isConfirmed: confirm(text) });
  }
}