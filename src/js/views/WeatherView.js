import StateManager from '../utils/StateManager.js';
import WeatherService from '../services/WeatherService.js';
import { $, show, hide, showLoading, hideLoading, showToast, setHTML, setText } from '../utils/DOMHelpers.js';

class WeatherView {
  constructor() {
    this.elements = {
      view: $('#weather-view'),
      content: $('#weather-content'),
      selection: $('.view-header-selection'),
      emptyState: null
    };
    
    this.weather = null;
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
      this.showEmptyState('No City Selected', 'Select a country and city from the dashboard to see the weather forecast');
      return;
    }

    try {
      showLoading('Loading weather data...');
      
      this.weather = await WeatherService.getWeather(city);
      
      StateManager.setWeather(this.weather);
      
      this.render();
      
      hideLoading();
      
    } catch (error) {
      console.error('Error loading weather:', error);
      hideLoading();
      this.showEmptyState('Failed to Load Weather', 'Could not load weather data. Please try again.');
      showToast('Failed to load weather', 'error');
    }
  }

  render() {
    if (!this.weather) {
      this.showEmptyState('No Weather Data', 'No weather data available.');
      return;
    }

    const country = StateManager.getSelectedCountry();
    const city = StateManager.getSelectedCity();

    this.updateSelectionBadge(country, city);

    const html = `
      <div class="weather-hero-card ${this.getWeatherClass(this.weather.current.weatherCode)}">
        <div class="weather-location">
          <i class="fa-solid fa-location-dot"></i>
          <span>${city}</span>
          <span class="weather-time">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <div class="weather-hero-main">
          <div class="weather-hero-left">
            <div class="weather-hero-icon"><i class="fa-solid ${this.weather.current.icon}"></i></div>
            <div class="weather-hero-temp">
              <span class="temp-value">${this.weather.current.temperature}</span>
              <span class="temp-unit">°C</span>
            </div>
          </div>
          <div class="weather-hero-right">
            <div class="weather-condition">${this.weather.current.condition}</div>
            <div class="weather-feels">Feels like ${this.weather.current.feelsLike}°C</div>
            <div class="weather-high-low">
              <span class="high"><i class="fa-solid fa-arrow-up"></i> ${this.weather.todayDetails.maxTemp}°</span>
              <span class="low"><i class="fa-solid fa-arrow-down"></i> ${this.weather.todayDetails.minTemp}°</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="weather-details-grid">
        <div class="weather-detail-card">
          <div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div>
          <div class="detail-info">
            <span class="detail-label">Humidity</span>
            <span class="detail-value">${this.weather.current.humidity}%</span>
          </div>
        </div>
        <div class="weather-detail-card">
          <div class="detail-icon wind"><i class="fa-solid fa-wind"></i></div>
          <div class="detail-info">
            <span class="detail-label">Wind</span>
            <span class="detail-value">${this.weather.current.windSpeed} km/h</span>
          </div>
        </div>
        <div class="weather-detail-card">
          <div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div>
          <div class="detail-info">
            <span class="detail-label">UV Index</span>
            <span class="detail-value">${this.weather.todayDetails.uvIndex || 0}</span>
          </div>
        </div>
        <div class="weather-detail-card">
          <div class="detail-icon precip"><i class="fa-solid fa-cloud-rain"></i></div>
          <div class="detail-info">
            <span class="detail-label">Precipitation</span>
            <span class="detail-value">${this.weather.todayDetails.precipitationProbability}%</span>
          </div>
        </div>
      </div>
      
      <div class="weather-section">
        <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
        <div class="hourly-scroll">
          ${this.renderHourlyForecast()}
        </div>
      </div>
      
      <div class="weather-section">
        <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
        <div class="forecast-list">
          ${this.renderDailyForecast()}
        </div>
      </div>
    `;

    setHTML(this.elements.content, html);
  }

  renderHourlyForecast() {
    if (!this.weather.hourly || this.weather.hourly.length === 0) {
      return '<p>No hourly data available</p>';
    }

    return this.weather.hourly.map((hour, index) => `
      <div class="hourly-item ${index === 0 ? 'now' : ''}">
        <span class="hourly-time">${index === 0 ? 'Now' : hour.time}</span>
        <div class="hourly-icon"><i class="fa-solid ${hour.icon}"></i></div>
        <span class="hourly-temp">${hour.temperature}°</span>
      </div>
    `).join('');
  }

  renderDailyForecast() {
    if (!this.weather.daily || this.weather.daily.length === 0) {
      return '<p>No forecast data available</p>';
    }

    return this.weather.daily.map((day, index) => `
      <div class="forecast-day ${index === 0 ? 'today' : ''}">
        <div class="forecast-day-name">
          <span class="day-label">${day.dayName}</span>
          <span class="day-date">${day.dayDate}</span>
        </div>
        <div class="forecast-icon"><i class="fa-solid ${day.icon}"></i></div>
        <div class="forecast-temps">
          <span class="temp-max">${day.maxTemp}°</span>
          <span class="temp-min">${day.minTemp}°</span>
        </div>
        <div class="forecast-precip">
          ${day.precipitation > 0 ? `<i class="fa-solid fa-droplet"></i><span>${day.precipitation}%</span>` : ''}
        </div>
      </div>
    `).join('');
  }

  getWeatherClass(weatherCode) {
    if (weatherCode === 0 || weatherCode === 1) return 'weather-sunny';
    if (weatherCode === 2 || weatherCode === 3) return 'weather-cloudy';
    if (weatherCode >= 51 && weatherCode <= 82) return 'weather-rainy';
    if (weatherCode >= 71 && weatherCode <= 86) return 'weather-snowy';
    if (weatherCode >= 95) return 'weather-stormy';
    return 'weather-cloudy';
  }

  updateSelectionBadge(country, city) {
    const selectionBadges = document.querySelectorAll('#weather-view .view-header-selection .current-selection-badge');
    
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
        <div class="empty-icon"><i class="fa-solid fa-cloud-slash"></i></div>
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

export default WeatherView;