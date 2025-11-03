// Google Authentication Configuration
import { GOOGLE_CLIENT_ID, GOOGLE_REDIRECT_URI } from '../config/googleAuth.js';
import { supabase } from '../utils/supabaseClient.js';

// Initialize Google Auth
let googleAuth = null;

export function initGoogleAuth() {
    return new Promise((resolve, reject) => {
        // Load Google API script if not already loaded
        if (typeof gapi === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://apis.google.com/js/api.js';
            script.onload = () => {
                gapi.load('auth2', () => {
                    gapi.auth2.init({
                        client_id: GOOGLE_CLIENT_ID,
                        redirect_uri: GOOGLE_REDIRECT_URI
                    }).then(auth => {
                        googleAuth = auth;
                        resolve(auth);
                    }).catch(reject);
                });
            };
            document.head.appendChild(script);
        } else if (gapi && gapi.auth2) {
            gapi.auth2.getAuthInstance().then(resolve).catch(reject);
        }
    });
}

// Google Sign-In function
export async function googleSignIn() {
    try {
        if (!googleAuth) {
            await initGoogleAuth();
        }

        const user = await googleAuth.signIn({
            prompt: 'select_account'
        });

        const profile = user.getBasicProfile();
        const authResponse = user.getAuthResponse();

        const userData = {
            id: profile.getId(),
            name: profile.getName(),
            email: profile.getEmail(),
            imageUrl: profile.getImageUrl(),
            googleToken: authResponse.id_token
        };

        // Store user session
        await storeUserSession(userData);

        // Update UI
        updateAuthUI(userData);

        // Show success message
        showNotification('Successfully signed in with Google!', 'success');

        return userData;

    } catch (error) {
        console.error('Google Sign-In failed:', error);
        showNotification('Sign-in failed. Please try again.', 'error');
        throw error;
    }
}

// Google Sign-Up function (same as sign-in for Google)
export async function googleSignUp() {
    return googleSignIn(); // Google handles both sign-in and sign-up
}

// Store user session in localStorage and Supabase
export async function storeUserSession(userData) {
    try {
        // Store in localStorage for immediate access
        localStorage.setItem('venuevibe_user', JSON.stringify(userData));
        localStorage.setItem('venuevibe_auth_method', 'google');

        // Store in Supabase users table
        const { data, error } = await supabase
            .from('users')
            .upsert({
                google_id: userData.id,
                email: userData.email,
                full_name: userData.name,
                avatar_url: userData.imageUrl,
                last_sign_in: new Date().toISOString(),
                auth_provider: 'google'
            }, {
                onConflict: 'google_id'
            });

        if (error) throw error;

        // Update global user state
        window.currentUser = userData;

        return data;

    } catch (error) {
        console.error('Error storing user session:', error);
        throw error;
    }
}

// Sign out function
export async function signOut() {
    try {
        // Sign out from Google
        if (googleAuth) {
            await googleAuth.signOut();
        }

        // Clear local storage
        localStorage.removeItem('venuevibe_user');
        localStorage.removeItem('venuevibe_auth_method');

        // Clear global user state
        window.currentUser = null;

        // Update UI
        updateAuthUI(null);

        // Show success message
        showNotification('Successfully signed out!', 'success');

        // Redirect to home page
        window.location.href = '/';

    } catch (error) {
        console.error('Sign-out failed:', error);
        showNotification('Sign-out failed. Please try again.', 'error');
    }
}

// Check if user is signed in
export function isSignedIn() {
    const userData = localStorage.getItem('venuevibe_user');
    return userData && JSON.parse(userData);
}

// Update authentication UI
export function updateAuthUI(userData) {
    const signInBtn = document.querySelector('.auth-btn');
    const userMenu = document.querySelector('.user-menu');
    const signInModal = document.querySelector('auth-modal');

    if (userData) {
        // User is signed in
        if (signInBtn) {
            signInBtn.innerHTML = `
                <div class="flex items-center space-x-2">
                    <img src="${userData.imageUrl}" alt="${userData.name}" class="w-8 h-8 rounded-full">
                    <span class="hidden md:inline">${userData.name}</span>
                </div>
            `;
            signInBtn.onclick = signOut;
            signInBtn.className = 'auth-btn flex items-center space-x-4 bg-primary text-white text-lg font-medium py-2 px-6 rounded-xl hover:bg-primary/90 transition duration-150';
        }

        // Show user menu if exists
        if (userMenu) {
            userMenu.classList.remove('hidden');
        }

    } else {
        // User is not signed in
        if (signInBtn) {
            signInBtn.innerHTML = 'Sign In';
            signInBtn.onclick = openAuthModal;
            signInBtn.className = 'auth-btn bg-primary text-white text-lg font-medium py-2 px-6 rounded-xl gold-button hover:bg-primary/90 transition duration-150';
        }

        // Hide user menu if exists
        if (userMenu) {
            userMenu.classList.add('hidden');
        }
    }
}

// Show notification
export function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type} fixed top-4 right-4 px-4 py-3 rounded-lg shadow-lg z-50 transition-all duration-300`;
    notification.innerHTML = `
        <div class="flex items-center space-x-2">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-2 text-lg font-bold">&times;</button>
        </div>
    `;

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Open authentication modal
export function openAuthModal() {
    let modal = document.querySelector('auth-modal');
    if (!modal) {
        modal = document.createElement('auth-modal');
        document.body.appendChild(modal);
    }
    modal.open();
}
