import { $, show, hide, showToast, setHTML, setText, on, showConfirm } from '../utils/DOMHelpers.js';

class MyPlansView {
  constructor() {
    this.elements = {
      view: $('#my-plans-view'),
      content: $('#plans-content'),
      clearAllBtn: $('#clear-all-plans-btn'),
      startExploringBtn: $('#start-exploring-btn'),
      filterButtons: document.querySelectorAll('.plan-filter'),
      filterCounts: {
        all: $('#filter-all-count'),
        holiday: $('#filter-holiday-count'),
        event: $('#filter-event-count'),
        lw: $('#filter-lw-count')
      }
    };
    
    this.plans = [];
    this.currentFilter = 'all';
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return;
    
    this.bindEvents();
    
    this.isInitialized = true;
  }

  bindEvents() {
    if (this.elements.clearAllBtn) {
      on(this.elements.clearAllBtn, 'click', () => {
        this.clearAllPlans();
      });
    }

    if (this.elements.startExploringBtn) {
      on(this.elements.startExploringBtn, 'click', () => {
        if (window.WanderlustApp) {
          window.WanderlustApp.navigateToView('dashboard');
        }
      });
    }

    this.elements.filterButtons.forEach(btn => {
      on(btn, 'click', () => {
        const filter = btn.getAttribute('data-filter');
        this.setFilter(filter);
      });
    });
  }

  loadData() {
    if (window.WanderlustApp) {
      this.plans = window.WanderlustApp.getSavedPlans();
    } else {
      this.plans = this.getPlansFromLocalStorage();
    }

    this.updateFilterCounts();

    this.render();
  }

  render() {
    if (!this.plans || this.plans.length === 0) {
      this.showEmptyState();
      return;
    }

    const filteredPlans = this.filterPlans(this.plans, this.currentFilter);

    if (filteredPlans.length === 0) {
      this.showEmptyState(`No ${this.currentFilter === 'all' ? '' : this.currentFilter} plans saved`);
      return;
    }

    let html = '';

    filteredPlans.forEach(plan => {
      html += this.renderPlanCard(plan);
    });

    setHTML(this.elements.content, html);

    this.bindDeleteButtons();
  }

