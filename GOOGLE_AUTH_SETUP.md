# Firebase Authentication Setup Guide

## Overview
This guide explains how to set up Firebase Authentication with Google Sign-In for VenueVibe.

## Prerequisites
1. Firebase account
2. A Firebase project
3. Basic understanding of Firebase Authentication

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Register your web app in the Firebase project

## Step 2: Enable Google Authentication

1. In the Firebase Console, go to "Authentication" > "Sign-in method"
2. Click on "Google" from the list of providers
3. Toggle the "Enable" switch to on
4. Enter a project support email
5. Click "Save"

## Step 3: Configure Firebase

1. In your Firebase project settings, go to "Project settings" > "General"
2. Under "Your apps", find your web app and click the config object (</>)
3. Copy the configuration object
4. Update the Firebase configuration in `js/firebase/config.js` with your credentials:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

## Step 4: Set Up Supabase (Optional)

If you want to store user data in Supabase:

1. Create a `users` table in Supabase with these columns:
   ```sql
   CREATE TABLE users (
     id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
     google_id text UNIQUE,
     email text UNIQUE,
     full_name text,
     avatar_url text,
     phone text,
     preferences jsonb DEFAULT '{}',
     created_at timestamp with time zone DEFAULT now(),
     updated_at timestamp with time zone DEFAULT now(),
     last_sign_in timestamp with time zone,
     auth_provider text DEFAULT 'google',
     status text DEFAULT 'active'
   );
   ```

2. Update the Supabase URL and API key in `js/utils/supabaseClient.js`

## Step 5: Test the Integration

1. Load the application
2. Click the "Sign In" button
3. You should see a Google OAuth popup
4. After successful authentication, user data should be stored and UI updated

## Features Implemented

### ✅ Google Sign-In/Sign-Up
- One-click authentication with Google
- Automatic user profile creation
- Session management with localStorage
- Supabase integration for user data persistence

### ✅ Authentication UI
- Beautiful modal with Google branding
- Responsive design
- Loading states and error handling
- User profile display after sign-in

### ✅ Session Management
- Persistent login sessions
- Automatic UI updates based on auth state
- Secure token handling
- Sign-out functionality

### ✅ User Services
- User creation and updates
- Booking management
- Venue search and filtering
- Preferences management

## Security Considerations

1. **Never commit API keys to version control**
2. **Use environment variables for sensitive data**
3. **Implement proper CORS policies**
4. **Validate user input on both client and server**
5. **Use HTTPS in production**

## Troubleshooting

### Common Issues:

1. **"Invalid client" error**: Check that the Client ID is correct and the domain is authorized
2. **CORS errors**: Ensure the domain is added to authorized JavaScript origins
3. **Popup blocked**: Make sure popups are allowed for your site
4. **Supabase errors**: Verify API keys and table permissions

### Debug Mode:

Open browser console and check for:
- Google Auth initialization messages
- User session data
- API responses
- Error messages

## Production Deployment

1. Update all URLs to use your production domain
2. Set up proper SSL certificates
3. Configure production Google OAuth credentials
4. Update Supabase settings for production
5. Test thoroughly in production environment

## Support

For issues or questions:
1. Check browser console for error messages
2. Verify Google Cloud Console configuration
3. Test with different browsers
4. Contact development team if issues persist
