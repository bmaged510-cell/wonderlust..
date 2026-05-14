import CurrencyService from '../services/CurrencyService.js';
import { $, show, hide, showLoading, hideLoading, showToast, setHTML, setText, getValue, setValue, on } from '../utils/DOMHelpers.js';

class CurrencyView {
  constructor() {
    this.elements = {
      view: $('#currency-view'),
      amountInput: $('#currency-amount'),
      fromSelect: $('#currency-from'),
      toSelect: $('#currency-to'),
      swapBtn: $('#swap-currencies-btn'),
      convertBtn: $('#convert-btn'),
      resultDiv: $('#currency-result'),
      popularCurrencies: $('#popular-currencies')
    };
    
    this.currencies = [];
    this.exchangeRates = null;
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return;
    
    try {
      await this.loadCurrencies();
      
      this.populateCurrencyDropdowns();
      
      this.bindEvents();
      
      this.renderPopularCurrencies();
      
      this.isInitialized = true;
      
    } catch (error) {
      console.error('Error initializing currency view:', error);
      showToast('Failed to load currencies', 'error');
    }
  }

  async loadCurrencies() {
    try {
      this.currencies = await CurrencyService.getAllCurrencies();
    } catch (error) {
      console.error('Error loading currencies:', error);
      this.currencies = CurrencyService.getPopularCurrencies();
    }
  }

  populateCurrencyDropdowns() {
    if (!this.elements.fromSelect || !this.elements.toSelect) return;

    this.elements.fromSelect.innerHTML = '';
    this.elements.toSelect.innerHTML = '';

    const popularCurrencies = CurrencyService.getPopularCurrencies();

    popularCurrencies.forEach(currency => {
      const optionFrom = document.createElement('option');
      optionFrom.value = currency.code;
      optionFrom.textContent = `${currency.code} - ${currency.name}`;
      this.elements.fromSelect.appendChild(optionFrom);

      const optionTo = document.createElement('option');
      optionTo.value = currency.code;
      optionTo.textContent = `${currency.code} - ${currency.name}`;
      this.elements.toSelect.appendChild(optionTo);
    });

    setValue(this.elements.fromSelect, 'USD');
    setValue(this.elements.toSelect, 'EGP');
  }

  bindEvents() {
    if (this.elements.convertBtn) {
      on(this.elements.convertBtn, 'click', () => {
        this.convertCurrency();
      });
    }

    if (this.elements.swapBtn) {
      on(this.elements.swapBtn, 'click', () => {
        this.swapCurrencies();
      });
    }

    if (this.elements.amountInput) {
      on(this.elements.amountInput, 'keypress', (e) => {
        if (e.key === 'Enter') {
          this.convertCurrency();
        }
      });
    }
  }

  async convertCurrency() {
    const amount = parseFloat(getValue(this.elements.amountInput));
    const from = getValue(this.elements.fromSelect);
    const to = getValue(this.elements.toSelect);

    if (!amount || amount <= 0) {
      showToast('Please enter a valid amount', 'warning');
      return;
    }

    if (!from || !to) {
      showToast('Please select currencies', 'warning');
      return;
    }

    try {
      showLoading('Converting...');

      const result = await CurrencyService.convert(amount, from, to);

      this.displayResult(result);

      hideLoading();

    } catch (error) {
      console.error('Error converting currency:', error);
      hideLoading();
      showToast('Failed to convert currency', 'error');
    }
  }

  displayResult(result) {
    if (!this.elements.resultDiv) return;

    const html = `
      <div class="conversion-display">
        <div class="conversion-from">
          <span class="amount">${result.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span class="currency-code">${result.from}</span>
        </div>
        <div class="conversion-equals"><i class="fa-solid fa-equals"></i></div>
        <div class="conversion-to">
          <span class="amount">${result.result.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span class="currency-code">${result.to}</span>
        </div>
      </div>
      <div class="exchange-rate-info">
        <p>1 ${result.from} = ${result.rate.toFixed(6)} ${result.to}</p>
        <small>Last updated: ${result.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</small>
      </div>
    `;

    setHTML(this.elements.resultDiv, html);
    show(this.elements.resultDiv);
  }

  swapCurrencies() {
    const from = getValue(this.elements.fromSelect);
    const to = getValue(this.elements.toSelect);

    setValue(this.elements.fromSelect, to);
    setValue(this.elements.toSelect, from);

    if (this.elements.resultDiv && !this.elements.resultDiv.classList.contains('hidden')) {
      this.convertCurrency();
    }
  }

  renderPopularCurrencies() {
    if (!this.elements.popularCurrencies) return;

    const popularCurrencies = CurrencyService.getPopularCurrencies().slice(0, 8);

    CurrencyService.getExchangeRates('USD').then(rates => {
      let html = '';

      popularCurrencies.forEach(currency => {
        const rate = rates.rates[currency.code] || 1;

        html += `
          <div class="popular-currency-card">
            <img src="https://flagcdn.com/w40/${currency.flag}.png" alt="${currency.code}" class="flag">
            <div class="info">
              <div class="code">${currency.code}</div>
              <div class="name">${currency.name}</div>
            </div>
            <div class="rate">${rate.toFixed(4)}</div>
          </div>
        `;
      });

      setHTML(this.elements.popularCurrencies, html);
    }).catch(error => {
      console.error('Error loading popular currencies:', error);
    });
  }

  show() {
    if (!this.isInitialized) {
      this.init();
    }
  }

  hide() {
  }
}

export default CurrencyView;