  renderPlanCard(plan) {
    const date = new Date(plan.date);
    const dateFormatted = date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });

    const icon = this.getPlanIcon(plan.type);
    const color = this.getPlanColor(plan.type);

    return `
      <div class="plan-card plan-${plan.type}">
        <div class="plan-card-header">
          <div class="plan-icon ${color}">
            <i class="fa-solid ${icon}"></i>
          </div>
          <span class="plan-type-badge">${this.formatPlanType(plan.type)}</span>
        </div>
        <h3>${plan.name}</h3>
        <div class="plan-card-info">
          <div class="plan-info-item">
            <i class="fa-regular fa-calendar"></i>
            <span>${dateFormatted}</span>
          </div>
          <div class="plan-info-item">
            <i class="fa-solid fa-location-dot"></i>
            <span>${plan.city || plan.country}</span>
          </div>
        </div>
        ${this.renderPlanDetails(plan)}
        <div class="plan-card-footer">
          <button class="btn-delete-plan" data-plan-id="${plan.id}">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
          <span class="plan-saved-date">Saved ${this.getRelativeTime(plan.savedAt)}</span>
        </div>
      </div>
    `;
  }

  renderPlanDetails(plan) {
    if (plan.type === 'holiday') {
      return `
        <div class="plan-details">
          <span class="detail-tag">${plan.details.dayOfWeek}</span>
          <span class="detail-tag">${plan.details.localName || plan.name}</span>
        </div>
      `;
    }

    if (plan.type === 'event') {
      return `
        <div class="plan-details">
          <span class="detail-tag">${plan.details.category}</span>
          <span class="detail-tag">${plan.details.venue}</span>
        </div>
      `;
    }

    if (plan.type === 'longweekend') {
      return `
        <div class="plan-details">
          <span class="detail-tag">${plan.details.days} days</span>
          <span class="detail-tag">${plan.details.bridgeDayNeeded ? 'Bridge day needed' : 'No extra days off'}</span>
        </div>
      `;
    }

    return '';
  }

  getPlanIcon(type) {
    const icons = {
      holiday: 'fa-calendar-check',
      event: 'fa-ticket',
      longweekend: 'fa-umbrella-beach'
    };
    return icons[type] || 'fa-heart';
  }

  getPlanColor(type) {
    const colors = {
      holiday: 'success',
      event: 'warning',
      longweekend: 'danger'
    };
    return colors[type] || 'primary';
  }

  formatPlanType(type) {
    const types = {
      holiday: 'Holiday',
      event: 'Event',
      longweekend: 'Long Weekend'
    };
    return types[type] || type;
  }

  getRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  filterPlans(plans, filter) {
    if (filter === 'all') return plans;
    return plans.filter(plan => plan.type === filter);
  }

  setFilter(filter) {
    this.currentFilter = filter;

    this.elements.filterButtons.forEach(btn => {
      if (btn.getAttribute('data-filter') === filter) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    this.render();
  }

  updateFilterCounts() {
    const counts = {
      all: this.plans.length,
      holiday: this.plans.filter(p => p.type === 'holiday').length,
      event: this.plans.filter(p => p.type === 'event').length,
      lw: this.plans.filter(p => p.type === 'longweekend').length
    };

    if (this.elements.filterCounts.all) setText(this.elements.filterCounts.all, counts.all);
    if (this.elements.filterCounts.holiday) setText(this.elements.filterCounts.holiday, counts.holiday);
    if (this.elements.filterCounts.event) setText(this.elements.filterCounts.event, counts.event);
    if (this.elements.filterCounts.lw) setText(this.elements.filterCounts.lw, counts.lw);
  }

  bindDeleteButtons() {
    const deleteButtons = this.elements.content.querySelectorAll('.btn-delete-plan');
    
    deleteButtons.forEach(btn => {
      on(btn, 'click', async (e) => {
        e.stopPropagation();
        
        const planId = btn.getAttribute('data-plan-id');
        
        const result = await showConfirm(
          'Delete Plan?',
          'Are you sure you want to delete this plan?'
        );

        if (result.isConfirmed) {
          this.deletePlan(planId);
        }
      });
    });
  }

  deletePlan(planId) {
    if (window.WanderlustApp) {
      const success = window.WanderlustApp.deletePlan(parseInt(planId));
      
      if (success) {
        showToast('Plan deleted successfully', 'success');
        this.loadData();
      } else {
        showToast('Failed to delete plan', 'error');
      }
    }
  }

  async clearAllPlans() {
    if (this.plans.length === 0) {
      showToast('No plans to clear', 'info');
      return;
    }

    const result = await showConfirm(
      'Clear All Plans?',
      'Are you sure you want to delete all your saved plans? This action cannot be undone.'
    );

    if (result.isConfirmed) {
      if (window.WanderlustApp) {
        const success = window.WanderlustApp.clearAllPlans();
        
        if (success) {
          showToast('All plans cleared successfully', 'success');
          this.loadData();
        } else {
          showToast('Failed to clear plans', 'error');
        }
      }
    }
  }

  getPlansFromLocalStorage() {
    try {
      const plans = localStorage.getItem('wanderlust_plans');
      return plans ? JSON.parse(plans) : [];
    } catch (error) {
      console.error('Error getting plans from localStorage:', error);
      return [];
    }
  }

  showEmptyState(message = 'No Saved Plans Yet') {
    const html = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
        <h3>${message}</h3>
        <p>Start exploring and save holidays, events, or long weekends you like!</p>
        <button class="btn-primary" id="start-exploring-btn">
          <i class="fa-solid fa-compass"></i> Start Exploring
        </button>
      </div>
    `;

    setHTML(this.elements.content, html);

    const btn = $('#start-exploring-btn');
    if (btn) {
      on(btn, 'click', () => {
        if (window.WanderlustApp) {
          window.WanderlustApp.navigateToView('dashboard');
        }
      });
    }
  }

  show() {
    if (!this.isInitialized) {
      this.init();
    }
    this.loadData();
  }

  hide() {
  }
}

export default MyPlansView;