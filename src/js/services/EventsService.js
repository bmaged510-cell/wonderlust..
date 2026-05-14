class EventsService {
  constructor() {
    this.apiKey = 'YOUR_TICKETMASTER_API_KEY';
    this.baseURL = 'https://app.ticketmaster.com/discovery/v2';
    this.cache = new Map();
  }

  async getEvents(city, countryCode = '') {
    try {
      const cacheKey = `${city}-${countryCode}`;
      
      if (this.cache.has(cacheKey)) {
        console.log(`📦 Using cached events for ${city}`);
        return this.cache.get(cacheKey);
      }

      console.log(`🎫 Fetching events for ${city}...`);

      const events = this.getFallbackEvents(city, countryCode);

      this.cache.set(cacheKey, events);

      console.log(`✅ Loaded ${events.length} events for ${city}`);

      return events;

    } catch (error) {
      console.error('Error fetching events:', error);
      return this.getFallbackEvents(city, countryCode);
    }
  }

  formatEvent(event) {
    const venue = event._embedded?.venues?.[0] || {};
    const classification = event.classifications?.[0] || {};
    const images = event.images || [];
    const primaryImage = images.find(img => img.ratio === '16_9' && img.width > 400) || images[0];

    return {
      id: event.id,
      name: event.name,
      url: event.url,
      
      date: event.dates?.start?.localDate,
      time: event.dates?.start?.localTime,
      dateTime: event.dates?.start?.dateTime,
      timezone: event.dates?.timezone,
      
      category: classification.segment?.name || 'Event',
      genre: classification.genre?.name || '',
      subGenre: classification.subGenre?.name || '',
      type: classification.type?.name || '',
      
      venue: {
        name: venue.name || 'TBA',
        address: venue.address?.line1 || '',
        city: venue.city?.name || '',
        country: venue.country?.name || '',
        location: venue.location || {}
      },
      
      image: primaryImage?.url || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=400&h=200&fit=crop',
      
      priceRanges: event.priceRanges || [],
      info: event.info || '',
      pleaseNote: event.pleaseNote || ''
    };
  }

  getFallbackEvents(city, countryCode) {
    const baseEvents = [
      {
        id: '1',
        name: `Live Music Concert in ${city}`,
        category: 'Music',
        genre: 'Rock',
        date: '2026-02-15',
        time: '20:00:00',
        venue: {
          name: `${city} Arena`,
          city: city,
          address: 'Main Street'
        },
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&h=200&fit=crop',
        url: '#'
      },
      {
        id: '2',
        name: `${city} Jazz Festival`,
        category: 'Music',
        genre: 'Jazz',
        date: '2026-03-10',
        time: '19:00:00',
        venue: {
          name: `${city} Opera House`,
          city: city,
          address: 'Culture District'
        },
        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop',
        url: '#'
      },
      {
        id: '3',
        name: `Football Match in ${city}`,
        category: 'Sports',
        genre: 'Football',
        date: '2026-02-22',
        time: '19:00:00',
        venue: {
          name: `${city} Stadium`,
          city: city,
          address: 'Sports Complex'
        },
        image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=200&fit=crop',
        url: '#'
      },
      {
        id: '4',
        name: `Theatre Play: The Classics`,
        category: 'Arts & Theatre',
        genre: 'Drama',
        date: '2026-03-05',
        time: '21:00:00',
        venue: {
          name: `${city} Cultural Center`,
          city: city,
          address: 'Downtown'
        },
        image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400&h=200&fit=crop',
        url: '#'
      },
      {
        id: '5',
        name: `Symphony Orchestra Performance`,
        category: 'Music',
        genre: 'Classical',
        date: '2026-03-12',
        time: '19:30:00',
        venue: {
          name: `${city} Concert Hall`,
          city: city,
          address: 'Arts Avenue'
        },
        image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=200&fit=crop',
        url: '#'
      },
      {
        id: '6',
        name: `Stand-up Comedy Night`,
        category: 'Comedy',
        genre: 'Stand-up',
        date: '2026-02-28',
        time: '21:00:00',
        venue: {
          name: `${city} Comedy Club`,
          city: city,
          address: 'Entertainment District'
        },
        image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=400&h=200&fit=crop',
        url: '#'
      }
    ];

    return baseEvents;
  }

  searchEvents(events, searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (!term) return events;
    
    return events.filter(event =>
      event.name.toLowerCase().includes(term) ||
      event.category.toLowerCase().includes(term) ||
      event.genre.toLowerCase().includes(term) ||
      event.venue.name.toLowerCase().includes(term)
    );
  }

  filterByCategory(events, category) {
    if (!category) return events;
    
    return events.filter(event =>
      event.category.toLowerCase() === category.toLowerCase()
    );
  }

  sortByDate(events, ascending = true) {
    return [...events].sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return ascending ? dateA - dateB : dateB - dateA;
    });
  }

  getUpcomingEvents(events, limit = 10) {
    const now = new Date();
    
    return events
      .filter(event => new Date(event.date) >= now)
      .slice(0, limit);
  }

  clearCache() {
    this.cache.clear();
  }
}

export default new EventsService();