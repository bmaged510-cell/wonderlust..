class CurrencyService {
  constructor() {
    this.baseURL = 'https://api.exchangerate-api.com/v4/latest';
    this.cache = new Map();
    this.cacheExpiry = 60 * 60 * 1000;
  }

  async getExchangeRates(baseCurrency = 'USD') {
    try {
      const cacheKey = baseCurrency.toUpperCase();
      
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
        console.log(`📦 Using cached rates for ${baseCurrency}`);
        return cached.data;
      }

      console.log(`💱 Fetching exchange rates for ${baseCurrency}...`);

      const response = await fetch(`${this.baseURL}/${baseCurrency}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      this.cache.set(cacheKey, {
        data: data,
        timestamp: Date.now()
      });

      console.log(`✅ Exchange rates loaded for ${baseCurrency}`);

      return data;

    } catch (error) {
      console.error('Error fetching exchange rates:', error);
      
      return this.getFallbackRates(baseCurrency);
    }
  }

  async convert(amount, from, to) {
    try {
      if (from === to) {
        return {
          amount: amount,
          from: from,
          to: to,
          result: amount,
          rate: 1
        };
      }

      const rates = await this.getExchangeRates(from);

      if (!rates.rates[to]) {
        throw new Error(`Currency ${to} not found`);
      }

      const rate = rates.rates[to];
      const result = amount * rate;

      return {
        amount: amount,
        from: from,
        to: to,
        result: result,
        rate: rate,
        date: rates.date,
        timestamp: Date.now()
      };

    } catch (error) {
      console.error('Error converting currency:', error);
      throw error;
    }
  }

  getPopularCurrencies() {
    return [
      { code: 'USD', name: 'US Dollar', symbol: '$', flag: 'us' },
      { code: 'EUR', name: 'Euro', symbol: '€', flag: 'eu' },
      { code: 'GBP', name: 'British Pound', symbol: '£', flag: 'gb' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: 'jp' },
      { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', flag: 'ch' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: '$', flag: 'ca' },
      { code: 'AUD', name: 'Australian Dollar', symbol: '$', flag: 'au' },
      { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: 'cn' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: 'in' },
      { code: 'EGP', name: 'Egyptian Pound', symbol: '£', flag: 'eg' },
      { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س', flag: 'sa' },
      { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', flag: 'ae' },
      { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', flag: 'kw' },
      { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', flag: 'qa' },
      { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', flag: 'bh' },
      { code: 'OMR', name: 'Omani Rial', symbol: 'ر.ع.', flag: 'om' },
      { code: 'JOD', name: 'Jordanian Dinar', symbol: 'د.ا', flag: 'jo' },
      { code: 'TRY', name: 'Turkish Lira', symbol: '₺', flag: 'tr' },
      { code: 'ZAR', name: 'South African Rand', symbol: 'R', flag: 'za' },
      { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', flag: 'br' },
      { code: 'MXN', name: 'Mexican Peso', symbol: '$', flag: 'mx' },
      { code: 'SGD', name: 'Singapore Dollar', symbol: '$', flag: 'sg' },
      { code: 'HKD', name: 'Hong Kong Dollar', symbol: '$', flag: 'hk' },
      { code: 'NZD', name: 'New Zealand Dollar', symbol: '$', flag: 'nz' },
      { code: 'KRW', name: 'South Korean Won', symbol: '₩', flag: 'kr' },
      { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', flag: 'se' },
      { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', flag: 'no' },
      { code: 'DKK', name: 'Danish Krone', symbol: 'kr', flag: 'dk' },
      { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', flag: 'pl' },
      { code: 'THB', name: 'Thai Baht', symbol: '฿', flag: 'th' },
      { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', flag: 'my' },
      { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', flag: 'id' },
      { code: 'PHP', name: 'Philippine Peso', symbol: '₱', flag: 'ph' },
      { code: 'RUB', name: 'Russian Ruble', symbol: '₽', flag: 'ru' }
    ];
  }

  async getAllCurrencies() {
    try {
      const rates = await this.getExchangeRates('USD');
      const currencies = [];

      for (const code in rates.rates) {
        const popular = this.getPopularCurrencies().find(c => c.code === code);
        
        currencies.push({
          code: code,
          name: popular?.name || code,
          symbol: popular?.symbol || '',
          flag: popular?.flag || ''
        });
      }

      return currencies.sort((a, b) => a.code.localeCompare(b.code));

    } catch (error) {
      console.error('Error getting all currencies:', error);
      return this.getPopularCurrencies();
    }
  }

  searchCurrencies(currencies, searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (!term) return currencies;
    
    return currencies.filter(currency =>
      currency.code.toLowerCase().includes(term) ||
      currency.name.toLowerCase().includes(term)
    );
  }

  formatAmount(amount, currency) {
    const popularCurrency = this.getPopularCurrencies().find(c => c.code === currency);
    const symbol = popularCurrency?.symbol || currency;
    
    return `${amount.toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })} ${symbol}`;
  }

  getFallbackRates(baseCurrency) {
    console.warn('⚠️ Using fallback exchange rates');
    
    const fallbackRates = {
      'USD': {
        'EUR': 0.92,
        'GBP': 0.79,
        'JPY': 148.50,
        'EGP': 30.90,
        'SAR': 3.75,
        'AED': 3.67,
        'KWD': 0.31,
        'QAR': 3.64,
        'CAD': 1.35,
        'AUD': 1.52,
        'CHF': 0.88,
        'CNY': 7.24,
        'INR': 83.10
      }
    };

    const rates = fallbackRates[baseCurrency] || fallbackRates['USD'];

    return {
      base: baseCurrency,
      date: new Date().toISOString().split('T')[0],
      rates: {
        ...rates,
        [baseCurrency]: 1
      }
    };
  }

  clearCache() {
    this.cache.clear();
  }
}

export default new CurrencyService();