import StateManager from '../utils/StateManager.js';
import HolidaysService from '../services/HolidaysService.js';
import { $, show, hide, showLoading, hideLoading, showToast, setHTML, setText } from '../utils/DOMHelpers.js';

class HolidaysView {
  constructor() {
    this.elements = {
      view: $('#holidays-view'),
      content: $('#holidays-content'),
      selection: $('#holidays-selection'),
      emptyState: null
    };
    
    this.holidays = [];
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return;
    
    StateManager.subscribe((event, data) => {
      if (event === 'selection-changed' || event === 'country-changed' || event === 'year-changed') {
        this.loadData();
      }
    });
    
    this.isInitialized = true;
  }

  async loadData() {
    const country = StateManager.getSelectedCountry();
    const year = StateManager.getSelectedYear();
    
    if (!country) {
      this.showEmptyState('No Country Selected', 'Select a country from the dashboard to explore public holidays');
      return;
    }

    try {
      showLoading('Loading holidays...');
      
      this.holidays = await HolidaysService.getHolidays(country.code, year);
      
      StateManager.setHolidays(this.holidays);
      
      this.render();
      
      hideLoading();
      
    } catch (error) {
      console.error('Error loading holidays:', error);
      hideLoading();
      this.showEmptyState('Failed to Load Holidays', 'Could not load holidays data. Please try again.');
      showToast('Failed to load holidays', 'error');
    }
  }

  render() {
    if (!this.holidays || this.holidays.length === 0) {
      this.showEmptyState('No Holidays Found', 'No public holidays found for this country and year.');
      return;
    }

    const country = StateManager.getSelectedCountry();
    const year = StateManager.getSelectedYear();

    this.updateSelectionBadge(country, year);

    let html = '';

    this.holidays.forEach(holiday => {
      html += this.renderHolidayCard(holiday);
    });

    setHTML(this.elements.content, html);

    this.bindSaveButtons();
  }

  renderHolidayCard(holiday) {
    return `
      <div class="holiday-card" data-holiday-id="${holiday.date}">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${holiday.day}</span>
            <span class="month">${holiday.month}</span>
          </div>
          <button class="holiday-action-btn" data-type="holiday" data-id="${holiday.date}">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <h3>${holiday.name}</h3>
        <p class="holiday-name">${holiday.localName}</p>
        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${holiday.dayOfWeek}
          </span>
          <span class="holiday-type-badge">${holiday.type}</span>
        </div>
      </div>
    `;
  }

  updateSelectionBadge(country, year) {
    if (!this.elements.selection) return;

    const html = `
      <div class="current-selection-badge">
        <img src="${country.flag}" alt="${country.name}" class="selection-flag">
        <span>${country.name}</span>
        <span class="selection-year">${year}</span>
      </div>
    `;

    setHTML(this.elements.selection, html);
  }

  bindSaveButtons() {
    const saveButtons = this.elements.content.querySelectorAll('.holiday-action-btn');
    
    saveButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        const holidayId = btn.getAttribute('data-id');
        const holiday = this.holidays.find(h => h.date === holidayId);
        
        if (holiday) {
          this.savePlan(holiday);
          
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

  savePlan(holiday) {
    const country = StateManager.getSelectedCountry();
    
    const plan = {
      type: 'holiday',
      id: `holiday-${holiday.date}`,
      name: holiday.name,
      date: holiday.date,
      country: country.name,
      countryCode: country.code,
      details: {
        localName: holiday.localName,
        dayOfWeek: holiday.dayOfWeek,
        month: holiday.month,
        day: holiday.day,
        year: holiday.year
      },
      savedAt: new Date().toISOString()
    };

    if (window.WanderlustApp) {
      const success = window.WanderlustApp.savePlan(plan);
      
      if (success) {
        showToast(`${holiday.name} saved to your plans!`, 'success');
      } else {
        showToast('Failed to save plan', 'error');
      }
    }
  }

  showEmptyState(title, message) {
    const html = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-calendar-xmark"></i></div>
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

export default HolidaysView;