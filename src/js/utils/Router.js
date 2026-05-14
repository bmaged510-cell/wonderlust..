class Router {
  constructor() {
    this.routes = {
      '/': 'dashboard',
      '/dashboard': 'dashboard',
      '/holidays': 'holidays',
      '/events': 'events',
      '/weather': 'weather',
      '/long-weekends': 'long-weekends',
      '/currency': 'currency',
      '/sun-times': 'sun-times',
      '/my-plans': 'my-plans'
    };
    
    this.currentRoute = '/dashboard';
    this.listeners = [];
  }

  init() {
    window.addEventListener('popstate', () => {
      this.handleRouteChange();
    });
    
    this.handleRouteChange();
  }

  navigateTo(path) {
    if (this.currentRoute === path) return;
    
    window.history.pushState({}, '', path);
    
    this.currentRoute = path;
    
    this.notifyListeners(path);
  }

  handleRouteChange() {
    const path = window.location.pathname;
    
    const viewName = this.routes[path] || 'dashboard';
    
    this.currentRoute = path;
    this.notifyListeners(path, viewName);
  }

  getViewName(path = null) {
    const routePath = path || this.currentRoute;
    return this.routes[routePath] || 'dashboard';
  }

  getCurrentRoute() {
    return this.currentRoute;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notifyListeners(path, viewName = null) {
    const view = viewName || this.getViewName(path);
    
    this.listeners.forEach(listener => {
      listener(path, view);
    });
  }
}

export default new Router();