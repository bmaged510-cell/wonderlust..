import StateManager from '../utils/StateManager.js';
import SunTimesService from '../services/SunTimesService.js';
import WeatherService from '../services/WeatherService.js';
import { $, show, hide, showLoading, hideLoading, showToast, setHTML, setText } from '../utils/DOMHelpers.js';

class SunTimesView {
  constructor() {
    this.elements = {
      view: $('#sun-times-view'),
      content: $('#sun-times-content'),
      selection: $('.view-header-selection'),
      emptyState: null
    };
    
    this.sunTimes = null;
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return;
    
    StateManager.subscribe((event, data) => {
      if (event === 'selection-changed' || event === 'city-changed') {
        this.loadData();
      }
    });
    
    this.isInitialized = true;
  }

  async loadData() {
    const country = StateManager.getSelectedCountry();
    const city = StateManager.getSelectedCity();
    
    if (!city) {
      this.showEmptyState('No City Selected', 'Select a country and city from the dashboard to see sunrise and sunset times');
      return;
    }

    try {
      showLoading('Loading sun times...');
      
      const coords = await WeatherService.getCityCoordinates(city);
      
      this.sunTimes = await SunTimesService.getSunTimes(coords.latitude, coords.longitude);
      
      this.render();
      
      hideLoading();
      
    } catch (error) {
      console.error('Error loading sun times:', error);
      hideLoading();
      this.showEmptyState('Failed to Load Sun Times', 'Could not load sunrise and sunset data. Please try again.');
      showToast('Failed to load sun times', 'error');
    }
  }

  render() {
    if (!this.sunTimes) {
      this.showEmptyState('No Data Available', 'No sun times data available.');
      return;
    }

    const country = StateManager.getSelectedCountry();
    const city = StateManager.getSelectedCity();

    this.updateSelectionBadge(country, city);

    const html = `
      <div class="sun-main-card">
        <div class="sun-main-header">
          <div class="sun-location">
            <h2><i class="fa-solid fa-location-dot"></i> ${city}</h2>
            <p>Sun times for your selected location</p>
          </div>
          <div class="sun-date-display">
            <div class="date">${this.sunTimes.dateFormatted.split(',')[1].trim()}</div>
            <div class="day">${this.sunTimes.dayOfWeek}</div>
          </div>
        </div>
        
        <div class="sun-times-grid">
          <div class="sun-time-card dawn">
            <div class="icon"><i class="fa-solid fa-moon"></i></div>
            <div class="label">Dawn</div>
            <div class="time">${this.sunTimes.dawn}</div>
            <div class="sub-label">Civil Twilight</div>
          </div>
          <div class="sun-time-card sunrise">
            <div class="icon"><i class="fa-solid fa-sun"></i></div>
            <div class="label">Sunrise</div>
            <div class="time">${this.sunTimes.sunrise}</div>
            <div class="sub-label">Golden Hour Start</div>
          </div>
          <div class="sun-time-card noon">
            <div class="icon"><i class="fa-solid fa-sun"></i></div>
            <div class="label">Solar Noon</div>
            <div class="time">${this.sunTimes.solarNoon}</div>
            <div class="sub-label">Sun at Highest</div>
          </div>
          <div class="sun-time-card sunset">
            <div class="icon"><i class="fa-solid fa-sun"></i></div>
            <div class="label">Sunset</div>
            <div class="time">${this.sunTimes.sunset}</div>
            <div class="sub-label">Golden Hour End</div>
          </div>
          <div class="sun-time-card dusk">
            <div class="icon"><i class="fa-solid fa-moon"></i></div>
            <div class="label">Dusk</div>
            <div class="time">${this.sunTimes.dusk}</div>
            <div class="sub-label">Civil Twilight</div>
          </div>
          <div class="sun-time-card daylight">
            <div class="icon"><i class="fa-solid fa-hourglass-half"></i></div>
            <div class="label">Day Length</div>
            <div class="time">${this.sunTimes.dayLength.formatted}</div>
            <div class="sub-label">Total Daylight</div>
          </div>
        </div>
      </div>
      
      <div class="day-length-card">
        <h3><i class="fa-solid fa-chart-pie"></i> Daylight Distribution</h3>
        <div class="day-progress">
          <div class="day-progress-bar">
            <div class="day-progress-fill" style="width: ${this.sunTimes.daylightPercentage}%"></div>
          </div>
        </div>
        <div class="day-length-stats">
          <div class="day-stat">
            <div class="value">${this.sunTimes.dayLength.formatted}</div>
            <div class="label">Daylight</div>
          </div>
          <div class="day-stat">
            <div class="value">${this.sunTimes.daylightPercentage}%</div>
            <div class="label">of 24 Hours</div>
          </div>
          <div class="day-stat">
            <div class="value">${this.calculateDarkness(this.sunTimes.dayLength.hours, this.sunTimes.dayLength.minutes)}</div>
            <div class="label">Darkness</div>
          </div>
        </div>
      </div>
    `;

    setHTML(this.elements.content, html);
  }

  calculateDarkness(daylightHours, daylightMinutes) {
    const totalDaylightMinutes = (daylightHours * 60) + daylightMinutes;
    const totalDarknessMinutes = (24 * 60) - totalDaylightMinutes;
    
    const darknessHours = Math.floor(totalDarknessMinutes / 60);
    const darknessMinutes = totalDarknessMinutes % 60;
    
    return `${darknessHours}h ${darknessMinutes}m`;
  }

  updateSelectionBadge(country, city) {
    const selectionBadges = document.querySelectorAll('#sun-times-view .view-header-selection .current-selection-badge');
    
    selectionBadges.forEach(badge => {
      const html = `
        <img src="${country.flag}" alt="${country.name}" class="selection-flag">
        <span>${country.name}</span>
        <span class="selection-city">• ${city}</span>
      `;
      setHTML(badge, html);
    });
  }

  showEmptyState(title, message) {
    const html = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-sun-plant-wilt"></i></div>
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

export default SunTimesView;