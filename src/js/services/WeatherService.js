class WeatherService {
  constructor() {
    this.baseURL = 'https://api.open-meteo.com/v1';
    this.geocodingURL = 'https://geocoding-api.open-meteo.com/v1';
    this.cache = new Map();
  }

  async getCityCoordinates(cityName) {
    try {
      const cacheKey = `geo-${cityName}`;
      
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      console.log(`📍 Geocoding: ${cityName}`);

      const response = await fetch(
        `${this.geocodingURL}/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );

      if (!response.ok) {
        throw new Error('Geocoding failed');
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        throw new Error('City not found');
      }

      const result = data.results[0];
      const coordinates = {
        latitude: result.latitude,
        longitude: result.longitude,
        name: result.name,
        country: result.country,
        timezone: result.timezone || 'UTC'
      };

      this.cache.set(cacheKey, coordinates);

      return coordinates;

    } catch (error) {
      console.error('Error getting coordinates:', error);
      throw error;
    }
  }

  async getWeather(cityName) {
    try {
      const coords = await this.getCityCoordinates(cityName);

      console.log(`🌤️ Fetching weather for ${cityName}...`);

      const response = await fetch(
        `${this.baseURL}/forecast?` +
        `latitude=${coords.latitude}&` +
        `longitude=${coords.longitude}&` +
        `current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&` +
        `hourly=temperature_2m,precipitation_probability,weather_code&` +
        `daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max&` +
        `timezone=auto&` +
        `forecast_days=7`
      );

      if (!response.ok) {
        throw new Error('Weather API failed');
      }

      const data = await response.json();

      const formatted = this.formatWeatherData(data, coords);

      console.log(`✅ Weather data loaded for ${cityName}`);

      return formatted;

    } catch (error) {
      console.error('Error fetching weather:', error);
      throw error;
    }
  }

  formatWeatherData(data, coords) {
    const current = data.current;
    const hourly = data.hourly;
    const daily = data.daily;

    return {
      location: {
        name: coords.name,
        country: coords.country,
        latitude: coords.latitude,
        longitude: coords.longitude,
        timezone: data.timezone
      },

      current: {
        temperature: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        windDirection: current.wind_direction_10m,
        precipitation: current.precipitation || 0,
        weatherCode: current.weather_code,
        condition: this.getWeatherCondition(current.weather_code),
        icon: this.getWeatherIcon(current.weather_code),
        time: current.time
      },

      hourly: this.formatHourlyForecast(hourly),
      daily: this.formatDailyForecast(daily),

      todayDetails: {
        sunrise: daily.sunrise[0],
        sunset: daily.sunset[0],
        uvIndex: daily.uv_index_max[0],
        precipitationProbability: daily.precipitation_probability_max[0] || 0,
        maxTemp: Math.round(daily.temperature_2m_max[0]),
        minTemp: Math.round(daily.temperature_2m_min[0])
      }
    };
  }

  formatHourlyForecast(hourly) {
    const now = new Date();
    const hourlyData = [];

    for (let i = 0; i < Math.min(24, hourly.time.length); i++) {
      const time = new Date(hourly.time[i]);
      
      if (time >= now) {
        hourlyData.push({
          time: time.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
          temperature: Math.round(hourly.temperature_2m[i]),
          precipitation: hourly.precipitation_probability[i] || 0,
          weatherCode: hourly.weather_code[i],
          icon: this.getWeatherIcon(hourly.weather_code[i])
        });
      }

      if (hourlyData.length >= 12) break;
    }

    return hourlyData;
  }

  formatDailyForecast(daily) {
    const forecast = [];

    for (let i = 0; i < Math.min(7, daily.time.length); i++) {
      const date = new Date(daily.time[i]);

      forecast.push({
        date: daily.time[i],
        dayName: i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' }),
        dayDate: date.getDate() + ' ' + date.toLocaleDateString('en-US', { month: 'short' }),
        maxTemp: Math.round(daily.temperature_2m_max[i]),
        minTemp: Math.round(daily.temperature_2m_min[i]),
        weatherCode: daily.weather_code[i],
        condition: this.getWeatherCondition(daily.weather_code[i]),
        icon: this.getWeatherIcon(daily.weather_code[i]),
        precipitation: daily.precipitation_probability_max[i] || 0,
        sunrise: daily.sunrise[i],
        sunset: daily.sunset[i],
        uvIndex: daily.uv_index_max[i] || 0,
        windSpeed: Math.round(daily.wind_speed_10m_max[i])
      });
    }

    return forecast;
  }

  getWeatherCondition(code) {
    const conditions = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      77: 'Snow grains',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with hail',
      99: 'Thunderstorm with heavy hail'
    };

    return conditions[code] || 'Unknown';
  }

  getWeatherIcon(code) {
    const icons = {
      0: 'fa-sun',
      1: 'fa-sun',
      2: 'fa-cloud-sun',
      3: 'fa-cloud',
      45: 'fa-smog',
      48: 'fa-smog',
      51: 'fa-cloud-rain',
      53: 'fa-cloud-rain',
      55: 'fa-cloud-showers-heavy',
      61: 'fa-cloud-rain',
      63: 'fa-cloud-showers-heavy',
      65: 'fa-cloud-showers-heavy',
      71: 'fa-snowflake',
      73: 'fa-snowflake',
      75: 'fa-snowflake',
      77: 'fa-snowflake',
      80: 'fa-cloud-sun-rain',
      81: 'fa-cloud-showers-heavy',
      82: 'fa-cloud-showers-heavy',
      85: 'fa-snowflake',
      86: 'fa-snowflake',
      95: 'fa-cloud-bolt',
      96: 'fa-cloud-bolt',
      99: 'fa-cloud-bolt'
    };

    return icons[code] || 'fa-cloud';
  }

  clearCache() {
    this.cache.clear();
  }
}

export default new WeatherService();