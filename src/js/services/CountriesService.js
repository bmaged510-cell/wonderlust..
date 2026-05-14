class CountriesService {
  constructor() {
    this.baseURL = 'https://restcountries.com/v3.1';
    this.countriesCache = null; 
  }

  async getAllCountries() {
    try {
      if (this.countriesCache) {
        return this.countriesCache;
      }

      console.log('🌍 Fetching countries from API...');
      
      const countries = this.getFallbackCountries();
      
      this.countriesCache = countries;
      
      console.log(`✅ Loaded ${countries.length} countries`);

      return countries;
      
    } catch (error) {
      console.error('Error fetching countries:', error);
      return this.getFallbackCountries();
    }
  }

  async getCountryByCode(countryCode) {
    try {
      const allCountries = await this.getAllCountries();
      const country = allCountries.find(c => c.cca2 === countryCode.toUpperCase());
      
      if (country) {
        return country;
      }
      
      throw new Error(`Country with code ${countryCode} not found`);
    } catch (error) {
      console.error('Error fetching country by code:', error);
      throw error;
    }
  }

  async getCountryByName(countryName) {
    try {
      const allCountries = await this.getAllCountries();
      const country = allCountries.find(c => 
        c.name.common.toLowerCase() === countryName.toLowerCase()
      );
      
      if (country) {
        return country;
      }
      
      throw new Error(`Country ${countryName} not found`);
    } catch (error) {
      console.error('Error fetching country by name:', error);
      throw error;
    }
  }

  formatCountryData(country) {
    if (!country) return null;

    return {
      name: country.name.common,
      officialName: country.name.official,
      code: country.cca2, 
      code3: country.cca3, 
      
      flag: country.flags.png,
      flagSvg: country.flags.svg,
      flagEmoji: country.flag,
      
      capital: country.capital ? country.capital[0] : 'N/A',
      region: country.region,
      subregion: country.subregion,
      continent: country.continents ? country.continents[0] : country.region,
      
      population: country.population,
      area: country.area,
      
      languages: country.languages ? Object.values(country.languages) : [],
      currencies: country.currencies ? this.formatCurrencies(country.currencies) : [],
      
      callingCode: country.idd.root 
        ? `${country.idd.root}${country.idd.suffixes ? country.idd.suffixes[0] : ''}`
        : 'N/A',
      drivingSide: country.car?.side || 'N/A',
      timezones: country.timezones || [],
      timezone: country.timezones ? country.timezones[0] : 'UTC',
      
      borders: country.borders || [],
      
      startOfWeek: country.startOfWeek || 'monday',
      
      mapUrl: country.maps?.googleMaps || `https://www.google.com/maps/place/${country.name.common}`,
      latlng: country.latlng || [0, 0]
    };
  }

  formatCurrencies(currencies) {
    const formatted = [];
    for (const [code, data] of Object.entries(currencies)) {
      formatted.push({
        code: code,
        name: data.name,
        symbol: data.symbol
      });
    }
    return formatted;
  }

  async searchCountries(searchTerm) {
    try {
      const allCountries = await this.getAllCountries();
      
      const term = searchTerm.toLowerCase().trim();
      
      if (!term) return allCountries;

      return allCountries.filter(country => {
        const name = country.name.common.toLowerCase();
        const officialName = country.name.official.toLowerCase();
        const code = country.cca2.toLowerCase();
        
        return name.includes(term) || 
               officialName.includes(term) || 
               code.includes(term);
      });
    } catch (error) {
      console.error('Error searching countries:', error);
      return [];
    }
  }

  async getCountriesByRegion(region) {
    try {
      const allCountries = await this.getAllCountries();
      return allCountries.filter(c => c.region === region);
    } catch (error) {
      console.error('Error fetching countries by region:', error);
      throw error;
    }
  }

  clearCache() {
    this.countriesCache = null;
  }

  getFallbackCountries() {
    console.warn('⚠️ Using fallback country data');
    
    return [
      {
        name: { common: 'Egypt', official: 'Arab Republic of Egypt' },
        cca2: 'EG',
        cca3: 'EGY',
        flag: '🇪🇬',
        flags: { 
          png: 'https://flagcdn.com/w320/eg.png',
          svg: 'https://flagcdn.com/eg.svg'
        },
        capital: ['Cairo'],
        region: 'Africa',
        subregion: 'Northern Africa',
        population: 102334403,
        area: 1002450,
        languages: { ara: 'Arabic' },
        currencies: { EGP: { name: 'Egyptian pound', symbol: '£' } },
        idd: { root: '+2', suffixes: ['0'] },
        car: { side: 'right' },
        timezones: ['UTC+02:00'],
        borders: ['ISR', 'LBY', 'PSE', 'SDN'],
        startOfWeek: 'saturday',
        maps: { googleMaps: 'https://goo.gl/maps/uoDRhXbsqjG6L7VG7' },
        latlng: [27, 30],
        continents: ['Africa']
      },
      
      {
        name: { common: 'Saudi Arabia', official: 'Kingdom of Saudi Arabia' },
        cca2: 'SA',
        cca3: 'SAU',
        flag: '🇸🇦',
        flags: {
          png: 'https://flagcdn.com/w320/sa.png',
          svg: 'https://flagcdn.com/sa.svg'
        },
        capital: ['Riyadh'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 34813867,
        area: 2149690,
        languages: { ara: 'Arabic' },
        currencies: { SAR: { name: 'Saudi riyal', symbol: 'ر.س' } },
        idd: { root: '+9', suffixes: ['66'] },
        car: { side: 'right' },
        timezones: ['UTC+03:00'],
        borders: ['IRQ', 'JOR', 'KWT', 'OMN', 'QAT', 'ARE', 'YEM'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/5PSjvdJ1AyaLFRrG9' },
        latlng: [25, 45],
        continents: ['Asia']
      },
      
      {
        name: { common: 'United Arab Emirates', official: 'United Arab Emirates' },
        cca2: 'AE',
        cca3: 'ARE',
        flag: '🇦🇪',
        flags: {
          png: 'https://flagcdn.com/w320/ae.png',
          svg: 'https://flagcdn.com/ae.svg'
        },
        capital: ['Abu Dhabi'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 9890400,
        area: 83600,
        languages: { ara: 'Arabic' },
        currencies: { AED: { name: 'United Arab Emirates dirham', symbol: 'د.إ' } },
        idd: { root: '+9', suffixes: ['71'] },
        car: { side: 'right' },
        timezones: ['UTC+04:00'],
        borders: ['OMN', 'SAU'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/AZZTDA6GzVAnKmVY8' },
        latlng: [24, 54],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Kuwait', official: 'State of Kuwait' },
        cca2: 'KW',
        cca3: 'KWT',
        flag: '🇰🇼',
        flags: {
          png: 'https://flagcdn.com/w320/kw.png',
          svg: 'https://flagcdn.com/kw.svg'
        },
        capital: ['Kuwait City'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 4270563,
        area: 17818,
        languages: { ara: 'Arabic' },
        currencies: { KWD: { name: 'Kuwaiti dinar', symbol: 'د.ك' } },
        idd: { root: '+9', suffixes: ['65'] },
        car: { side: 'right' },
        timezones: ['UTC+03:00'],
        borders: ['IRQ', 'SAU'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/aqr3aNQjS1BAvksJ7' },
        latlng: [29.5, 45.75],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Qatar', official: 'State of Qatar' },
        cca2: 'QA',
        cca3: 'QAT',
        flag: '🇶🇦',
        flags: {
          png: 'https://flagcdn.com/w320/qa.png',
          svg: 'https://flagcdn.com/qa.svg'
        },
        capital: ['Doha'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 2881060,
        area: 11586,
        languages: { ara: 'Arabic' },
        currencies: { QAR: { name: 'Qatari riyal', symbol: 'ر.ق' } },
        idd: { root: '+9', suffixes: ['74'] },
        car: { side: 'right' },
        timezones: ['UTC+03:00'],
        borders: ['SAU'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/ZV4KSeJpGSN7HGYG7' },
        latlng: [25.5, 51.25],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Bahrain', official: 'Kingdom of Bahrain' },
        cca2: 'BH',
        cca3: 'BHR',
        flag: '🇧🇭',
        flags: {
          png: 'https://flagcdn.com/w320/bh.png',
          svg: 'https://flagcdn.com/bh.svg'
        },
        capital: ['Manama'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 1701583,
        area: 765,
        languages: { ara: 'Arabic' },
        currencies: { BHD: { name: 'Bahraini dinar', symbol: '.د.ب' } },
        idd: { root: '+9', suffixes: ['73'] },
        car: { side: 'right' },
        timezones: ['UTC+03:00'],
        borders: [],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/5Zue99Zc6vFBHxzJ7' },
        latlng: [26, 50.55],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Oman', official: 'Sultanate of Oman' },
        cca2: 'OM',
        cca3: 'OMN',
        flag: '🇴🇲',
        flags: {
          png: 'https://flagcdn.com/w320/om.png',
          svg: 'https://flagcdn.com/om.svg'
        },
        capital: ['Muscat'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 5106622,
        area: 309500,
        languages: { ara: 'Arabic' },
        currencies: { OMR: { name: 'Omani rial', symbol: 'ر.ع.' } },
        idd: { root: '+9', suffixes: ['68'] },
        car: { side: 'right' },
        timezones: ['UTC+04:00'],
        borders: ['SAU', 'ARE', 'YEM'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/L2BoXoAwDDwWecnw5' },
        latlng: [21, 57],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Jordan', official: 'Hashemite Kingdom of Jordan' },
        cca2: 'JO',
        cca3: 'JOR',
        flag: '🇯🇴',
        flags: {
          png: 'https://flagcdn.com/w320/jo.png',
          svg: 'https://flagcdn.com/jo.svg'
        },
        capital: ['Amman'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 10203140,
        area: 89342,
        languages: { ara: 'Arabic' },
        currencies: { JOD: { name: 'Jordanian dinar', symbol: 'د.ا' } },
        idd: { root: '+9', suffixes: ['62'] },
        car: { side: 'right' },
        timezones: ['UTC+03:00'],
        borders: ['IRQ', 'ISR', 'PSE', 'SAU', 'SYR'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/ko1dzSDKg8Gsi9A98' },
        latlng: [31, 36],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Lebanon', official: 'Lebanese Republic' },
        cca2: 'LB',
        cca3: 'LBN',
        flag: '🇱🇧',
        flags: {
          png: 'https://flagcdn.com/w320/lb.png',
          svg: 'https://flagcdn.com/lb.svg'
        },
        capital: ['Beirut'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 6825442,
        area: 10452,
        languages: { ara: 'Arabic', fra: 'French' },
        currencies: { LBP: { name: 'Lebanese pound', symbol: 'ل.ل' } },
        idd: { root: '+9', suffixes: ['61'] },
        car: { side: 'right' },
        timezones: ['UTC+02:00'],
        borders: ['ISR', 'SYR'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/Sz5VCU8UFBqMyTdc9' },
        latlng: [33.83333333, 35.83333333],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Morocco', official: 'Kingdom of Morocco' },
        cca2: 'MA',
        cca3: 'MAR',
        flag: '🇲🇦',
        flags: {
          png: 'https://flagcdn.com/w320/ma.png',
          svg: 'https://flagcdn.com/ma.svg'
        },
        capital: ['Rabat'],
        region: 'Africa',
        subregion: 'Northern Africa',
        population: 36910558,
        area: 446550,
        languages: { ara: 'Arabic', ber: 'Berber' },
        currencies: { MAD: { name: 'Moroccan dirham', symbol: 'د.م.' } },
        idd: { root: '+2', suffixes: ['12'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['DZA', 'ESH', 'ESP'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/6oMv3dyBZg3iaXQ5A' },
        latlng: [32, -5],
        continents: ['Africa']
      },
      
      {
        name: { common: 'Algeria', official: "People's Democratic Republic of Algeria" },
        cca2: 'DZ',
        cca3: 'DZA',
        flag: '🇩🇿',
        flags: {
          png: 'https://flagcdn.com/w320/dz.png',
          svg: 'https://flagcdn.com/dz.svg'
        },
        capital: ['Algiers'],
        region: 'Africa',
        subregion: 'Northern Africa',
        population: 43851043,
        area: 2381741,
        languages: { ara: 'Arabic' },
        currencies: { DZD: { name: 'Algerian dinar', symbol: 'د.ج' } },
        idd: { root: '+2', suffixes: ['13'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['TUN', 'LBY', 'NER', 'ESH', 'MRT', 'MLI', 'MAR'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/RsAyAfyaiNVb8DpW8' },
        latlng: [28, 3],
        continents: ['Africa']
      },
      
      {
        name: { common: 'Tunisia', official: 'Tunisian Republic' },
        cca2: 'TN',
        cca3: 'TUN',
        flag: '🇹🇳',
        flags: {
          png: 'https://flagcdn.com/w320/tn.png',
          svg: 'https://flagcdn.com/tn.svg'
        },
        capital: ['Tunis'],
        region: 'Africa',
        subregion: 'Northern Africa',
        population: 11818618,
        area: 163610,
        languages: { ara: 'Arabic' },
        currencies: { TND: { name: 'Tunisian dinar', symbol: 'د.ت' } },
        idd: { root: '+2', suffixes: ['16'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['DZA', 'LBY'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/KgUmpZdUuNRaougs8' },
        latlng: [34, 9],
        continents: ['Africa']
      },
      
      {
        name: { common: 'United States', official: 'United States of America' },
        cca2: 'US',
        cca3: 'USA',
        flag: '🇺🇸',
        flags: {
          png: 'https://flagcdn.com/w320/us.png',
          svg: 'https://flagcdn.com/us.svg'
        },
        capital: ['Washington, D.C.'],
        region: 'Americas',
        subregion: 'North America',
        population: 329484123,
        area: 9372610,
        languages: { eng: 'English' },
        currencies: { USD: { name: 'United States dollar', symbol: '$' } },
        idd: { root: '+1', suffixes: [] },
        car: { side: 'right' },
        timezones: ['UTC-05:00'],
        borders: ['CAN', 'MEX'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/e8M246zY4BSjkjAv6' },
        latlng: [38, -97],
        continents: ['North America']
      },
      
      {
        name: { common: 'United Kingdom', official: 'United Kingdom of Great Britain and Northern Ireland' },
        cca2: 'GB',
        cca3: 'GBR',
        flag: '🇬🇧',
        flags: {
          png: 'https://flagcdn.com/w320/gb.png',
          svg: 'https://flagcdn.com/gb.svg'
        },
        capital: ['London'],
        region: 'Europe',
        subregion: 'Northern Europe',
        population: 67215293,
        area: 242900,
        languages: { eng: 'English' },
        currencies: { GBP: { name: 'British pound', symbol: '£' } },
        idd: { root: '+4', suffixes: ['4'] },
        car: { side: 'left' },
        timezones: ['UTC+00:00'],
        borders: ['IRL'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/FoDtc3UKMkFsXAjHA' },
        latlng: [54, -2],
        continents: ['Europe']
      },
      
      {
        name: { common: 'France', official: 'French Republic' },
        cca2: 'FR',
        cca3: 'FRA',
        flag: '🇫🇷',
        flags: {
          png: 'https://flagcdn.com/w320/fr.png',
          svg: 'https://flagcdn.com/fr.svg'
        },
        capital: ['Paris'],
        region: 'Europe',
        subregion: 'Western Europe',
        population: 67391582,
        area: 551695,
        languages: { fra: 'French' },
        currencies: { EUR: { name: 'Euro', symbol: '€' } },
        idd: { root: '+3', suffixes: ['3'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['AND', 'BEL', 'DEU', 'ITA', 'LUX', 'MCO', 'ESP', 'CHE'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/g7QxxSFsWyTPKuzd7' },
        latlng: [46, 2],
        continents: ['Europe']
      },
      
      {
        name: { common: 'Germany', official: 'Federal Republic of Germany' },
        cca2: 'DE',
        cca3: 'DEU',
        flag: '🇩🇪',
        flags: {
          png: 'https://flagcdn.com/w320/de.png',
          svg: 'https://flagcdn.com/de.svg'
        },
        capital: ['Berlin'],
        region: 'Europe',
        subregion: 'Western Europe',
        population: 83240525,
        area: 357114,
        languages: { deu: 'German' },
        currencies: { EUR: { name: 'Euro', symbol: '€' } },
        idd: { root: '+4', suffixes: ['9'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['AUT', 'BEL', 'CZE', 'DNK', 'FRA', 'LUX', 'NLD', 'POL', 'CHE'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/mD9FBMq1nvXUBrkv6' },
        latlng: [51, 9],
        continents: ['Europe']
      },
      
      {
        name: { common: 'Italy', official: 'Italian Republic' },
        cca2: 'IT',
        cca3: 'ITA',
        flag: '🇮🇹',
        flags: {
          png: 'https://flagcdn.com/w320/it.png',
          svg: 'https://flagcdn.com/it.svg'
        },
        capital: ['Rome'],
        region: 'Europe',
        subregion: 'Southern Europe',
        population: 59554023,
        area: 301336,
        languages: { ita: 'Italian' },
        currencies: { EUR: { name: 'Euro', symbol: '€' } },
        idd: { root: '+3', suffixes: ['9'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['AUT', 'FRA', 'SMR', 'SVN', 'CHE', 'VAT'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/8M1K27TDj7StTRTq8' },
        latlng: [42.83333333, 12.83333333],
        continents: ['Europe']
      },
      
      {
        name: { common: 'Spain', official: 'Kingdom of Spain' },
        cca2: 'ES',
        cca3: 'ESP',
        flag: '🇪🇸',
        flags: {
          png: 'https://flagcdn.com/w320/es.png',
          svg: 'https://flagcdn.com/es.svg'
        },
        capital: ['Madrid'],
        region: 'Europe',
        subregion: 'Southern Europe',
        population: 47351567,
        area: 505992,
        languages: { spa: 'Spanish' },
        currencies: { EUR: { name: 'Euro', symbol: '€' } },
        idd: { root: '+3', suffixes: ['4'] },
        car: { side: 'right' },
        timezones: ['UTC', 'UTC+01:00'],
        borders: ['AND', 'FRA', 'GIB', 'PRT', 'MAR'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/138JaXW8EZzRVitY9' },
        latlng: [40, -4],
        continents: ['Europe']
      },
      
      {
        name: { common: 'Netherlands', official: 'Kingdom of the Netherlands' },
        cca2: 'NL',
        cca3: 'NLD',
        flag: '🇳🇱',
        flags: {
          png: 'https://flagcdn.com/w320/nl.png',
          svg: 'https://flagcdn.com/nl.svg'
        },
        capital: ['Amsterdam'],
        region: 'Europe',
        subregion: 'Western Europe',
        population: 17441139,
        area: 41850,
        languages: { nld: 'Dutch' },
        currencies: { EUR: { name: 'Euro', symbol: '€' } },
        idd: { root: '+3', suffixes: ['1'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['BEL', 'DEU'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/Hv6zQswGhFxoVVBm6' },
        latlng: [52.5, 5.75],
        continents: ['Europe']
      },
      
      {
        name: { common: 'Switzerland', official: 'Swiss Confederation' },
        cca2: 'CH',
        cca3: 'CHE',
        flag: '🇨🇭',
        flags: {
          png: 'https://flagcdn.com/w320/ch.png',
          svg: 'https://flagcdn.com/ch.svg'
        },
        capital: ['Bern'],
        region: 'Europe',
        subregion: 'Western Europe',
        population: 8636896,
        area: 41284,
        languages: { fra: 'French', gsw: 'Swiss German', ita: 'Italian', roh: 'Romansh' },
        currencies: { CHF: { name: 'Swiss franc', symbol: 'Fr.' } },
        idd: { root: '+4', suffixes: ['1'] },
        car: { side: 'right' },
        timezones: ['UTC+01:00'],
        borders: ['AUT', 'FRA', 'ITA', 'LIE', 'DEU'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/uVuZcXaxSx5jLyEC9' },
        latlng: [47, 8],
        continents: ['Europe']
      },
      
      {
        name: { common: 'Greece', official: 'Hellenic Republic' },
        cca2: 'GR',
        cca3: 'GRC',
        flag: '🇬🇷',
        flags: {
          png: 'https://flagcdn.com/w320/gr.png',
          svg: 'https://flagcdn.com/gr.svg'
        },
        capital: ['Athens'],
        region: 'Europe',
        subregion: 'Southern Europe',
        population: 10715549,
        area: 131990,
        languages: { ell: 'Greek' },
        currencies: { EUR: { name: 'Euro', symbol: '€' } },
        idd: { root: '+3', suffixes: ['0'] },
        car: { side: 'right' },
        timezones: ['UTC+02:00'],
        borders: ['ALB', 'BGR', 'TUR', 'MKD'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/LHGcAvuRyD2iKECC6' },
        latlng: [39, 22],
        continents: ['Europe']
      },
      
      {
        name: { common: 'Turkey', official: 'Republic of Turkey' },
        cca2: 'TR',
        cca3: 'TUR',
        flag: '🇹🇷',
        flags: {
          png: 'https://flagcdn.com/w320/tr.png',
          svg: 'https://flagcdn.com/tr.svg'
        },
        capital: ['Ankara'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 84339067,
        area: 783562,
        languages: { tur: 'Turkish' },
        currencies: { TRY: { name: 'Turkish lira', symbol: '₺' } },
        idd: { root: '+9', suffixes: ['0'] },
        car: { side: 'right' },
        timezones: ['UTC+03:00'],
        borders: ['ARM', 'AZE', 'BGR', 'GEO', 'GRC', 'IRN', 'IRQ', 'SYR'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/dXFFraiUDfcB6Quk6' },
        latlng: [39, 35],
        continents: ['Europe', 'Asia']
      },
      
      {
        name: { common: 'Argentina', official: 'Argentine Republic' },
        cca2: 'AR',
        cca3: 'ARG',
        flag: '🇦🇷',
        flags: {
          png: 'https://flagcdn.com/w320/ar.png',
          svg: 'https://flagcdn.com/ar.svg'
        },
        capital: ['Buenos Aires'],
        region: 'Americas',
        subregion: 'South America',
        population: 45376763,
        area: 2780400,
        languages: { spa: 'Spanish' },
        currencies: { ARS: { name: 'Argentine peso', symbol: '$' } },
        idd: { root: '+5', suffixes: ['4'] },
        car: { side: 'right' },
        timezones: ['UTC-03:00'],
        borders: ['BOL', 'BRA', 'CHL', 'PRY', 'URY'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/Z9DXNxhf2o93kvyc6' },
        latlng: [-34, -64],
        continents: ['South America']
      },
      
      {
        name: { common: 'Brazil', official: 'Federative Republic of Brazil' },
        cca2: 'BR',
        cca3: 'BRA',
        flag: '🇧🇷',
        flags: {
          png: 'https://flagcdn.com/w320/br.png',
          svg: 'https://flagcdn.com/br.svg'
        },
        capital: ['Brasília'],
        region: 'Americas',
        subregion: 'South America',
        population: 212559409,
        area: 8515767,
        languages: { por: 'Portuguese' },
        currencies: { BRL: { name: 'Brazilian real', symbol: 'R$' } },
        idd: { root: '+5', suffixes: ['5'] },
        car: { side: 'right' },
        timezones: ['UTC-05:00', 'UTC-04:00', 'UTC-03:00', 'UTC-02:00'],
        borders: ['ARG', 'BOL', 'COL', 'GUF', 'GUY', 'PRY', 'PER', 'SUR', 'URY', 'VEN'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/waCKk21HeeqFzkNC9' },
        latlng: [-10, -55],
        continents: ['South America']
      },
      
      {
        name: { common: 'Canada', official: 'Canada' },
        cca2: 'CA',
        cca3: 'CAN',
        flag: '🇨🇦',
        flags: {
          png: 'https://flagcdn.com/w320/ca.png',
          svg: 'https://flagcdn.com/ca.svg'
        },
        capital: ['Ottawa'],
        region: 'Americas',
        subregion: 'North America',
        population: 38005238,
        area: 9984670,
        languages: { eng: 'English', fra: 'French' },
        currencies: { CAD: { name: 'Canadian dollar', symbol: '$' } },
        idd: { root: '+1', suffixes: [] },
        car: { side: 'right' },
        timezones: ['UTC-08:00', 'UTC-07:00', 'UTC-06:00', 'UTC-05:00', 'UTC-04:00', 'UTC-03:30'],
        borders: ['USA'],
        startOfWeek: 'sunday',
        maps: { googleMaps: 'https://goo.gl/maps/jmEVLugreeqiZXxbA' },
        latlng: [60, -95],
        continents: ['North America']
      },
      
      {
        name: { common: 'Mexico', official: 'United Mexican States' },
        cca2: 'MX',
        cca3: 'MEX',
        flag: '🇲🇽',
        flags: {
          png: 'https://flagcdn.com/w320/mx.png',
          svg: 'https://flagcdn.com/mx.svg'
        },
        capital: ['Mexico City'],
        region: 'Americas',
        subregion: 'North America',
        population: 128932753,
        area: 1964375,
        languages: { spa: 'Spanish' },
        currencies: { MXN: { name: 'Mexican peso', symbol: '$' } },
        idd: { root: '+5', suffixes: ['2'] },
        car: { side: 'right' },
        timezones: ['UTC-08:00', 'UTC-07:00', 'UTC-06:00'],
        borders: ['BLZ', 'GTM', 'USA'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/s5g7imNPMeQBXfmQ8' },
        latlng: [23, -102],
        continents: ['North America']
      },
      
      {
        name: { common: 'China', official: "People's Republic of China" },
        cca2: 'CN',
        cca3: 'CHN',
        flag: '🇨🇳',
        flags: {
          png: 'https://flagcdn.com/w320/cn.png',
          svg: 'https://flagcdn.com/cn.svg'
        },
        capital: ['Beijing'],
        region: 'Asia',
        subregion: 'Eastern Asia',
        population: 1402112000,
        area: 9706961,
        languages: { zho: 'Chinese' },
        currencies: { CNY: { name: 'Chinese yuan', symbol: '¥' } },
        idd: { root: '+8', suffixes: ['6'] },
        car: { side: 'right' },
        timezones: ['UTC+08:00'],
        borders: ['AFG', 'BTN', 'MMR', 'HKG', 'IND', 'KAZ', 'NPL', 'PRK', 'KGZ', 'LAO', 'MAC', 'MNG', 'PAK', 'RUS', 'TJK', 'VNM'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/P4p3WNfpf5N3SXqN7' },
        latlng: [35, 105],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Japan', official: 'Japan' },
        cca2: 'JP',
        cca3: 'JPN',
        flag: '🇯🇵',
        flags: {
          png: 'https://flagcdn.com/w320/jp.png',
          svg: 'https://flagcdn.com/jp.svg'
        },
        capital: ['Tokyo'],
        region: 'Asia',
        subregion: 'Eastern Asia',
        population: 125836021,
        area: 377930,
        languages: { jpn: 'Japanese' },
        currencies: { JPY: { name: 'Japanese yen', symbol: '¥' } },
        idd: { root: '+8', suffixes: ['1'] },
        car: { side: 'left' },
        timezones: ['UTC+09:00'],
        borders: [],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/NGTLSCSrA8bMrvnX9' },
        latlng: [36, 138],
        continents: ['Asia']
      },
      
      {
        name: { common: 'South Korea', official: 'Republic of Korea' },
        cca2: 'KR',
        cca3: 'KOR',
        flag: '🇰🇷',
        flags: {
          png: 'https://flagcdn.com/w320/kr.png',
          svg: 'https://flagcdn.com/kr.svg'
        },
        capital: ['Seoul'],
        region: 'Asia',
        subregion: 'Eastern Asia',
        population: 51780579,
        area: 100210,
        languages: { kor: 'Korean' },
        currencies: { KRW: { name: 'South Korean won', symbol: '₩' } },
        idd: { root: '+8', suffixes: ['2'] },
        car: { side: 'right' },
        timezones: ['UTC+09:00'],
        borders: ['PRK'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/7ecjaJXefjAQhxjGA' },
        latlng: [37, 127.5],
        continents: ['Asia']
      },
      
      {
        name: { common: 'India', official: 'Republic of India' },
        cca2: 'IN',
        cca3: 'IND',
        flag: '🇮🇳',
        flags: {
          png: 'https://flagcdn.com/w320/in.png',
          svg: 'https://flagcdn.com/in.svg'
        },
        capital: ['New Delhi'],
        region: 'Asia',
        subregion: 'Southern Asia',
        population: 1380004385,
        area: 3287590,
        languages: { eng: 'English', hin: 'Hindi' },
        currencies: { INR: { name: 'Indian rupee', symbol: '₹' } },
        idd: { root: '+9', suffixes: ['1'] },
        car: { side: 'left' },
        timezones: ['UTC+05:30'],
        borders: ['BGD', 'BTN', 'MMR', 'CHN', 'NPL', 'PAK'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/WSk3fLwG4vtPQetp7' },
        latlng: [20, 77],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Thailand', official: 'Kingdom of Thailand' },
        cca2: 'TH',
        cca3: 'THA',
        flag: '🇹🇭',
        flags: {
          png: 'https://flagcdn.com/w320/th.png',
          svg: 'https://flagcdn.com/th.svg'
        },
        capital: ['Bangkok'],
        region: 'Asia',
        subregion: 'South-Eastern Asia',
        population: 69799978,
        area: 513120,
        languages: { tha: 'Thai' },
        currencies: { THB: { name: 'Thai baht', symbol: '฿' } },
        idd: { root: '+6', suffixes: ['6'] },
        car: { side: 'left' },
        timezones: ['UTC+07:00'],
        borders: ['MMR', 'KHM', 'LAO', 'MYS'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/qeU6uqsfW4nCCwzw9' },
        latlng: [15, 100],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Malaysia', official: 'Malaysia' },
        cca2: 'MY',
        cca3: 'MYS',
        flag: '🇲🇾',
        flags: {
          png: 'https://flagcdn.com/w320/my.png',
          svg: 'https://flagcdn.com/my.svg'
        },
        capital: ['Kuala Lumpur'],
        region: 'Asia',
        subregion: 'South-Eastern Asia',
        population: 32365998,
        area: 330803,
        languages: { eng: 'English', msa: 'Malay' },
        currencies: { MYR: { name: 'Malaysian ringgit', symbol: 'RM' } },
        idd: { root: '+6', suffixes: ['0'] },
        car: { side: 'left' },
        timezones: ['UTC+08:00'],
        borders: ['BRN', 'IDN', 'THA'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/qrY1PNeUXGyXDcPy6' },
        latlng: [2.5, 112.5],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Singapore', official: 'Republic of Singapore' },
        cca2: 'SG',
        cca3: 'SGP',
        flag: '🇸🇬',
        flags: {
          png: 'https://flagcdn.com/w320/sg.png',
          svg: 'https://flagcdn.com/sg.svg'
        },
        capital: ['Singapore'],
        region: 'Asia',
        subregion: 'South-Eastern Asia',
        population: 5685807,
        area: 710,
        languages: { zho: 'Chinese', eng: 'English', msa: 'Malay', tam: 'Tamil' },
        currencies: { SGD: { name: 'Singapore dollar', symbol: '$' } },
        idd: { root: '+6', suffixes: ['5'] },
        car: { side: 'left' },
        timezones: ['UTC+08:00'],
        borders: [],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/QbQt8N85CmJy7SW69' },
        latlng: [1.36666666, 103.8],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Armenia', official: 'Republic of Armenia' },
        cca2: 'AM',
        cca3: 'ARM',
        flag: '🇦🇲',
        flags: {
          png: 'https://flagcdn.com/w320/am.png',
          svg: 'https://flagcdn.com/am.svg'
        },
        capital: ['Yerevan'],
        region: 'Asia',
        subregion: 'Western Asia',
        population: 2963234,
        area: 29743,
        languages: { hye: 'Armenian' },
        currencies: { AMD: { name: 'Armenian dram', symbol: '֏' } },
        idd: { root: '+3', suffixes: ['74'] },
        car: { side: 'right' },
        timezones: ['UTC+04:00'],
        borders: ['AZE', 'GEO', 'IRN', 'TUR'],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/azWUtK9bUQYEyccbA' },
        latlng: [40, 45],
        continents: ['Asia']
      },
      
      {
        name: { common: 'Australia', official: 'Commonwealth of Australia' },
        cca2: 'AU',
        cca3: 'AUS',
        flag: '🇦🇺',
        flags: {
          png: 'https://flagcdn.com/w320/au.png',
          svg: 'https://flagcdn.com/au.svg'
        },
        capital: ['Canberra'],
        region: 'Oceania',
        subregion: 'Australia and New Zealand',
        population: 25687041,
        area: 7692024,
        languages: { eng: 'English' },
        currencies: { AUD: { name: 'Australian dollar', symbol: '$' } },
        idd: { root: '+6', suffixes: ['1'] },
        car: { side: 'left' },
        timezones: ['UTC+05:00', 'UTC+06:30', 'UTC+07:00', 'UTC+08:00', 'UTC+09:30', 'UTC+10:00', 'UTC+10:30', 'UTC+11:30'],
        borders: [],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/DcjaDa7UbhnZTndH6' },
        latlng: [-27, 133],
        continents: ['Oceania']
      },
      
      {
        name: { common: 'New Zealand', official: 'New Zealand' },
        cca2: 'NZ',
        cca3: 'NZL',
        flag: '🇳🇿',
        flags: {
          png: 'https://flagcdn.com/w320/nz.png',
          svg: 'https://flagcdn.com/nz.svg'
        },
        capital: ['Wellington'],
        region: 'Oceania',
        subregion: 'Australia and New Zealand',
        population: 5084300,
        area: 270467,
        languages: { eng: 'English', mri: 'Māori', nzs: 'New Zealand Sign Language' },
        currencies: { NZD: { name: 'New Zealand dollar', symbol: '$' } },
        idd: { root: '+6', suffixes: ['4'] },
        car: { side: 'left' },
        timezones: ['UTC-11:00', 'UTC-10:00', 'UTC+12:00', 'UTC+12:45', 'UTC+13:00'],
        borders: [],
        startOfWeek: 'monday',
        maps: { googleMaps: 'https://goo.gl/maps/xXiDQo65dwdpw9iu8' },
        latlng: [-41, 174],
        continents: ['Oceania']
      }
    ];
  }
}

export default new CountriesService();