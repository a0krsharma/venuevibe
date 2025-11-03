// Check Venue Table Columns
// Run this script in your browser's console when on the list-your-venue.html page

// Initialize Supabase client
const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client with your project's URL and the public anon key
const supabase = createClient(
  'https://lxmmbhluigdkxwzwcjpc.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4bW1iaGx1aWdka3h3endjanBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzNjg2NDIsImV4cCI6MjA3Njk0NDY0Mn0.B6DP95sf2jI6Y-ubkd1j6Uk8VCPCooPfcdkiBHIyI7s'
);

async function checkVenueColumns() {
  try {
    const { data, error } = await supabase
      .from('venues')
      .select('*')
      .limit(1);
    
    if (error) throw error;
    
    if (data && data.length > 0) {
      console.log('Venue columns:', Object.keys(data[0]));
      console.log('Sample venue data:', data[0]);
    } else {
      console.log('No venues found, checking table structure...');
      // Try to get table schema
      const { data: schema, error: schemaError } = await supabase
        .rpc('get_columns', { table_name: 'venues' })
        .single();
      
      if (schemaError) throw schemaError;
      console.log('Table schema:', schema);
    }
  } catch (error) {
    console.error('Error checking venue columns:', error);
  }
}

// Run the check
// Run the function
checkVenueColumns().catch(console.error);
