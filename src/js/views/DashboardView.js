import { 
  formatNumber, 
  formatArea, 
  formatPopulation, 
  getLocalTime, 
  getUTCOffset,
  updateLocalTimeClock,
  clearTimeClock,
  getFirstValue
} from '../utils/helpers.js';

import { 
  $, 
  show, 
  hide, 
  showLoading, 
  hideLoading, 
  showToast,
  getValue,
  setValue,
  setText,
  setHTML,
  on,
  clearElement
} from '../utils/DOMHelpers.js';

import CountriesService from '../services/CountriesService.js';
import CitiesService from '../services/CitiesService.js';

class DashboardView {
  constructor() {
    this.elements = {
      countrySelect: $('#global-country'),
      citySelect: $('#global-city'),
      yearSelect: $('#global-year'),
      exploreBtn: $('#global-search-btn'),
      
      selectedDestination: $('#selected-destination'),
      selectedCountryFlag: $('#selected-country-flag'),
      selectedCountryName: $('#selected-country-name'),
      selectedCityName: $('#selected-city-name'),
      clearSelectionBtn: $('#clear-selection-btn'),
      
      countryInfoSection: $('#dashboard-country-info-section'),
      countryInfo: $('#dashboard-country-info'),
      countryLocalTime: $('#country-local-time'),
      
      statCountries: $('#stat-countries'),
      statHolidays: $('#stat-holidays'),
      statEvents: $('#stat-events'),
      statSaved: $('#stat-saved')
    };
    
    this.currentCountry = null;
    this.currentCity = null;
    this.currentYear = null;
    this.allCountries = [];
    
    this.clockInterval = null;
  }

  async init() {
    try {
      showLoading('Loading countries...');
      
      await this.loadCountries();
      
      this.populateCountryDropdown();
      
      await this.loadDefaultCountry();
      
      this.bindEvents();
      
      hideLoading();
      
      console.log('Dashboard initialized successfully!');
    } catch (error) {
      console.error('Error initializing dashboard:', error);
      hideLoading();
      showToast('Failed to load dashboard. Please refresh the page.', 'error');
    }
  }

  async loadCountries() {
    try {
      this.allCountries = await CountriesService.getAllCountries();
      
      if (this.elements.statCountries) {
        setText(this.elements.statCountries, `${this.allCountries.length}+`);
      }
      
      return this.allCountries;
    } catch (error) {
      console.error('Error loading countries:', error);
      throw error;
    }
  }

  populateCountryDropdown() {
    if (!this.elements.countrySelect) return;

    clearElement(this.elements.countrySelect);

    const placeholderOption = document.createElement('option');
    placeholderOption.value = '';
    placeholderOption.textContent = 'Select Country';
    placeholderOption.disabled = true;
    this.elements.countrySelect.appendChild(placeholderOption);

    this.allCountries.forEach(country => {
      const option = document.createElement('option');
      option.value = country.cca2;
      option.textContent = `${country.flag} ${country.name.common}`;
      option.dataset.flagUrl = country.flags.png;
      option.dataset.capital = country.capital ? country.capital[0] : '';
      
      this.elements.countrySelect.appendChild(option);
    });

    console.log(`Loaded ${this.allCountries.length} countries`);
  }

  async loadDefaultCountry() {
    try {
      setValue(this.elements.countrySelect, 'EG');
      setValue(this.elements.yearSelect, '2026');
      
      await this.onCountryChange('EG');
      
      await this.loadCountryInfo('EG');
      
    } catch (error) {
      console.error('Error loading default country:', error);
    }
  }

  bindEvents() {
    if (this.elements.countrySelect) {
      on(this.elements.countrySelect, 'change', () => {
        const countryCode = getValue(this.elements.countrySelect);
        this.onCountryChange(countryCode);
      });
    }

    if (this.elements.exploreBtn) {
      on(this.elements.exploreBtn, 'click', () => {
        this.onExploreClick();
      });
    }

    if (this.elements.clearSelectionBtn) {
      on(this.elements.clearSelectionBtn, 'click', () => {
        this.clearSelection();
      });
    }
  }

  async onCountryChange(countryCode) {
    if (!countryCode) return;

    try {
      const countryData = await CountriesService.getCountryByCode(countryCode);
      
      if (!countryData) {
        showToast('Country not found', 'error');
        return;
      }

      this.currentCountry = CountriesService.formatCountryData(countryData);

      this.populateCityDropdown(countryCode, this.currentCountry.capital);

      console.log('Country changed to:', this.currentCountry.name);
    } catch (error) {
      console.error('Error changing country:', error);
      showToast('Failed to load country data', 'error');
    }
  }

  populateCityDropdown(countryCode, defaultCity = '') {
    if (!this.elements.citySelect) return;

    clearElement(this.elements.citySelect);

    const cities = CitiesService.getCitiesByCountryCode(countryCode);

    if (cities.length === 0 && defaultCity) {
      const option = document.createElement('option');
      option.value = defaultCity;
      option.textContent = `${defaultCity} (Capital)`;
      option.selected = true;
      this.elements.citySelect.appendChild(option);
      this.currentCity = defaultCity;
      return;
    }

    cities.forEach((city, index) => {
      const option = document.createElement('option');
      option.value = city;
      option.textContent = city;
      
      if (city === defaultCity || index === 0) {
        option.selected = true;
        this.currentCity = city;
      }
      
      this.elements.citySelect.appendChild(option);
    });

    console.log(`Loaded ${cities.length} cities for ${countryCode}`);
  }

