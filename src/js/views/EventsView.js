import StateManager from '../utils/StateManager.js';
import EventsService from '../services/EventsService.js';
import { $, show, hide, showLoading, hideLoading, showToast, setHTML, setText } from '../utils/DOMHelpers.js';

class EventsView {
  constructor() {
    this.elements = {
      view: $('#events-view'),
      content: $('#events-content'),
      selection: $('.view-header-selection'),
      emptyState: null
    };
    
    this.events = [];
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
      this.showEmptyState('No City Selected', 'Select a country and city from the dashboard to discover events');
      return;
    }

    try {
      showLoading('Loading events...');
      
      this.events = await EventsService.getEvents(city, country.code);
      
      StateManager.setEvents(this.events);
      
      this.render();
      
      hideLoading();
      
    } catch (error) {
      console.error('Error loading events:', error);
      hideLoading();
      this.showEmptyState('Failed to Load Events', 'Could not load events data. Please try again.');
      showToast('Failed to load events', 'error');
    }
  }

  render() {
    if (!this.events || this.events.length === 0) {
      this.showEmptyState('No Events Found', 'No upcoming events found for this city.');
      return;
    }

    const country = StateManager.getSelectedCountry();
    const city = StateManager.getSelectedCity();

    this.updateSelectionBadge(country, city);

    let html = '';

    this.events.forEach(event => {
      html += this.renderEventCard(event);
    });

    setHTML(this.elements.content, html);

    this.bindSaveButtons();
  }

  renderEventCard(event) {
    const date = new Date(event.date);
    const dateFormatted = date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });

    return `
      <div class="event-card">
        <div class="event-card-image">
          <img src="${event.image}" alt="${event.name}">
          <span class="event-card-category">${event.category}</span>
          <button class="event-card-save" data-type="event" data-id="${event.id}">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <div class="event-card-body">
          <h3>${event.name}</h3>
          <div class="event-card-info">
            <div><i class="fa-regular fa-calendar"></i>${dateFormatted} at ${event.time || 'TBA'}</div>
            <div><i class="fa-solid fa-location-dot"></i>${event.venue.name}, ${event.venue.city}</div>
          </div>
          <div class="event-card-footer">
            <button class="btn-event" data-type="event" data-id="${event.id}">
              <i class="fa-regular fa-heart"></i> Save
            </button>
            <a href="${event.url}" class="btn-buy-ticket" target="_blank">
              <i class="fa-solid fa-ticket"></i> Buy Tickets
            </a>
          </div>
        </div>
      </div>
    `;
  }

  updateSelectionBadge(country, city) {
    const selectionBadges = document.querySelectorAll('#events-view .view-header-selection .current-selection-badge');
    
    selectionBadges.forEach(badge => {
      const html = `
        <img src="${country.flag}" alt="${country.name}" class="selection-flag">
        <span>${country.name}</span>
        <span class="selection-city">• ${city}</span>
      `;
      setHTML(badge, html);
    });
  }

  bindSaveButtons() {
    const saveButtons = this.elements.content.querySelectorAll('.event-card-save, .btn-event');
    
    saveButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        
        const eventId = btn.getAttribute('data-id');
        const event = this.events.find(e => e.id === eventId);
        
        if (event) {
          this.savePlan(event);
          
          const icon = btn.querySelector('i');
          if (icon) {
            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');
            
            setTimeout(() => {
              icon.classList.remove('fa-solid');
              icon.classList.add('fa-regular');
            }, 2000);
          }
        }
      });
    });
  }

  savePlan(event) {
    const country = StateManager.getSelectedCountry();
    const city = StateManager.getSelectedCity();
    
    const plan = {
      type: 'event',
      id: `event-${event.id}`,
      name: event.name,
      date: event.date,
      country: country.name,
      countryCode: country.code,
      city: city,
      details: {
        category: event.category,
        genre: event.genre,
        venue: event.venue.name,
        time: event.time,
        image: event.image
      },
      savedAt: new Date().toISOString()
    };

    if (window.WanderlustApp) {
      const success = window.WanderlustApp.savePlan(plan);
      
      if (success) {
        showToast(`${event.name} saved to your plans!`, 'success');
      } else {
        showToast('Failed to save plan', 'error');
      }
    }
  }

  showEmptyState(title, message) {
    const html = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-ticket-simple"></i></div>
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

export default EventsView;