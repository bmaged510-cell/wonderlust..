import StateManager from '../utils/StateManager.js';
import HolidaysService from '../services/HolidaysService.js';
import { $, show, hide, showLoading, hideLoading, showToast, setHTML, setText } from '../utils/DOMHelpers.js';

class LongWeekendsView {
  constructor() {
    this.elements = {
      view: $('#long-weekends-view'),
      content: $('#lw-content'),
      selection: $('.view-header-selection'),
      emptyState: null
    };
    
    this.longWeekends = [];
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return;
    
    StateManager.subscribe((event, data) => {
      if (event === 'selection-changed' || event === 'country-changed' || event === 'year-changed' || event === 'holidays-loaded') {
        this.loadData();
      }
    });
    
    this.isInitialized = true;
  }

  async loadData() {
    const country = StateManager.getSelectedCountry();
    const year = StateManager.getSelectedYear();
    
    if (!country) {
      this.showEmptyState('No Country Selected', 'Select a country from the dashboard to discover long weekend opportunities');
      return;
    }

    try {
      showLoading('Calculating long weekends...');
      
      let holidays = StateManager.getHolidays();
      
      if (!holidays || holidays.length === 0) {
        holidays = await HolidaysService.getHolidays(country.code, year);
        StateManager.setHolidays(holidays);
      }
      
      this.longWeekends = HolidaysService.calculateLongWeekends(holidays, year);
      
      StateManager.setLongWeekends(this.longWeekends);
      
      this.render();
      
      hideLoading();
      
    } catch (error) {
      console.error('Error loading long weekends:', error);
      hideLoading();
      this.showEmptyState('Failed to Load Long Weekends', 'Could not calculate long weekends. Please try again.');
      showToast('Failed to load long weekends', 'error');
    }
  }

  render() {
    if (!this.longWeekends || this.longWeekends.length === 0) {
      this.showEmptyState('No Long Weekends Found', 'No long weekend opportunities found for this year.');
      return;
    }

    const country = StateManager.getSelectedCountry();
    const year = StateManager.getSelectedYear();

    this.updateSelectionBadge(country, year);

    let html = '';

    this.longWeekends.forEach((lw, index) => {
      html += this.renderLongWeekendCard(lw, index + 1);
    });

    setHTML(this.elements.content, html);

    this.bindSaveButtons();
  }

  renderLongWeekendCard(lw, index) {
    const startDate = new Date(lw.startDate);
    const endDate = new Date(lw.endDate);
    
    const startFormatted = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endFormatted = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const daysHtml = this.renderDaysVisual(lw);

    return `
      <div class="lw-card">
        <div class="lw-card-header">
          <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${lw.days} Days</span>
          <button class="holiday-action-btn" data-type="longweekend" data-id="${lw.id}">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <h3>Long Weekend #${index}</h3>
        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i> ${startFormatted} - ${endFormatted}
        </div>
        <div class="lw-info-box ${lw.bridgeDayNeeded ? 'warning' : 'success'}">
          <i class="fa-solid fa-${lw.bridgeDayNeeded ? 'info-circle' : 'check-circle'}"></i>
          ${lw.bridgeDayNeeded ? 'Requires taking a bridge day off' : 'No extra days off needed!'}
        </div>
        <div class="lw-days-visual">
          ${daysHtml}
        </div>
      </div>
    `;
  }

  renderDaysVisual(lw) {
    const startDate = new Date(lw.startDate);
    const endDate = new Date(lw.endDate);
    const days = [];
    
    let currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dayOfWeek = currentDate.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      
      days.push({
        name: currentDate.toLocaleDateString('en-US', { weekday: 'short' }),
        num: currentDate.getDate(),
        isWeekend: isWeekend
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
      
      if (days.length >= 7) break;
    }

    return days.map(day => `
      <div class="lw-day ${day.isWeekend ? 'weekend' : ''}">
        <span class="name">${day.name}</span>
        <span class="num">${day.num}</span>
      </div>
    `).join('');
  }

  updateSelectionBadge(country, year) {
    const selectionBadges = document.querySelectorAll('#long-weekends-view .view-header-selection .current-selection-badge');
    
    selectionBadges.forEach(badge => {
      const html = `
        <img src="${country.flag}" alt="${country.name}" class="selection-flag">
        <span>${country.name}</span>
        <span class="selection-year">${year}</span>
      `;
      setHTML(badge, html);
    });
  }

  bindSaveButtons() {
    const saveButtons = this.elements.content.querySelectorAll('.holiday-action-btn');
    
    saveButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        const lwId = btn.getAttribute('data-id');
        const lw = this.longWeekends.find(l => l.id === lwId);
        
        if (lw) {
          this.savePlan(lw);
          
          const icon = btn.querySelector('i');
          icon.classList.remove('fa-regular');
          icon.classList.add('fa-solid');
          
          setTimeout(() => {
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
          }, 2000);
        }
      });
    });
  }

  savePlan(lw) {
    const country = StateManager.getSelectedCountry();
    
    const plan = {
      type: 'longweekend',
      id: lw.id,
      name: `Long Weekend (${lw.days} days)`,
      date: lw.startDate,
      country: country.name,
      countryCode: country.code,
      details: {
        startDate: lw.startDate,
        endDate: lw.endDate,
        days: lw.days,
        bridgeDayNeeded: lw.bridgeDayNeeded,
        holiday: lw.holiday.name
      },
      savedAt: new Date().toISOString()
    };

    if (window.WanderlustApp) {
      const success = window.WanderlustApp.savePlan(plan);
      
      if (success) {
        showToast(`Long Weekend saved to your plans!`, 'success');
      } else {
        showToast('Failed to save plan', 'error');
      }
    }
  }

  showEmptyState(title, message) {
    const html = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-umbrella-beach"></i></div>
        <h3>${title}</h3>
        <p>${message}</p>
        <button class="btn-primary" onclick="window.WanderlustApp.navigateToView('dashboard')">
          <i class="fa-solid fa-globe"></i> Go to Dashboard
        </button>
      </div>
    `;

    setHTML(this.elements.content, html);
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

export default LongWeekendsView;