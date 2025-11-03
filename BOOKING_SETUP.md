# Booking System Setup - Complete

## ✅ What Was Fixed

### 1. **Supabase Client Configuration**
- Created `js/utils/supabaseClient.js` with your Supabase credentials
- URL: `https://lxmmbhluigdkxwzwcjpc.supabase.co`
- Connected to your database

### 2. **BookingForm Component Updates**
- Added Supabase integration to save bookings to the database
- Fixed venue ID issue (was empty, now properly retrieved from component attribute)
- Updated field mapping to match your database schema:
  - `venue_id` → UUID from venues table
  - `booking_date` → Date field
  - `start_time` → Time field
  - `end_time` → Calculated from start_time + duration
  - `duration_hours` → Duration in hours
  - `customer_name`, `customer_email`, `customer_phone` → Customer info
  - `special_requests` → Optional notes
  - `status` → Default 'pending'
  - `total_amount` → Calculated from price × duration
  - `booking_reference` → Auto-generated unique reference

### 3. **Database Schema**
Created tables with proper relationships:
- ✅ `venues` (already exists)
- ✅ `users` 
- ✅ `bookings` (with foreign keys to venues and users)
- ✅ `payments` (with foreign key to bookings)

### 4. **Row Level Security (RLS) Policies**
Set up security policies for:
- ✅ Users can view/update their own profile
- ✅ Users can create bookings
- ✅ Users can view their own bookings
- ✅ Users can update their pending bookings
- ✅ Venue owners can view bookings for their venues
- ✅ Users can view their own payments

### 5. **Demo Page Updates**
- Updated `js/demo.html` to fetch real venue data from Supabase
- All booking forms now use actual venue IDs from your database

## 🚀 How to Use

### In Your HTML Files:

```html
<!-- Make sure to include the component script -->
<script type="module" src="/js/main.js"></script>

<!-- Use the booking form with a real venue ID -->
<booking-form 
    venue-id="YOUR_VENUE_UUID" 
    venue-name="Venue Name" 
    price-per-hour="5000"
    currency="₹">
</booking-form>
```

### Getting Venue IDs:

You can get venue IDs from your Supabase dashboard or by running this query:

```sql
SELECT id, name FROM venues LIMIT 10;
```

### Testing the Booking Form:

1. Open `js/demo.html` in your browser
2. The form will automatically load a real venue from your database
3. Fill out the form with:
   - Date (must be tomorrow or later)
   - Time (12-hour format with AM/PM)
   - Duration (1, 4, 12, or 24 hours)
   - Number of guests
   - Your name, email, and phone
   - Optional special requests
4. Click "Book Now"
5. Check your Supabase dashboard → `bookings` table to see the new booking

## 🔍 Troubleshooting

### Issue: "Missing venue information" error
**Solution:** Make sure the `venue-id` attribute is set on the `<booking-form>` element and contains a valid UUID from your venues table.

### Issue: "Please log in to make a booking" error
**Solution:** The form checks if a user is logged in. If no user is logged in, it will still create the booking but without a `user_id`. To enable user authentication:
1. Set up Supabase Auth in your app
2. Users will be automatically linked to their bookings

### Issue: Booking not appearing in database
**Solution:** 
1. Check browser console for errors
2. Verify RLS policies are set up correctly
3. Make sure the venue ID is valid
4. Check Network tab in DevTools for the Supabase API call

### Issue: "venue_id does not exist" error
**Solution:** The venue ID must be a valid UUID that exists in your `venues` table. Check your venues table to get a valid ID.

## 📊 Database Structure

```
venues (already exists)
  ├── id (UUID, primary key)
  ├── name
  ├── base_price
  └── ... other fields

users
  ├── id (UUID, primary key)
  ├── name
  ├── email
  └── ... other fields

bookings
  ├── id (UUID, primary key)
  ├── venue_id (UUID, foreign key → venues.id)
  ├── user_id (UUID, foreign key → users.id, nullable)
  ├── booking_reference (unique)
  ├── customer_name
  ├── customer_email
  ├── customer_phone
  ├── booking_date
  ├── start_time
  ├── end_time
  ├── duration_hours
  ├── number_of_guests
  ├── special_requests
  ├── status (pending/confirmed/cancelled/completed)
  ├── total_amount
  └── currency

payments
  ├── id (UUID, primary key)
  ├── booking_id (UUID, foreign key → bookings.id)
  ├── amount
  ├── status (pending/completed/failed/refunded)
  └── ... other fields
```

## 🎯 Next Steps

1. **Test the booking form** on `js/demo.html`
2. **Integrate into your venue pages** by adding the booking form with proper venue IDs
3. **Set up email notifications** (optional) to notify customers when bookings are created
4. **Add payment integration** (optional) to process payments
5. **Create an admin dashboard** to manage bookings

## 📝 Important Notes

- The booking form validates all inputs before submission
- Email and phone number formats are validated
- Dates must be in the future (tomorrow or later)
- Time slots for today are automatically disabled if they're in the past
- All bookings are created with status "pending"
- A unique booking reference is auto-generated (format: BK + timestamp)

## ✨ Features

- ✅ Real-time validation
- ✅ User-friendly error messages
- ✅ Success notifications
- ✅ Automatic end time calculation
- ✅ Responsive design
- ✅ Shadow DOM encapsulation
- ✅ Database integration
- ✅ Row Level Security
- ✅ User authentication support (optional)
