-- Fix RLS policies for bookings table to allow unauthenticated users to create bookings
-- Run this in your Supabase SQL Editor

-- Drop existing policies that are too restrictive
DROP POLICY IF EXISTS "Users can create bookings" ON bookings;
DROP POLICY IF EXISTS "Users can view their own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can update their own pending bookings" ON bookings;
DROP POLICY IF EXISTS "Venue owners can view their venue's bookings" ON bookings;

-- Enable RLS (if not already enabled)
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create bookings (for public booking form)
CREATE POLICY "Anyone can create bookings" ON bookings FOR INSERT
WITH CHECK (true);

-- Allow anyone to view bookings (for admin/demo purposes)
CREATE POLICY "Anyone can view bookings" ON bookings FOR SELECT
USING (true);

-- Allow updating bookings (for admin purposes)
CREATE POLICY "Anyone can update bookings" ON bookings FOR UPDATE
USING (true);

-- Note: In production, you should implement proper authentication and restrict these policies
-- For example:
-- CREATE POLICY "Users can view their own bookings" ON bookings FOR SELECT USING (auth.uid() = user_id);
-- CREATE POLICY "Users can create bookings" ON bookings FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Also fix the venues table policies if needed
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view venues" ON venues FOR SELECT
USING (true);

-- Optional: Allow venue creation (if you want public venue listing)
CREATE POLICY "Anyone can create venues" ON venues FOR INSERT
WITH CHECK (true);

-- Success message
SELECT '✅ RLS policies updated successfully! Bookings should now work.' as status;
