class BookingModal extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.venueId = this.getAttribute('venue-id') || '';
        this.venueName = this.getAttribute('venue-name') || 'Venue';
        this.pricePerHour = this.getAttribute('price-per-hour') || '0';
        this.currency = this.getAttribute('currency') || '₹';
        this.isOpen = false;
    }

    static get observedAttributes() {
        return ['venue-id', 'venue-name', 'price-per-hour', 'currency'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            this[name] = newValue;
            this.render();
        }
    }

    connectedCallback() {
        this.render();
        this.setupEventListeners();
    }

    disconnectedCallback() {
        this.removeEventListeners();
    }

    open() {
        this.isOpen = true;
        this.render();
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.isOpen = false;
        this.render();
        document.body.style.overflow = '';
    }

    handleBackdropClick(e) {
        if (e.target === this.shadowRoot.querySelector('.modal-backdrop')) {
            this.close();
        }
    }

    setupEventListeners() {
        this.removeEventListeners();
        
        // Handle backdrop click
        const backdrop = this.shadowRoot.querySelector('.modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', this.handleBackdropClick.bind(this));
        }
        
        // Handle close button click
        const closeButton = this.shadowRoot.querySelector('.close-button');
        if (closeButton) {
            closeButton.addEventListener('click', () => this.close());
        }
    }

    removeEventListeners() {
        const backdrop = this.shadowRoot.querySelector('.modal-backdrop');
        if (backdrop) {
            backdrop.removeEventListener('click', this.handleBackdropClick);
        }
        
        const closeButton = this.shadowRoot.querySelector('.close-button');
        if (closeButton) {
            closeButton.removeEventListener('click', this.close);
        }
    }

    get styles() {
        return `
            <style>
                :host {
                    display: ${this.isOpen ? 'block' : 'none'};
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 1000;
                }
                
                .modal-backdrop {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 20px;
                    box-sizing: border-box;
                    animation: fadeIn 0.3s ease;
                }
                
                .modal-content {
                    background: white;
                    border-radius: 8px;
                    max-width: 500px;
                    width: 100%;
                    max-height: 90vh;
                    overflow-y: auto;
                    position: relative;
                    animation: slideIn 0.3s ease;
                }
                
                .modal-header {
                    position: sticky;
                    top: 0;
                    background: white;
                    padding: 1rem;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    z-index: 1;
                }
                
                .modal-title {
                    margin: 0;
                    font-size: 1.5rem;
                    color: #333;
                }
                
                .close-button {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #666;
                    padding: 0.5rem;
                    line-height: 1;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background-color 0.2s;
                }
                
                .close-button:hover {
                    background-color: #f5f5f5;
                    color: #333;
                }
                
                .modal-body {
                    padding: 1.5rem;
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                
                @keyframes slideIn {
                    from { 
                        transform: translateY(20px);
                        opacity: 0;
                    }
                    to { 
                        transform: translateY(0);
                        opacity: 1;
                    }
                }
                
                @media (max-width: 600px) {
                    .modal-content {
                        max-width: 100%;
                        max-height: 100vh;
                        border-radius: 0;
                    }
                }
            </style>
        `;
    }

    render() {
        if (!this.isOpen) {
            this.shadowRoot.innerHTML = '';
            return;
        }

        this.shadowRoot.innerHTML = `
            ${this.styles}
            <div class="modal-backdrop">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title">Book ${this.venueName}</h2>
                        <button class="close-button" aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <booking-form 
                            venue-id="${this.venueId}"
                            venue-name="${this.venueName}"
                            price-per-hour="${this.pricePerHour}"
                            currency="${this.currency}"
                        ></booking-form>
                    </div>
                </div>
            </div>
        `;

        // Re-setup event listeners after rendering
        this.setupEventListeners();
    }
}

// Register the custom element
customElements.define('booking-modal', BookingModal);
