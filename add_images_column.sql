-- Add 'images' column to venues table and update with sample data
-- Run this in your Supabase SQL Editor

-- Check current columns
SELECT '=== Current columns ===' as info;
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'venues' ORDER BY ordinal_position;

-- Add 'images' column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'venues' AND column_name = 'images') THEN
        ALTER TABLE venues ADD COLUMN images TEXT[];
        RAISE NOTICE 'Added images column';
    ELSE
        RAISE NOTICE 'Images column already exists';
    END IF;
END $$;

-- Update existing venues with sample images
UPDATE venues
SET images = ARRAY[
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
]
WHERE name = 'Grand Ballroom' AND (images IS NULL OR array_length(images, 1) = 0);

UPDATE venues
SET images = ARRAY[
    'https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
]
WHERE name = 'Conference Room A' AND (images IS NULL OR array_length(images, 1) = 0);

UPDATE venues
SET images = ARRAY[
    'https://images.unsplash.com/photo-1519167758481-83f03c661aa4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1464207687429-7505649dae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
]
WHERE name = 'Garden Terrace' AND (images IS NULL OR array_length(images, 1) = 0);

-- Add King Resort with images
INSERT INTO venues (name, description, location, base_price, capacity, amenities, images, venue_type)
SELECT
    'King Resort',
    'Premium resort in Goa, spacious and great for functions. Starting from ₹0/day, up to 300 guests.',
    'Goa',
    0,
    300,
    ARRAY['parking', 'ac', 'wifi', 'catering_kitchen', 'outdoor_space', 'security'],
    ARRAY[
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    ],
    'premium'
WHERE NOT EXISTS (SELECT 1 FROM venues WHERE name = 'King Resort');

-- Final check
SELECT '=== Updated venues with images ===' as info;
SELECT name, array_length(images, 1) as image_count, images[1] as first_image
FROM venues
WHERE images IS NOT NULL AND array_length(images, 1) > 0
ORDER BY name;

-- Success message
SELECT '✅ Venues updated with images! Refresh browse-venues.html to see them.' as status;
