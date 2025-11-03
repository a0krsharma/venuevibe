-- Check the exact column names for venues table in Supabase
-- Run this in your Supabase SQL Editor

-- Check table structure
SELECT '=== Venues table structure ===' as info;
SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'venues'
ORDER BY ordinal_position;

-- Check current venues data (select all columns)
SELECT '=== Current venues data (all columns) ===' as info;
SELECT * FROM venues ORDER BY name LIMIT 5;

-- Check if any column contains 'image' or 'photo'
SELECT '=== Columns with image or photo ===' as info;
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'venues' AND (column_name ILIKE '%image%' OR column_name ILIKE '%photo%');

-- Success message
SELECT '✅ Check the results above to find the correct column name for images!' as status;
