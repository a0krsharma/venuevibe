class ApiService {
    constructor() {
        this.baseUrl = 'http://localhost:3000/api'; // Update this with your actual API URL
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        
        const defaultHeaders = {
            'Content-Type': 'application/json',
        };

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...(options.headers || {}),
            },
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Booking related methods
    async createBooking(bookingData) {
        return this.request('/bookings', {
            method: 'POST',
            body: bookingData
        });
    }

    async getVenueAvailability(venueId, date) {
        return this.request(`/venues/${venueId}/availability?date=${date}`);
    }

    async getVenueDetails(venueId) {
        return this.request(`/venues/${venueId}`);
    }

    // Add more API methods as needed
}

// Create a singleton instance
export const apiService = new ApiService();
