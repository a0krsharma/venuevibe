// User Management Functions
export class UserService {
    static async createUser(userData) {
        try {
            const { data, error } = await supabase
                .from('users')
                .insert({
                    google_id: userData.id,
                    email: userData.email,
                    full_name: userData.name,
                    avatar_url: userData.imageUrl,
                    phone: userData.phone || null,
                    preferences: userData.preferences || {},
                    created_at: new Date().toISOString(),
                    last_sign_in: new Date().toISOString(),
                    auth_provider: 'google',
                    status: 'active'
                });

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    static async updateUser(userId, updates) {
        try {
            const { data, error } = await supabase
                .from('users')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('google_id', userId);

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }

    static async getUser(userId) {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('google_id', userId)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error fetching user:', error);
            throw error;
        }
    }

    static async getUserBookings(userId) {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .select(`
                    *,
                    venue:venues(*)
                `)
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error fetching user bookings:', error);
            throw error;
        }
    }

    static async updateUserPreferences(userId, preferences) {
        try {
            const { data, error } = await supabase
                .from('users')
                .update({
                    preferences: preferences,
                    updated_at: new Date().toISOString()
                })
                .eq('google_id', userId);

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating user preferences:', error);
            throw error;
        }
    }
}

// Booking Management Functions
export class BookingService {
    static async createBooking(bookingData) {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .insert({
                    ...bookingData,
                    status: 'pending',
                    created_at: new Date().toISOString()
                });

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating booking:', error);
            throw error;
        }
    }

    static async updateBooking(bookingId, updates) {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('id', bookingId);

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating booking:', error);
            throw error;
        }
    }

    static async getBooking(bookingId) {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .select(`
                    *,
                    venue:venues(*),
                    user:users(*)
                `)
                .eq('id', bookingId)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error fetching booking:', error);
            throw error;
        }
    }

    static async cancelBooking(bookingId) {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .update({
                    status: 'cancelled',
                    cancelled_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                })
                .eq('id', bookingId);

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error cancelling booking:', error);
            throw error;
        }
    }
}

// Venue Management Functions
export class VenueService {
    static async getVenues(filters = {}) {
        try {
            let query = supabase.from('venues').select(`
                *,
                venue_images(*)
            `);

            // Apply filters
            if (filters.city) {
                query = query.ilike('city', `%${filters.city}%`);
            }

            if (filters.venue_type) {
                query = query.ilike('venue_type', `%${filters.venue_type}%`);
            }

            if (filters.min_price) {
                query = query.gte('base_price', filters.min_price);
            }

            if (filters.max_price) {
                query = query.lte('base_price', filters.max_price);
            }

            if (filters.capacity) {
                query = query.gte('capacity', filters.capacity);
            }

            if (filters.amenities && filters.amenities.length > 0) {
                query = query.contains('amenities', filters.amenities);
            }

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error fetching venues:', error);
            throw error;
        }
    }

    static async getVenue(venueId) {
        try {
            const { data, error } = await supabase
                .from('venues')
                .select(`
                    *,
                    venue_images(*),
                    reviews(*)
                `)
                .eq('id', venueId)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error fetching venue:', error);
            throw error;
        }
    }

    static async searchVenues(searchTerm) {
        try {
            const { data, error } = await supabase
                .from('venues')
                .select(`
                    *,
                    venue_images(*)
                `)
                .or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error searching venues:', error);
            throw error;
        }
    }
}
