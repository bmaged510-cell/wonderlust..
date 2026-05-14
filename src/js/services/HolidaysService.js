class HolidaysService {
  constructor() {
    this.baseURL = 'https://date.nager.at/api/v3';
    this.cache = new Map();
  }

  async getHolidays(countryCode, year = 2026) {
    try {
      const cacheKey = `${countryCode}-${year}`;
      
      if (this.cache.has(cacheKey)) {
        console.log(`📦 Using cached holidays for ${countryCode} ${year}`);
        return this.cache.get(cacheKey);
      }

      console.log(`🌍 Fetching holidays for ${countryCode} ${year}...`);

      const response = await fetch(`${this.baseURL}/PublicHolidays/${year}/${countryCode}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const holidays = await response.json();
      
      
      const formatted = holidays.map(holiday => this.formatHoliday(holiday));
      
      this.cache.set(cacheKey, formatted);
      
      console.log(`✅ Loaded ${formatted.length} holidays for ${countryCode}`);
      
      return formatted;
      
    } catch (error) {
      console.error('Error fetching holidays:', error);
      throw error;
    }
  }

  formatHoliday(holiday) {
    const date = new Date(holiday.date);
    
    return {
      date: holiday.date,
      name: holiday.name,
      localName: holiday.localName,
      countryCode: holiday.countryCode,
      global: holiday.global || false,
      type: holiday.types && holiday.types.length > 0 ? holiday.types[0] : 'Public',
      
      day: date.getDate(),
      month: date.toLocaleString('en-US', { month: 'short' }),
      monthNumber: date.getMonth() + 1,
      year: date.getFullYear(),
      dayOfWeek: date.toLocaleString('en-US', { weekday: 'long' }),
      
      fullDate: date,
      
      fixed: holiday.fixed || false,
      launchYear: holiday.launchYear || null
    };
  }

  async checkAvailability(countryCode) {
    try {
      const response = await fetch(`${this.baseURL}/AvailableCountries`);
      
      if (!response.ok) {
        return false;
      }

      const countries = await response.json();
      return countries.some(c => c.countryCode === countryCode.toUpperCase());
      
    } catch (error) {
      console.error('Error checking availability:', error);
      return false;
    }
  }

  calculateLongWeekends(holidays, year = 2026) {
    const longWeekends = [];
    
    holidays.forEach(holiday => {
      const holidayDate = new Date(holiday.date);
      const dayOfWeek = holidayDate.getDay();
      
      let startDate = new Date(holidayDate);
      let endDate = new Date(holidayDate);
      let bridgeDayNeeded = false;
      
      if (dayOfWeek >= 1 && dayOfWeek <= 3) {
        startDate.setDate(startDate.getDate() - dayOfWeek);
        
        if (dayOfWeek === 2 || dayOfWeek === 3) {
          bridgeDayNeeded = true;
        }
      }
      
      if (dayOfWeek === 4 || dayOfWeek === 5) {
        endDate.setDate(endDate.getDate() + (6 - dayOfWeek) + 1);
        
        if (dayOfWeek === 4) {
          bridgeDayNeeded = true;
        }
      }
      
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
      
      if (days >= 3) {
        longWeekends.push({
          id: `lw-${holiday.date}`,
          name: `Long Weekend`,
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          days: days,
          holiday: holiday,
          bridgeDayNeeded: bridgeDayNeeded,
          type: 'longweekend'
        });
      }
    });
    
    return longWeekends;
  }

  clearCache() {
    this.cache.clear();
  }

  getUpcomingHolidays(holidays, limit = 5) {
    const now = new Date();
    
    return holidays
      .filter(h => new Date(h.date) >= now)
      .slice(0, limit);
  }

  filterByType(holidays, type) {
    return holidays.filter(h => h.type === type);
  }

  searchHolidays(holidays, searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (!term) return holidays;
    
    return holidays.filter(h => 
      h.name.toLowerCase().includes(term) ||
      h.localName.toLowerCase().includes(term) ||
      h.month.toLowerCase().includes(term)
    );
  }
}

export default new HolidaysService();