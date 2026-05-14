class SunTimesService {
  constructor() {
    this.baseURL = 'https://api.sunrise-sunset.org/json';
    this.cache = new Map();
  }

  async getSunTimes(latitude, longitude, date = null) {
    try {
      const dateStr = date || new Date().toISOString().split('T')[0];
      const cacheKey = `${latitude}-${longitude}-${dateStr}`;

      if (this.cache.has(cacheKey)) {
        console.log(`📦 Using cached sun times`);
        return this.cache.get(cacheKey);
      }

      console.log(`🌅 Fetching sun times for coordinates (${latitude}, ${longitude})...`);

      const params = new URLSearchParams({
        lat: latitude,
        lng: longitude,
        date: dateStr,
        formatted: 0
      });

      const response = await fetch(`${this.baseURL}?${params}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error('Invalid response from API');
      }

      const formatted = this.formatSunTimes(data.results, dateStr);

      this.cache.set(cacheKey, formatted);

      console.log(`✅ Sun times loaded`);

      return formatted;

    } catch (error) {
      console.error('Error fetching sun times:', error);
      throw error;
    }
  }

  formatSunTimes(results, dateStr) {
    const date = new Date(dateStr);

    const sunrise = new Date(results.sunrise);
    const sunset = new Date(results.sunset);
    const solarNoon = new Date(results.solar_noon);
    const civilTwilightBegin = new Date(results.civil_twilight_begin);
    const civilTwilightEnd = new Date(results.civil_twilight_end);
    const nauticalTwilightBegin = new Date(results.nautical_twilight_begin);
    const nauticalTwilightEnd = new Date(results.nautical_twilight_end);
    const astronomicalTwilightBegin = new Date(results.astronomical_twilight_begin);
    const astronomicalTwilightEnd = new Date(results.astronomical_twilight_end);

    const dayLengthSeconds = results.day_length;
    const dayLengthHours = Math.floor(dayLengthSeconds / 3600);
    const dayLengthMinutes = Math.floor((dayLengthSeconds % 3600) / 60);

    return {
      date: dateStr,
      dateFormatted: date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'long' }),

      dawn: this.formatTime(civilTwilightBegin),
      sunrise: this.formatTime(sunrise),
      solarNoon: this.formatTime(solarNoon),
      sunset: this.formatTime(sunset),
      dusk: this.formatTime(civilTwilightEnd),

      civilTwilight: {
        begin: this.formatTime(civilTwilightBegin),
        end: this.formatTime(civilTwilightEnd)
      },
      nauticalTwilight: {
        begin: this.formatTime(nauticalTwilightBegin),
        end: this.formatTime(nauticalTwilightEnd)
      },
      astronomicalTwilight: {
        begin: this.formatTime(astronomicalTwilightBegin),
        end: this.formatTime(astronomicalTwilightEnd)
      },

      dayLength: {
        seconds: dayLengthSeconds,
        hours: dayLengthHours,
        minutes: dayLengthMinutes,
        formatted: `${dayLengthHours}h ${dayLengthMinutes}m`
      },

      daylightPercentage: ((dayLengthSeconds / (24 * 3600)) * 100).toFixed(1),

      goldenHour: {
        start: this.formatTime(new Date(sunset.getTime() - 60 * 60 * 1000)),
        end: this.formatTime(sunset)
      }
    };
  }

  formatTime(date) {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  async getSunTimesByCity(cityName) {
    try {
      const coords = await this.getCityCoordinates(cityName);
      
      return await this.getSunTimes(coords.latitude, coords.longitude);

    } catch (error) {
      console.error('Error getting sun times by city:', error);
      throw error;
    }
  }

  async getCityCoordinates(cityName) {
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );

      if (!response.ok) {
        throw new Error('Geocoding failed');
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        throw new Error('City not found');
      }

      const result = data.results[0];

      return {
        latitude: result.latitude,
        longitude: result.longitude,
        name: result.name,
        country: result.country
      };

    } catch (error) {
      console.error('Error geocoding city:', error);
      throw error;
    }
  }

  getTimeUntil(targetTime) {
    const now = new Date();
    const target = new Date(targetTime);
    const diff = target - now;

    if (diff < 0) {
      return null;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return {
      hours,
      minutes,
      formatted: `${hours}h ${minutes}m`
    };
  }

  clearCache() {
    this.cache.clear();
  }
}

export default new SunTimesService();