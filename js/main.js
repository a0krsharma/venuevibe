// Import API service
import { apiService } from './utils/api.js';

// Import Supabase client
import { supabase } from './utils/supabaseClient.js';

// Import Google Auth
import './auth/googleAuth.js';

// Import authentication services
import { UserService, BookingService, VenueService } from './utils/authServices.js';

// Import authentication functions
import {
    isSignedIn,
    updateAuthUI,
    openAuthModal,
    googleSignIn,
    googleSignUp,
    signOut,
    showNotification
} from './auth/googleAuth.js';

// Register custom elements
const loadCustomElements = async () => {
    // Load components
    await Promise.all([
        import('./components/BookingForm.js'),
        import('./components/BookingModal.js'),
        import('./components/BookNowButton.js'),
        import('./components/AuthModal.js')
    ]);

    console.log('All components loaded successfully');
};

// Initialize the application
const initApp = () => {
    // Check if we're on the venue details page
    if (document.querySelector('.venue-details')) {
        initVenueDetailsPage();
    }

    // Check if we're on the venue listing page
    if (document.querySelector('.venue-list')) {
        initVenueListPage();
    }

    // Check if we're on the demo page
    if (document.querySelector('#booking-form') || window.location.pathname.includes('demo.html') || window.location.href.includes('demo.html')) {
        initDemoPage();
    }

    // Initialize authentication
    initAuthentication();
};

// Initialize venue details page
const initVenueDetailsPage = () => {
    // You can add any venue details page specific initialization here
    console.log('Initializing venue details page');
};

// Initialize venue list page
const initVenueListPage = () => {
    // You can add any venue list page specific initialization here
    console.log('Initializing venue list page');
};

// Initialize demo page
const initDemoPage = async () => {
    console.log('🚀 Initializing demo page...');
    console.log('🚀 Current URL:', window.location.href);
    console.log('🚀 Global venue data available:', window.venueData);

    // Use venue data from head script or fallback
    const fallbackVenue = window.venueData || {
        id: '5d39c19e-9924-4191-8316-96efa3880316',
        name: 'hgfhjj',
        base_price: 5000
    };

    // Immediately show dropdown with fallback venue
    const venueSelector = document.getElementById('venue-selector');
    console.log('🚀 Venue selector found:', venueSelector);

    if (venueSelector) {
        console.log('🚀 Populating venue selector...');
        venueSelector.innerHTML = `<option value="${fallbackVenue.id}">${fallbackVenue.name} - ₹${fallbackVenue.base_price}/hour</option>`;

        // Handle venue selection
        venueSelector.addEventListener('change', (e) => {
            const selectedVenueId = e.target.value;
            if (selectedVenueId) {
                const selectedVenue = fallbackVenue; // Use fallback for now
                updateBookingForm(selectedVenue);
                console.log('🎯 Venue selected:', selectedVenue);
            } else {
                updateBookingForm(null);
            }
        });

        // Auto-select the venue to show form immediately
        venueSelector.value = fallbackVenue.id;
        venueSelector.dispatchEvent(new Event('change'));

        console.log('✅ Venue selector ready with fallback venue');
    } else {
        console.error('❌ Venue selector not found! Looking for element with id="venue-selector"');
    }

    // Handle venue selection button
    const selectVenueBtn = document.getElementById('select-venue-btn');
    if (selectVenueBtn) {
        console.log('🚀 Found venue selection button');
        selectVenueBtn.addEventListener('click', () => {
            console.log('🎯 Venue button clicked');
            updateBookingForm(fallbackVenue);

            // Update button text to show it's selected
            selectVenueBtn.textContent = '✅ hgfhjj Venue Selected (₹5000/hour)';
            selectVenueBtn.className = 'w-full p-3 bg-green-600 text-white rounded-lg font-medium';

            // Revert after 3 seconds
            setTimeout(() => {
                selectVenueBtn.textContent = '📍 Select hgfhjj Venue (₹5000/hour)';
                selectVenueBtn.className = 'w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium';
            }, 3000);
        });
    } else {
        console.error('❌ Venue selection button not found!');
    }

    // Setup modal button
    const openModalBtn = document.getElementById('openModalBtn');
    if (openModalBtn) {
        openModalBtn.addEventListener('click', () => {
            const modal = document.createElement('booking-modal');
            modal.setAttribute('venue-id', fallbackVenue.id);
            modal.setAttribute('venue-name', fallbackVenue.name);
            modal.setAttribute('price-per-hour', fallbackVenue.base_price);
            modal.setAttribute('currency', '₹');
            document.body.appendChild(modal);
            modal.open();
        });
    }

    console.log('✅ Demo page ready with venue selection');
};

// Initialize authentication
const initAuthentication = () => {
    console.log('🔐 Initializing authentication...');

    // Check if user is already signed in
    const existingUser = isSignedIn();
    if (existingUser) {
        updateAuthUI(existingUser);
        window.currentUser = existingUser;
        console.log('✅ User already signed in:', existingUser.name);
    } else {
        console.log('ℹ️ No existing user session found');
    }

    // Update all sign-in buttons to use Google auth
    document.querySelectorAll('.auth-btn, button[class*="sign"], button[class*="login"]').forEach(btn => {
        if (btn.textContent.toLowerCase().includes('sign') || btn.textContent.toLowerCase().includes('login')) {
            btn.onclick = openAuthModal;
            btn.className = 'auth-btn bg-primary text-white text-lg font-medium py-2 px-6 rounded-xl gold-button hover:bg-primary/90 transition duration-150';
        }
    });

    console.log('✅ Authentication initialized');
};

// Helper function to update booking form with venue data
const updateBookingForm = (venue) => {
    const bookingForm = document.querySelector('booking-form');
    if (bookingForm && venue) {
        bookingForm.setAttribute('venue-id', venue.id);
        bookingForm.setAttribute('venue-name', venue.name);
        bookingForm.setAttribute('price-per-hour', venue.base_price || '5000');
        bookingForm.setAttribute('currency', '₹');

        console.log('✅ Booking form updated with venue:', venue.name);
    } else if (bookingForm) {
        // Reset form
        bookingForm.setAttribute('venue-id', '');
        bookingForm.setAttribute('venue-name', 'Select a venue above');
        bookingForm.setAttribute('price-per-hour', '0');
        bookingForm.setAttribute('currency', '₹');

        console.log('📝 Booking form reset - no venue selected');
    }
};

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    loadCustomElements().then(initApp).catch(console.error);
});

// Make API service available globally for debugging
window.apiService = apiService;
window.UserService = UserService;
window.BookingService = BookingService;
window.VenueService = VenueService;

// Make authentication functions globally available for components
window.googleSignIn = googleSignIn;
window.googleSignUp = googleSignUp;
window.signOut = signOut;
window.showNotification = showNotification;
