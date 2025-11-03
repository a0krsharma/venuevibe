import { supabase } from '../utils/supabaseClient.js';

class BookingForm extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.venueId = this.getAttribute('venue-id') || '';
        this.venueName = this.getAttribute('venue-name') || 'Venue';
        this.pricePerHour = this.getAttribute('price-per-hour') || '0';
        this.currency = this.getAttribute('currency') || '₹';
    }

    static get observedAttributes() {
        return ['venue-id', 'venue-name', 'price-per-hour', 'currency'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            // Convert hyphenated attribute names to camelCase property names
            const propertyMap = {
                'venue-id': 'venueId',
                'venue-name': 'venueName',
                'price-per-hour': 'pricePerHour',
                'currency': 'currency'
            };

            const propertyName = propertyMap[name] || name;
            this[propertyName] = newValue;

            // Only re-render if the component is already connected AND venues haven't been loaded yet
            // This prevents clearing the dropdown options after venues are populated
            if (this.shadowRoot && this.shadowRoot.children.length > 0 && !this.venuesData) {
                console.log('🔄 Attribute changed, re-rendering (no venues loaded yet)');
                this.render();
            } else if (this.venuesData) {
                console.log('🔄 Attribute changed, updating only header (venues already loaded)');
                // Just update the header without re-rendering the entire form
                const header = this.shadowRoot?.querySelector('.booking-header h3');
                const priceElement = this.shadowRoot?.querySelector('.booking-header .price');

                if (header) header.textContent = newValue;
                if (priceElement && propertyName === 'pricePerHour') {
                    priceElement.textContent = `${this.currency}${parseInt(newValue).toLocaleString()}`;
                }
            }
        }
    }

    connectedCallback() {
        // Update properties from attributes when component connects
        this.venueId = this.getAttribute('venue-id') || '';
        this.venueName = this.getAttribute('venue-name') || 'Venue';
        this.pricePerHour = this.getAttribute('price-per-hour') || '0';
        this.currency = this.getAttribute('currency') || '₹';

        console.log('BookingForm connected with venue ID:', this.venueId);

        // Show helpful warning if no venue-id but don't block
        if (!this.venueId) {
            console.warn('BookingForm: No venue-id provided. Please set venue-id attribute for proper venue association.');
        }

        this.render();
        this.setupEventListeners();
        this.loadVenues();

        // Ensure form submission is handled
        const form = this.shadowRoot?.querySelector('#booking-form');
        if (form) {
            form.addEventListener('submit', this.handleSubmit.bind(this));
        }
    }

    async loadVenues() {
        try {
            console.log('📡 BookingForm: Fetching venues from Supabase...');

            // First, get the table structure to see what columns exist
            console.log('🔍 Getting table structure...');
            let tableInfo = null;
            try {
                const structureResponse = await fetch('https://lxmmbhluigdkxwzwcjpc.supabase.co/rest/v1/venues?select=*', {
                    method: 'GET',
                    headers: {
                        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4bW1iaGx1aWdka3h3endjanBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzNjg2NDIsImV4cCI6MjA3Njk0NDY0Mn0.B6DP95sf2jI6Y-ubkd1j6Uk8VCPCooPfcdkiBHIyI7s',
                        'Content-Type': 'application/json'
                    }
                });

                if (structureResponse.ok) {
                    tableInfo = await structureResponse.json();
                    console.log('✅ Table structure retrieved:', tableInfo);
                    if (tableInfo && tableInfo.length > 0) {
                        console.log('📋 Available columns:', Object.keys(tableInfo[0]));
                    }
                }
            } catch (error) {
                console.log('⚠️ Could not get table structure:', error.message);
            }

            // Get venues with flexible approach
            let venues = null;
            try {
                const response = await fetch('https://lxmmbhluigdkxwzwcjpc.supabase.co/rest/v1/venues', {
                    method: 'GET',
                    headers: {
                        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4bW1iaGx1aWdka3h3endjanBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzNjg2NDIsImV4cCI6MjA3Njk0NDY0Mn0.B6DP95sf2jI6Y-ubkd1j6Uk8VCPCooPfcdkiBHIyI7s',
                        'Content-Type': 'application/json'
                    }
                });

                console.log('📡 Venues fetch status:', response.status, response.statusText);

                if (response.ok) {
                    venues = await response.json();
                    console.log('✅ Venues fetched successfully:', venues);
                    console.log('📊 Total venues found:', venues ? venues.length : 0);
                } else {
                    const errorText = await response.text();
                    console.error('❌ Failed to fetch venues:', errorText);
                }
            } catch (error) {
                console.error('❌ Network error fetching venues:', error);
            }

            // Populate venue selector
            const venueSelect = this.shadowRoot.querySelector('#venue-select');
            if (venueSelect) {
                // Clear existing options except the first one
                venueSelect.innerHTML = '<option value="">Choose a venue...</option>';

                // If no venues found, show message
                if (!venues || venues.length === 0) {
                    venueSelect.innerHTML = '<option value="">No venues found in database</option>';
                    console.log('⚠️ No venues in database');
                    return;
                }

                // Add venues using the actual database columns
                venues.forEach((venue, index) => {
                    const option = document.createElement('option');

                    // Use the actual database columns
                    const id = venue.id;
                    const name = venue.name || `Venue ${id}`;
                    const price = venue.base_price || 0; // Your database uses base_price
                    const address = venue.address || '';
                    const city = venue.city || '';
                    const description = venue.description || '';
                    const venueType = venue.venue_type || '';

                    option.value = id;
                    option.textContent = name;
                    if (price > 0) {
                        option.textContent += ` - ₹${price}`;
                    }
                    if (address && city) {
                        option.textContent += ` (${address}, ${city})`;
                    } else if (address) {
                        option.textContent += ` (${address})`;
                    } else if (city) {
                        option.textContent += ` (${city})`;
                    }

                    venueSelect.appendChild(option);
                    console.log(`✅ Added: ${name} - ₹${price}${address ? ' (' + address + ')' : ''}`);
                    if (description) console.log(`   Description: ${description}`);
                    if (venueType) console.log(`   Type: ${venueType}`);
                });

                // Debug: Check what's actually in the dropdown
                console.log('🔍 Dropdown HTML after population:', venueSelect.innerHTML);
                console.log('🔍 Dropdown options count:', venueSelect.options.length);
                console.log('🔍 First few options:', Array.from(venueSelect.options).slice(0, 3).map(opt => `${opt.value}: ${opt.textContent}`));

                console.log('✅ Dropdown populated with', venues.length, 'venues from database');

                // Store venues data for later use
                this.setVenuesData(venues);

                // Handle venue selection
                venueSelect.addEventListener('change', (e) => {
                    this.handleVenueSelection(e.target.value);
                });

                // Auto-select first venue only if venues are properly loaded
                if (venues.length > 0) {
                    console.log('🎯 Auto-selecting first venue:', venues[0].name);
                    venueSelect.value = venues[0].id;
                    this.handleVenueSelection(venues[0].id);
                }

            } else {
                console.error('❌ Venue select element not found');
            }

        } catch (error) {
            console.error('❌ Failed to load venues:', error);

            // Show error in dropdown
            const venueSelect = this.shadowRoot.querySelector('#venue-select');
            if (venueSelect) {
                venueSelect.innerHTML = '<option value="">Error loading venues from database</option>';
            }
        }
    }

    handleVenueSelection(venueId) {
        console.log('🎯 BookingForm: Venue selected:', venueId);

        try {
            if (venueId) {
                // Update component properties
                this.venueId = venueId;

                // Find the selected venue data to update display
                if (this.venuesData) {
                    const selectedVenue = this.venuesData.find(v => v.id === venueId);
                    if (selectedVenue) {
                        // Use the actual database columns
                        const name = selectedVenue.name || 'Selected Venue';
                        const price = selectedVenue.base_price || 0;
                        const address = selectedVenue.address || '';
                        const city = selectedVenue.city || '';
                        const description = selectedVenue.description || '';
                        const venueType = selectedVenue.venue_type || '';
                        const capacity = selectedVenue.capacity || '';
                        const amenities = selectedVenue.amenities || '';

                        this.venueName = name;
                        this.pricePerHour = price.toString();

                        console.log(`✅ Selected: ${name} - ₹${price}`);
                        if (address) console.log(`📍 Address: ${address}`);
                        if (city) console.log(`🏙️ City: ${city}`);
                        if (description) console.log(`📝 Description: ${description}`);
                        if (venueType) console.log(`🏢 Type: ${venueType}`);
                        if (capacity) console.log(`👥 Capacity: ${capacity}`);

                        // Show all available fields
                        console.log('📋 Complete venue data:', selectedVenue);
                    } else {
                        console.log('⚠️ Selected venue not found in venues data');
                    }
                } else {
                    // Fallback for when venues data isn't stored
                    this.venueName = 'Selected Venue';
                    this.pricePerHour = '0';
                    console.log('⚠️ Using fallback data - venues data not available');
                }

                // Update the header without re-rendering the entire form
                const header = this.shadowRoot.querySelector('.booking-header h3');
                const priceElement = this.shadowRoot.querySelector('.booking-header .price');

                if (header) {
                    header.textContent = this.venueName;
                }
                if (priceElement) {
                    priceElement.textContent = `${this.currency}${parseInt(this.pricePerHour).toLocaleString()}`;
                }

                // Update the submit button text
                const submitBtn = this.shadowRoot.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = `Book ${this.venueName} for ${this.currency}${parseInt(this.pricePerHour).toLocaleString()}/hour`;
                }

                console.log('✅ BookingForm: Updated header with venue:', this.venueName);
            }
        } catch (error) {
            console.error('❌ Error in handleVenueSelection:', error);
            // Fallback to safe values
            this.venueName = 'Selected Venue';
            this.pricePerHour = '0';
        }
    }

    // Store venues data for later use
    setVenuesData(venues) {
        this.venuesData = venues;
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    setupEventListeners() {
        // Add form submit listener
        const form = this.shadowRoot?.querySelector('#booking-form');
        if (form) {
            form.addEventListener('submit', this.handleSubmit);
        }

        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const dateInput = this.shadowRoot?.querySelector('#date');
        if (!dateInput) return;
        
        dateInput.min = this.formatDate(tomorrow);
        
        // Time validation
        const timeSelect = this.shadowRoot?.querySelector('#time');
        if (!timeSelect) return;
        
        const now = new Date();
        
        const updateTimeOptions = () => {
            const selectedDate = new Date(dateInput.value);
            const isToday = selectedDate.toDateString() === today.toDateString();
            
            // Enable all options first
            Array.from(timeSelect.options).forEach(option => {
                if (option.value) { // Skip the first 'Select a time' option
                    option.disabled = false;
                }
            });
            
            if (isToday) {
                const currentHour = now.getHours();
                // Disable past hours for today
                Array.from(timeSelect.options).forEach(option => {
                    if (option.value) {
                        const optionHour = parseInt(option.value.split(':')[0]);
                        option.disabled = optionHour <= currentHour;
                    }
                });
            }
        };
        
        dateInput.addEventListener('change', updateTimeOptions);
        
        // Initialize time options if date is already selected
        if (dateInput.value) {
            updateTimeOptions();
        }
    }

    handleSubmit = async (e) => {
        e.preventDefault();
        
        const form = this.shadowRoot.querySelector('#booking-form');
        if (!form) {
            console.error('Form element not found');
            this.showNotification('Form error. Please refresh the page and try again.', 'error');
            return;
        }

        // Get form data
        const formData = new FormData(form);

        // Get venue ID from the form's venue selection
        const selectedVenueId = formData.get('venue-select');

        // Validate venue selection
        if (!selectedVenueId) {
            this.showNotification('⚠️ Please select a venue first.', 'error');
            return;
        }

        // Find the selected venue data
        let selectedVenue = null;
        if (this.venuesData) {
            selectedVenue = this.venuesData.find(v => v.id === selectedVenueId);
        }

        if (!selectedVenue) {
            this.showNotification('⚠️ Selected venue data not found. Please refresh and try again.', 'error');
            return;
        }

        // Update component with selected venue data
        this.venueId = selectedVenueId;

        // Determine price and name from database data
        const price = selectedVenue.base_price || 0;
        const name = selectedVenue.name || 'Selected Venue';
        const address = selectedVenue.address || '';
        const city = selectedVenue.city || '';
        const description = selectedVenue.description || '';
        const venueType = selectedVenue.venue_type || '';
        const capacity = selectedVenue.capacity || '';
        const amenities = selectedVenue.amenities || '';

        this.venueName = name;
        this.pricePerHour = price.toString();

        console.log('Form submit - venue ID:', this.venueId);
        console.log('Selected venue data:', {
            name,
            price,
            address,
            city,
            description,
            venueType,
            capacity,
            amenities,
            allFields: selectedVenue
        });
        
        const bookingData = {
            venue_id: this.venueId,
            booking_date: formData.get('date'),
            start_time: formData.get('time'),
            end_time: this.calculateEndTime(formData.get('time'), parseInt(formData.get('duration'))),
            duration_hours: parseFloat(formData.get('duration')),
            number_of_guests: parseInt(formData.get('guests')),
            customer_name: formData.get('name').trim(),
            customer_email: formData.get('email').trim(),
            customer_phone: formData.get('phone').trim(),
            special_requests: (formData.get('special-requests') || '').trim(),
            status: 'pending',
            total_amount: parseFloat(price) * parseFloat(formData.get('duration')),
            currency: this.currency,
            booking_reference: 'BK' + Date.now()
        };

        // Basic validation
        if (!bookingData.booking_date || !bookingData.start_time) {
            this.showNotification('Please select date and time', 'error');
            return;
        }

        // Validate time format
        if (!bookingData.start_time.match(/^\d{2}:\d{2}$/)) {
            this.showNotification('Please select a valid time', 'error');
            return;
        }

        if (!bookingData.customer_name || !bookingData.customer_email || !bookingData.customer_phone) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(bookingData.customer_email)) {
            this.showNotification('Please enter a valid email address', 'error');
            return;
        }

        // Phone validation (basic)
        const phoneRegex = /^[0-9]{10,15}$/;
        if (!phoneRegex.test(bookingData.customer_phone.replace(/[^0-9]/g, ''))) {
            this.showNotification('Please enter a valid phone number', 'error');
            return;
        }

        // Disable submit button
        const submitBtn = this.shadowRoot.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Processing...';
        }

        try {
            console.log('Submitting booking to Supabase:', bookingData);
            
            // Check if user is logged in
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                bookingData.user_id = session.user.id;
            }
            
            // Insert booking into Supabase
            console.log('📤 Inserting booking into Supabase...');
            console.log('📤 Booking data:', bookingData);
            console.log('📤 Auth session:', await supabase.auth.getSession());

            const { data, error } = await supabase
                .from('bookings')
                .insert([bookingData])
                .select();

            console.log('📥 Supabase response:', { data, error });

            if (error) {
                console.error('❌ Supabase insert error:', error);
                console.error('❌ Error code:', error.code);
                console.error('❌ Error message:', error.message);
                console.error('❌ Error details:', error.details);
                throw error;
            }
            
            console.log('Booking created successfully:', data);
            
            // Show success message
            this.showNotification('🎉 Booking submitted successfully! We\'ll contact you soon.', 'success');
            
            // Reset form
            form.reset();
            
            // Dispatch event that booking was successful
            this.dispatchEvent(new CustomEvent('booking-success', {
                bubbles: true,
                composed: true,
                detail: { 
                    bookingId: data[0].id,
                    bookingReference: data[0].booking_reference,
                    ...bookingData,
                    timestamp: new Date().toISOString()
                }
            }));
            
        } catch (error) {
            console.error('Booking submission failed:', error);

            // Provide specific error messages
            let errorMessage = 'Please try again later.';
            if (error.code === '42501') {
                errorMessage = 'Database access issue. Please contact support or try refreshing the page.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            this.showNotification('❌ Failed to submit booking: ' + errorMessage, 'error');
        } finally {
            // Re-enable submit button
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Book Now';
            }
        }
    }

    calculateEndTime(startTime, durationHours) {
        // Handle edge cases
        if (!startTime || typeof startTime !== 'string') {
            console.error('Invalid startTime:', startTime);
            return '13:00'; // Default to 1:00 PM
        }

        try {
            const [hours, minutes] = startTime.split(':').map(Number);

            // Ensure we have valid numbers
            if (isNaN(hours) || isNaN(minutes)) {
                console.error('Invalid time format:', startTime);
                return '13:00';
            }

            const endHours = (hours + durationHours) % 24;
            return `${endHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        } catch (error) {
            console.error('Error calculating end time:', error, 'startTime:', startTime);
            return '13:00'; // Fallback
        }
    }

    showNotification(message, type = 'info') {
        try {
            // Create notification container if it doesn't exist
            let container = this.shadowRoot.querySelector('.notification-container');
            if (!container) {
                container = document.createElement('div');
                container.className = 'notification-container';
                this.shadowRoot.appendChild(container);
                
                // Add styles for notifications
                const style = document.createElement('style');
                style.textContent = `
                    .notification-container {
                        position: fixed;
                        top: 20px;
                        right: 20px;
                        z-index: 1000;
                    }
                    .notification {
                        padding: 12px 20px;
                        margin-bottom: 10px;
                        border-radius: 4px;
                        color: white;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                        animation: slideIn 0.3s ease-out;
                        max-width: 300px;
                    }
                    .notification.success {
                        background: #4CAF50;
                    }
                    .notification.error {
                        background: #F44336;
                    }
                    .notification.info {
                        background: #2196F3;
                    }
                    @keyframes slideIn {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                `;
                this.shadowRoot.appendChild(style);
            }
            
            // Create notification
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.textContent = message;
            
            // Add to container
            container.appendChild(notification);
            
            // Auto-remove after 5 seconds
            setTimeout(() => {
                notification.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 300);
            }, 5000);
            
        } catch (error) {
            console.error('Error showing notification:', error);
            // Fallback to console if notification fails
            console[type === 'error' ? 'error' : 'log'](`[${type.toUpperCase()}] ${message}`);
        }
    }

    get styles() {
        return `
            <style>
                :host {
                    display: block;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    max-width: 400px;
                    margin: 0 auto;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                    border-radius: 8px;
                    overflow: hidden;
                    background: white;
                }
                
                .booking-header {
                    background: #4E0C0C; /* Maroon */
                    color: white;
                    padding: 1.2rem 1rem;
                }
                
                .form-group {
                    margin-bottom: 1.2rem;
                }

                .form-group label {
                    display: block;
                    margin-bottom: 0.5rem;
                    font-weight: 600;
                    color: #333;
                }

                .form-control {
                    width: 100%;
                    padding: 0.7rem;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    font-size: 1rem;
                    transition: border-color 0.3s;
                    background: white;
                }

                select.form-control {
                    height: 42px;
                }

                .form-control:focus {
                    outline: none;
                    border-color: #C59A5A; /* Gold */
                    box-shadow: 0 0 0 2px rgba(197, 154, 90, 0.3);
                }

                .form-control option {
                    padding: 8px 12px;
                    font-size: 14px;
                    background: white;
                    color: #333;
                }
                
                button[type="submit"] {
                    background: #C59A5A; /* Gold */
                    color: white;
                    border: none;
                    padding: 0.9rem 1.8rem;
                    border-radius: 6px;
                    font-size: 1rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    transition: all 0.3s ease;
                    cursor: pointer;
                    width: 100%;
                    margin-top: 0.5rem;
                }
                
                button[type="submit"]:hover {
                    background: #B08B4A; /* Darker gold on hover */
                    transform: translateY(-2px);
                    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                }
                
                .notification {
                    background: #4E0C0C; /* Maroon */
                    border-left: 4px solid #C59A5A; /* Gold accent */
                }
                
                .notification.error {
                    background: #4E0C0C; /* Maroon */
                    border-left: 4px solid #FF6B6B; /* Lighter red accent */
                }
                
                .notification.info {
                    background: #4E0C0C; /* Maroon */
                    border-left: 4px solid #C59A5A; /* Gold accent */
                }
                
                @media (max-width: 480px) {
                    :host {
                        border-radius: 0;
                    }
                    
                    .form-row {
                        display: flex;
                        gap: 1rem;
                    }

                    .form-row .form-group {
                        flex: 1;
                    }
                }
            </style>
        `;
    }

    render() {
        console.log('🔄 BookingForm: render() called');
        this.shadowRoot.innerHTML = `
            ${this.styles}
            <div class="booking-header">
                <h3>${this.venueName}</h3>
                <div class="price">${this.currency}${parseInt(this.pricePerHour).toLocaleString()}<span class="per-hour">/hour</span></div>
            </div>
            <form class="booking-form" id="booking-form">
                <!-- Venue Selection -->
                <div class="form-group">
                    <label for="venue-select">Select Venue</label>
                    <select id="venue-select" name="venue-select" class="form-control" required>
                        <option value="">Choose a venue...</option>
                    </select>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="date">Date</label>
                        <input type="date" id="date" name="date" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="time">Time</label>
                        <select id="time" name="time" class="form-control" required>
                            <option value="">Select a time</option>
                            ${Array.from({ length: 24 }, (_, i) => {
                                const hour = i % 12 || 12;
                                const ampm = i >= 12 ? 'PM' : 'AM';
                                const displayTime = `${hour}:00 ${ampm}`;
                                const value24 = `${i.toString().padStart(2, '0')}:00`;
                                return `<option value="${value24}">${displayTime}</option>`;
                            }).join('')}
                        </select>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="duration">Duration (hours)</label>
                        <select id="duration" name="duration" required>
                            <option value="1">1 hour (1hr)</option>
                            <option value="4">4 hours (4hr)</option>
                            <option value="12">12 hours (12hr)</option>
                            <option value="24">24 hours (24hr)</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="guests">Number of Guests</label>
                        <input type="number" id="guests" name="guests" min="1" required>
                    </div>
                </div>

                <div class="form-group">
                    <label for="name">Full Name</label>
                    <input type="text" id="name" name="name" required>
                </div>

                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" required>
                </div>

                <div class="form-group">
                    <label for="phone">Phone Number</label>
                    <input type="tel" id="phone" name="phone" required>
                </div>

                <div class="form-group">
                    <label for="special-requests">Special Requests (Optional)</label>
                    <textarea id="special-requests" name="special-requests" rows="3"></textarea>
                </div>

                <div class="form-group">
                    <button type="submit">
                        ${this.venueId && this.pricePerHour > 0 ?
                            `Book ${this.venueName} for ${this.currency}${parseInt(this.pricePerHour).toLocaleString()}/hour` :
                            'Select Venue to Book'
                        }
                    </button>
                </div>
            </form>
        `;
    }
}

// Register the custom element
customElements.define('booking-form', BookingForm);
