import DashboardView from './views/DashboardView.js';

class App {
  constructor() {
    this.dashboardView = null;
    
    this.currentView = 'dashboard';
    
    this.elements = {
      mainContent: document.getElementById('main-content'),
      pageTitle: document.getElementById('page-title'),
      pageSubtitle: document.getElementById('page-subtitle'),
      navItems: document.querySelectorAll('.nav-item'),
      views: document.querySelectorAll('.view'),
      
      mobileMenuBtn: document.getElementById('mobile-menu-btn'),
      sidebar: document.getElementById('sidebar'),
      sidebarOverlay: document.getElementById('sidebar-overlay'),
      
      currentDatetime: document.getElementById('current-datetime')
    };
  }

  async init() {
    try {
      console.log('🚀 Initializing Wanderlust App...');
      
      this.initDateTime();
      
      this.bindGlobalEvents();
      
      this.initNavigation();
      
      await this.initDashboard();
      
      this.updatePlansCount();
      
      console.log('✅ App initialized successfully!');
      
    } catch (error) {
      console.error('❌ Error initializing app:', error);
    }
  }

  async initDashboard() {
    try {
      this.dashboardView = new DashboardView();
      
      await this.dashboardView.init();
      
      console.log('✅ Dashboard View initialized');
    } catch (error) {
      console.error('❌ Error initializing Dashboard:', error);
      throw error;
    }
  }

  initDateTime() {
    const updateDateTime = () => {
      const now = new Date();
      
      const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      };
      
      const formatted = now.toLocaleString('en-US', options);
      
      if (this.elements.currentDatetime) {
        this.elements.currentDatetime.textContent = formatted;
      }
    };
    
    updateDateTime();
    
    setInterval(updateDateTime, 60000);
  }

  bindGlobalEvents() {
    if (this.elements.mobileMenuBtn) {
      this.elements.mobileMenuBtn.addEventListener('click', () => {
        this.toggleMobileMenu();
      });
    }
    
    if (this.elements.sidebarOverlay) {
      this.elements.sidebarOverlay.addEventListener('click', () => {
        this.closeMobileMenu();
      });
    }
    
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        this.closeMobileMenu();
      }
    });
  }

  initNavigation() {
    if (!this.elements.navItems) return;
    
    this.elements.navItems.forEach(navItem => {
      navItem.addEventListener('click', (e) => {
        e.preventDefault();
        
        const viewName = navItem.getAttribute('data-view');
        
        if (viewName) {
          this.navigateToView(viewName);
        }
      });
    });
  }

  navigateToView(viewName) {
    console.log(`📍 Navigating to: ${viewName}`);
    
    this.updateActiveNavItem(viewName);
    
    this.showView(viewName);
    
    this.updatePageTitle(viewName);
    
    this.currentView = viewName;
    
    this.closeMobileMenu();
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateActiveNavItem(viewName) {
    if (!this.elements.navItems) return;
    
    this.elements.navItems.forEach(item => {
      if (item.getAttribute('data-view') === viewName) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  showView(viewName) {
    if (!this.elements.views) return;
    
    this.elements.views.forEach(view => {
      if (view.id === `${viewName}-view`) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });
  }

  updatePageTitle(viewName) {
    const titles = {
      'dashboard': {
        title: 'Dashboard',
        subtitle: 'Welcome back! Ready to plan your next adventure?'
      },
      'holidays': {
        title: 'Public Holidays',
        subtitle: 'Explore holidays and plan your trips accordingly'
      },
      'events': {
        title: 'Events Explorer',
        subtitle: 'Discover concerts, sports, theatre and more'
      },
      'weather': {
        title: 'Weather Forecast',
        subtitle: 'Check 7-day weather forecasts for your destination'
      },
      'long-weekends': {
        title: 'Long Weekend Finder',
        subtitle: 'Find holidays near weekends for perfect getaways'
      },
      'currency': {
        title: 'Currency Converter',
        subtitle: 'Convert currencies with live exchange rates'
      },
      'sun-times': {
        title: 'Sunrise & Sunset Times',
        subtitle: 'Plan your activities around golden hour'
      },
      'my-plans': {
        title: 'My Saved Plans',
        subtitle: 'Your saved holidays, events, and trip ideas'
      }
    };
    
    const viewData = titles[viewName] || titles['dashboard'];
    
    if (this.elements.pageTitle) {
      this.elements.pageTitle.textContent = viewData.title;
    }
    
    if (this.elements.pageSubtitle) {
      this.elements.pageSubtitle.textContent = viewData.subtitle;
    }
  }

  toggleMobileMenu() {
    if (!this.elements.sidebar || !this.elements.sidebarOverlay) return;
    
    const isOpen = this.elements.sidebar.classList.contains('open');
    
    if (isOpen) {
      this.closeMobileMenu();
    } else {
      this.openMobileMenu();
    }
  }

  openMobileMenu() {
    if (!this.elements.sidebar || !this.elements.sidebarOverlay) return;
    
    this.elements.sidebar.classList.add('open');
    this.elements.sidebarOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  closeMobileMenu() {
    if (!this.elements.sidebar || !this.elements.sidebarOverlay) return;
    
    this.elements.sidebar.classList.remove('open');
    this.elements.sidebarOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  updatePlansCount() {
    const plansCountElement = document.getElementById('plans-count');
    
    if (!plansCountElement) return;
    
    const plans = this.getSavedPlans();
    const count = plans.length;
    
    if (count > 0) {
      plansCountElement.textContent = count;
      plansCountElement.classList.remove('hidden');
    } else {
      plansCountElement.classList.add('hidden');
    }
    
    const statSaved = document.getElementById('stat-saved');
    if (statSaved) {
      statSaved.textContent = count;
    }
  }

  getSavedPlans() {
    try {
      const plans = localStorage.getItem('wanderlust_plans');
      return plans ? JSON.parse(plans) : [];
    } catch (error) {
      console.error('Error getting saved plans:', error);
      return [];
    }
  }

  savePlan(plan) {
    try {
      const plans = this.getSavedPlans();
      
      plan.id = Date.now();
      plan.savedAt = new Date().toISOString();
      
      plans.push(plan);
      
      localStorage.setItem('wanderlust_plans', JSON.stringify(plans));
      
      this.updatePlansCount();
      
      return true;
    } catch (error) {
      console.error('Error saving plan:', error);
      return false;
    }
  }

  deletePlan(planId) {
    try {
      let plans = this.getSavedPlans();
      
      plans = plans.filter(plan => plan.id !== planId);
      
      localStorage.setItem('wanderlust_plans', JSON.stringify(plans));
      
      this.updatePlansCount();
      
      return true;
    } catch (error) {
      console.error('Error deleting plan:', error);
      return false;
    }
  }

  clearAllPlans() {
    try {
      localStorage.removeItem('wanderlust_plans');
      
      this.updatePlansCount();
      
      return true;
    } catch (error) {
      console.error('Error clearing plans:', error);
      return false;
    }
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const app = new App();
  
  await app.init();
  
  window.WanderlustApp = app;
  
  console.log('🌍 Wanderlust App is ready!');
});