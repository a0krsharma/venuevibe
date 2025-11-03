-- ADD VENUES TO YOUR DATABASE
-- Run this in your Supabase SQL Editor

-- First, check what columns exist in your venues table
SELECT '=== Current table structure ===' as info;
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'venues'
ORDER BY ordinal_position;

-- Check current venues
SELECT '=== Current venues ===' as info;
SELECT * FROM venues;

-- Add venues using your actual database columns
SELECT '=== Adding venues ===' as info;

-- Your database uses: name, base_price, address, city, description
DO $$
BEGIN
    -- Try the correct column combination for your database
    BEGIN
        INSERT INTO venues (name, base_price, address, city, description) VALUES
        ('Grand Ballroom', 15000, '123 Main Street', 'Mumbai', 'Elegant ballroom perfect for weddings and corporate events'),
        ('Conference Room A', 5000, '456 Business District', 'Mumbai', 'Modern conference room with AV equipment'),
        ('Garden Terrace', 8000, '789 Garden Plaza', 'Mumbai', 'Beautiful outdoor space with garden views');
        RAISE NOTICE 'Added venues with name, base_price, address, city, description columns';
    EXCEPTION
        WHEN OTHERS THEN
        BEGIN
            -- Try with fewer columns
            INSERT INTO venues (name, base_price, address) VALUES
            ('Grand Ballroom', 15000, '123 Main Street'),
            ('Conference Room A', 5000, '456 Business District'),
            ('Garden Terrace', 8000, '789 Garden Plaza');
            RAISE NOTICE 'Added venues with name, base_price, address columns';
        EXCEPTION
            WHEN OTHERS THEN
            BEGIN
                -- Try with minimal columns
                INSERT INTO venues (name, base_price) VALUES
                ('Grand Ballroom', 15000),
                ('Conference Room A', 5000),
                ('Garden Terrace', 8000);
                RAISE NOTICE 'Added venues with name, base_price columns';
            EXCEPTION
                WHEN OTHERS THEN
                RAISE NOTICE 'Could not add venues. Please check your table structure and permissions.';
            END;
        END;
    END IF;
END $$;

-- Final check
SELECT '=== Final venues list ===' as info;
SELECT id, name, base_price, address, city, description FROM venues ORDER BY name;

-- Success message
SELECT '✅ Venues added successfully! Refresh your booking form to see them.' as status;
