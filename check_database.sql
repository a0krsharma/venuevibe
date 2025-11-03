-- CHECK YOUR SUPABASE DATABASE
-- Run this in your Supabase SQL Editor to see what's in your database

-- 1. Check if venues table exists and how many venues are there
SELECT '=== Checking venues table ===' as info;
SELECT COUNT(*) as total_venues FROM venues;

-- 2. Show all current venues (using your actual columns)
SELECT '=== Current venues in database ===' as info;
SELECT id, name, base_price, address, city, description FROM venues ORDER BY name;

-- 3. Show the table structure
SELECT '=== Database table structure ===' as info;
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_name = 'venues'
ORDER BY ordinal_position;

-- 4. Check if table exists
SELECT '=== Checking if venues table exists ===' as info;
SELECT EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_name = 'venues'
) as venues_table_exists;

-- 5. Expected table structure based on your database
SELECT '=== Expected table structure ===' as info;
SELECT
    'venues' as table_name,
    'id' as column_name,
    'uuid' as data_type,
    'PRIMARY KEY' as constraint_type
UNION ALL
SELECT 'venues', 'name', 'text', 'Venue name'
UNION ALL
SELECT 'venues', 'base_price', 'numeric', 'Price per hour'
UNION ALL
SELECT 'venues', 'address', 'text', 'Address'
UNION ALL
SELECT 'venues', 'city', 'text', 'City'
UNION ALL
SELECT 'venues', 'description', 'text', 'Description';

-- 6. Add some sample venues if table is empty
SELECT '=== Adding sample venues if table is empty ===' as info;
INSERT INTO venues (name, base_price, address, city, description)
SELECT 'Grand Ballroom', 15000, '123 Main Street', 'Mumbai', 'Elegant ballroom perfect for weddings and corporate events'
WHERE NOT EXISTS (SELECT 1 FROM venues WHERE name = 'Grand Ballroom');

INSERT INTO venues (name, base_price, address, city, description)
SELECT 'Conference Room A', 5000, '456 Business District', 'Mumbai', 'Modern conference room with AV equipment'
WHERE NOT EXISTS (SELECT 1 FROM venues WHERE name = 'Conference Room A');

INSERT INTO venues (name, base_price, address, city, description)
SELECT 'Garden Terrace', 8000, '789 Garden Plaza', 'Mumbai', 'Beautiful outdoor space with garden views'
WHERE NOT EXISTS (SELECT 1 FROM venues WHERE name = 'Garden Terrace');

-- 7. Final check
SELECT '=== Final venues list ===' as info;
SELECT id, name, base_price, address, city, description FROM venues ORDER BY name;

-- Success message
SELECT '=== Database check complete ===' as info;
SELECT 'Check the results above to see what is in your database.' as status;