  async onExploreClick() {
    const countryCode = getValue(this.elements.countrySelect);
    const city = getValue(this.elements.citySelect);
    const year = getValue(this.elements.yearSelect);

    if (!countryCode) {
      showToast('Please select a country', 'warning');
      return;
    }

    this.currentCity = city;
    this.currentYear = year;

    try {
      showLoading('Loading country information...');

      await this.loadCountryInfo(countryCode);

      this.updateSelectedDestination();

      this.elements.countryInfoSection?.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });

      hideLoading();
      showToast(`Loaded information for ${this.currentCountry.name}!`, 'success');

    } catch (error) {
      console.error('Error exploring country:', error);
      hideLoading();
      showToast('Failed to load country information', 'error');
    }
  }

  async loadCountryInfo(countryCode) {
    try {
      if (!this.currentCountry || this.currentCountry.code !== countryCode) {
        const countryData = await CountriesService.getCountryByCode(countryCode);
        this.currentCountry = CountriesService.formatCountryData(countryData);
      }

      this.renderCountryInfo();

      show(this.elements.countryInfoSection);

    } catch (error) {
      console.error('Error loading country info:', error);
      throw error;
    }
  }

  renderCountryInfo() {
    if (!this.currentCountry || !this.elements.countryInfo) return;

    const country = this.currentCountry;

    clearTimeClock(this.clockInterval);

    const html = `
      <div class="dashboard-country-header">
        <img src="${country.flag}" alt="${country.name}" class="dashboard-country-flag">
        <div class="dashboard-country-title">
          <h3>${country.name}</h3>
          <p class="official-name">${country.officialName}</p>
          <span class="region">
            <i class="fa-solid fa-location-dot"></i> 
            ${country.region} • ${country.subregion || country.region}
          </span>
        </div>
      </div>
      
      <div class="dashboard-local-time">
        <div class="local-time-display">
          <i class="fa-solid fa-clock"></i>
          <span class="local-time-value" id="country-local-time">${getLocalTime(country.timezone)}</span>
          <span class="local-time-zone">${getUTCOffset(country.timezone)}</span>
        </div>
      </div>
      
      <div class="dashboard-country-grid">
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-building-columns"></i>
          <span class="label">Capital</span>
          <span class="value">${country.capital}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-users"></i>
          <span class="label">Population</span>
          <span class="value">${formatPopulation(country.population)}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-ruler-combined"></i>
          <span class="label">Area</span>
          <span class="value">${formatArea(country.area)}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-globe"></i>
          <span class="label">Continent</span>
          <span class="value">${country.continent}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-phone"></i>
          <span class="label">Calling Code</span>
          <span class="value">${country.callingCode}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-car"></i>
          <span class="label">Driving Side</span>
          <span class="value">${country.drivingSide}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-calendar-week"></i>
          <span class="label">Week Starts</span>
          <span class="value">${country.startOfWeek}</span>
        </div>
      </div>
      
      <div class="dashboard-country-extras">
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-coins"></i> Currency</h4>
          <div class="extra-tags">
            ${this.renderCurrencies(country.currencies)}
          </div>
        </div>
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-language"></i> Languages</h4>
          <div class="extra-tags">
            ${this.renderLanguages(country.languages)}
          </div>
        </div>
        ${country.borders.length > 0 ? `
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
          <div class="extra-tags">
            ${this.renderBorders(country.borders)}
          </div>
        </div>
        ` : ''}
      </div>
      
      <div class="dashboard-country-actions">
        <a href="${country.mapUrl}" target="_blank" class="btn-map-link">
          <i class="fa-solid fa-map"></i> View on Google Maps
        </a>
      </div>
    `;

    setHTML(this.elements.countryInfo, html);

    this.clockInterval = updateLocalTimeClock('country-local-time', country.timezone);
  }

  renderCurrencies(currencies) {
    if (!currencies || currencies.length === 0) {
      return '<span class="extra-tag">N/A</span>';
    }

    return currencies
      .map(curr => `<span class="extra-tag">${curr.name} (${curr.code} ${curr.symbol || ''})</span>`)
      .join('');
  }

  renderLanguages(languages) {
    if (!languages || languages.length === 0) {
      return '<span class="extra-tag">N/A</span>';
    }

    return languages
      .map(lang => `<span class="extra-tag">${lang}</span>`)
      .join('');
  }

  renderBorders(borders) {
    if (!borders || borders.length === 0) {
      return '<span class="extra-tag">None</span>';
    }

    return borders
      .map(border => `<span class="extra-tag border-tag">${border}</span>`)
      .join('');
  }

  updateSelectedDestination() {
    if (!this.currentCountry) return;

    if (this.elements.selectedCountryFlag) {
      this.elements.selectedCountryFlag.src = this.currentCountry.flag;
      this.elements.selectedCountryFlag.alt = this.currentCountry.name;
    }

    if (this.elements.selectedCountryName) {
      setText(this.elements.selectedCountryName, this.currentCountry.name);
    }

    if (this.elements.selectedCityName) {
      setText(this.elements.selectedCityName, `• ${this.currentCity || this.currentCountry.capital}`);
    }

    show(this.elements.selectedDestination);
  }

  clearSelection() {
    setValue(this.elements.countrySelect, '');
    clearElement(this.elements.citySelect);
    setValue(this.elements.yearSelect, '2026');

    hide(this.elements.selectedDestination);

    hide(this.elements.countryInfoSection);

    clearTimeClock(this.clockInterval);

    this.currentCountry = null;
    this.currentCity = null;

    showToast('Selection cleared', 'info');
  }

  destroy() {
    clearTimeClock(this.clockInterval);
  }
}

export default DashboardView;