class StateManager {
  constructor() {
    this.state = {
      selectedCountry: null,
      selectedCity: null,
      selectedYear: '2026',
      
      holidays: [],
      events: [],
      weather: null,
      longWeekends: [],
      
      isLoading: false,
      error: null
    };
    
    this.listeners = [];
  }

  setSelectedCountry(country) {
    this.state.selectedCountry = country;
    this.state.selectedCity = country ? country.capital : null;
    this.notify('country-changed', { country });
  }

  setSelectedCity(city) {
    this.state.selectedCity = city;
    this.notify('city-changed', { city });
  }

  setSelectedYear(year) {
    this.state.selectedYear = year;
    this.notify('year-changed', { year });
  }

  setSelection(country, city, year) {
    this.state.selectedCountry = country;
    this.state.selectedCity = city;
    this.state.selectedYear = year;
    this.notify('selection-changed', { country, city, year });
  }

  getState() {
    return { ...this.state };
  }

  getSelectedCountry() {
    return this.state.selectedCountry;
  }

  getSelectedCity() {
    return this.state.selectedCity;
  }

  getSelectedYear() {
    return this.state.selectedYear;
  }

  setHolidays(holidays) {
    this.state.holidays = holidays;
    this.notify('holidays-loaded', { holidays });
  }

  getHolidays() {
    return this.state.holidays;
  }

  setEvents(events) {
    this.state.events = events;
    this.notify('events-loaded', { events });
  }

  getEvents() {
    return this.state.events;
  }

  setWeather(weather) {
    this.state.weather = weather;
    this.notify('weather-loaded', { weather });
  }

  getWeather() {
    return this.state.weather;
  }

  setLongWeekends(longWeekends) {
    this.state.longWeekends = longWeekends;
    this.notify('longweekends-loaded', { longWeekends });
  }

  getLongWeekends() {
    return this.state.longWeekends;
  }

  setLoading(isLoading) {
    this.state.isLoading = isLoading;
    this.notify('loading-changed', { isLoading });
  }

  setError(error) {
    this.state.error = error;
    this.notify('error', { error });
  }

  clearError() {
    this.state.error = null;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify(event, data) {
    this.listeners.forEach(listener => {
      listener(event, data, this.state);
    });
  }

  hasSelection() {
    return !!this.state.selectedCountry;
  }

  clearAll() {
    this.state = {
      selectedCountry: null,
      selectedCity: null,
      selectedYear: '2026',
      holidays: [],
      events: [],
      weather: null,
      longWeekends: [],
      isLoading: false,
      error: null
    };
    this.notify('state-cleared', {});
  }
}

export default new StateManager();