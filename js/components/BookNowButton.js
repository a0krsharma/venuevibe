class BookNowButton extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.venueId = this.getAttribute('venue-id') || '';
        this.venueName = this.getAttribute('venue-name') || 'Venue';
        this.currency = this.getAttribute('currency') || '₹';
        this.variant = this.getAttribute('variant') || 'primary';
        this.size = this.getAttribute('size') || 'medium';
        this.fullWidth = this.hasAttribute('full-width');
    }

    static get observedAttributes() {
        return ['venue-id', 'venue-name', 'currency', 'variant', 'size', 'full-width'];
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

    setupEventListeners() {
        const button = this.shadowRoot.querySelector('button');
        if (button) {
            button.addEventListener('click', this.handleClick.bind(this));
        }
    }

    handleClick() {
        // Create or find the booking modal
        let modal = document.querySelector('booking-modal');
        
        if (!modal) {
            modal = document.createElement('booking-modal');
            document.body.appendChild(modal);
        }
        
        // Update modal attributes
        modal.setAttribute('venue-id', this.venueId);
        modal.setAttribute('venue-name', this.venueName);
        modal.setAttribute('currency', this.currency);
        
        // Open the modal
        modal.open();
    }

    get styles() {
        return `
            <style>
                :host {
                    display: inline-block;
                    width: ${this.fullWidth ? '100%' : 'auto'};
                }
                
                button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    font-weight: 600;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    width: 100%;
                    white-space: nowrap;
                    
                    /* Variant styles */
                    ${this.variant === 'primary' ? `
                        background-color: #C59A5A; /* VenueVibe gold */
                        color: white;
                        border: 1px solid #B08B4A;
                        
                        &:hover {
                            background-color: #B08B4A;
                        }
                        
                        &:active {
                            background-color: #9C7C42;
                        }
                    ` : ''}
                    
                    ${this.variant === 'maroon' ? `
                        background-color: #4E0C0C; /* VenueVibe maroon */
                        color: white;
                        border: 1px solid #3A0909;
                        
                        &:hover {
                            background-color: #3A0909;
                        }
                        
                        &:active {
                            background-color: #260606;
                        }
                    ` : ''}
                    
                    ${this.variant === 'secondary' ? `
                        background-color: white;
                        color: #4a90e2;
                        border: 1px solid #4a90e2;
                        
                        &:hover {
                            background-color: #f5f9ff;
                        }
                        
                        &:active {
                            background-color: #e6f0ff;
                        }
                    ` : ''}
                    
                    ${this.variant === 'text' ? `
                        background: none;
                        color: #4a90e2;
                        border: none;
                        text-decoration: underline;
                        padding: 0;
                        
                        &:hover {
                            color: #3a7bc8;
                        }
                    ` : ''}
                    
                    /* Size styles */
                    ${this.size === 'small' ? `
                        font-size: 0.8rem;
                        padding: 0.4rem 0.8rem;
                    ` : ''}
                    
                    ${this.size === 'medium' ? `
                        font-size: 1rem;
                        padding: 0.6rem 1.2rem;
                    ` : ''}
                    
                    ${this.size === 'large' ? `
                        font-size: 1.1rem;
                        padding: 0.8rem 1.6rem;
                    ` : ''}
                    
                    /* Disabled state */
                    &:disabled {
                        opacity: 0.6;
                        cursor: not-allowed;
                    }
                    
                    /* Focus state */
                    &:focus {
                        outline: none;
                        box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.3);
                    }
                }
                
                .button-content {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                }
                        
                @media (max-width: 480px) {
                    :host {
                        width: 100%;
                    }
                    
                    button {
                        width: 100%;
                    }
                }
            </style>
        `;
    }

    render() {
        this.shadowRoot.innerHTML = `
            ${this.styles}
            <button type="button">
                <span class="button-content">
                    <slot>Book Now</slot>
                </span>
            </button>
        `;
        
        // Re-setup event listeners after rendering
        this.setupEventListeners();
    }
}

// Register the custom element
customElements.define('book-now-button', BookNowButton);
