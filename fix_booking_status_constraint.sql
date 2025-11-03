-- Fix the bookings_status_check constraint to allow 'pending' status
-- Run this in your Supabase SQL Editor

-- First, check the current constraint
SELECT '=== Current bookings table constraints ===' as info;
SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc ON tc.constraint_name = cc.constraint_name
WHERE tc.table_name = 'bookings'
ORDER BY tc.constraint_name;

-- Check current bookings to see what status values exist
SELECT '=== Current booking status values ===' as info;
SELECT DISTINCT status, COUNT(*) as count
FROM bookings
GROUP BY status
ORDER BY status;

-- Drop the existing constraint if it exists
SELECT '=== Dropping existing constraint ===' as info;
DROP CONSTRAINT IF EXISTS bookings_status_check ON bookings;

-- Create new constraint that allows the correct status values
SELECT '=== Creating new constraint ===' as info;
ALTER TABLE bookings
ADD CONSTRAINT bookings_status_check
CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed'));

-- Verify the constraint was created
SELECT '=== New constraint verification ===' as info;
SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc ON tc.constraint_name = cc.constraint_name
WHERE tc.table_name = 'bookings' AND tc.constraint_name = 'bookings_status_check';

-- Success message
SELECT '✅ Status constraint fixed! Now allows: pending, confirmed, cancelled, completed' as status;
