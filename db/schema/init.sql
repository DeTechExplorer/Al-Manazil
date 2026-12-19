-- users table (shared)
CREATE TABLE users (
                       user_id SERIAL PRIMARY KEY,
                       email VARCHAR(255) UNIQUE NOT NULL,
                       password_hash VARCHAR(255) NOT NULL,
                       role VARCHAR(10) CHECK (role IN ('tenant', 'landlord')) NOT NULL,
                       is_active BOOLEAN DEFAULT true,
                       email_verified BOOLEAN DEFAULT false,
                       password_changed_at TIMESTAMPTZ,
                       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

--otp verification
CREATE TABLE otp_verifications (
                                   otp_id SERIAL PRIMARY KEY,
                                   email VARCHAR(255) NOT NULL,
                                   otp_code VARCHAR(64) NOT NULL,
                                   purpose VARCHAR(20) DEFAULT 'registration' CHECK (purpose IN ('registration', 'password_reset', 'email_change')),
                                   is_used BOOLEAN DEFAULT false,
                                   attempts INTEGER NOT NULL DEFAULT 0,
                                   expires_at TIMESTAMP NOT NULL,
                                   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));
CREATE INDEX idx_otp_email ON otp_verifications(email);
CREATE INDEX idx_otp_expires ON otp_verifications(expires_at);

-- TENANT TABLES

-- Tenant profiles
CREATE TABLE tenant_profiles (
                                 profile_id SERIAL PRIMARY KEY,
                                 user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                 full_name VARCHAR(255) NOT NULL,
                                 nationality VARCHAR(100),
                                 date_of_birth DATE,
                                 phone VARCHAR(20),
                                 emirates_id VARCHAR(50) UNIQUE,
                                 marital_status VARCHAR(20) CHECK (marital_status IN ('Single', 'Married', 'Divorced')),
                                 number_of_occupants INTEGER DEFAULT 1,
                                 employment_status VARCHAR(50),
                                 company_name VARCHAR(255),
                                 job_title VARCHAR(255),
                                 monthly_salary DECIMAL(10,2),
                                 employment_start_date DATE,
                                 emergency_contact VARCHAR(255),
                                 emergency_phone VARCHAR(20),
                                 profile_complete BOOLEAN DEFAULT false,
                                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tenant documents
CREATE TABLE tenant_documents (
                                  document_id SERIAL PRIMARY KEY,
                                  user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                  document_type VARCHAR(50) NOT NULL CHECK (document_type IN
                                                                            ('emirates_id', 'passport', 'visa', 'salary_contract', 'bank_statement', 'labor_card')),
                                  file_name VARCHAR(255) NOT NULL,
                                  file_url VARCHAR(500) NOT NULL,
                                  verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN
                                                                                           ('pending', 'verified', 'rejected')),
                                  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Saved properties (favorites)
CREATE TABLE saved_properties (
                                  saved_id SERIAL PRIMARY KEY,
                                  user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                  property_id INTEGER NOT NULL,
                                  personal_notes TEXT,
                                  saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                  UNIQUE(user_id, property_id)
);


-- LANDLORD TABLES

-- Landlord profiles
CREATE TABLE landlord_profiles (
                                   profile_id SERIAL PRIMARY KEY,
                                   user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                   full_name VARCHAR(255) NOT NULL,
                                   company_name VARCHAR(255),
                                   phone VARCHAR(20),
                                   emirates_id VARCHAR(50) UNIQUE,
                                   bank_account_iban VARCHAR(100),
                                   verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN
                                                                                            ('pending', 'verified', 'rejected')),
                                   profile_complete BOOLEAN DEFAULT false,
                                   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Landlord public profiles
CREATE TABLE landlord_public_profiles (
                                          public_profile_id SERIAL PRIMARY KEY,
                                          user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                          display_name VARCHAR(255) NOT NULL,
                                          about_section TEXT,
                                          experience_years INTEGER DEFAULT 0,
                                          public_email VARCHAR(255),
                                          public_phone VARCHAR(20),
                                          profile_photo_url VARCHAR(500),
                                          show_contact_info BOOLEAN DEFAULT true,
                                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Properties
CREATE TABLE properties (
                            property_id SERIAL PRIMARY KEY,
                            landlord_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                            title VARCHAR(255) NOT NULL,
                            description TEXT,
                            location VARCHAR(255) NOT NULL,
                            address VARCHAR(255),
                            emirate VARCHAR(50) NOT NULL CHECK (emirate IN
                                                                ('Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain')),
                            bedrooms INTEGER DEFAULT 0,
                            bathrooms INTEGER DEFAULT 0,
                            area_sqft INTEGER,

-- Multiple rental type
                            rental_types TEXT[] DEFAULT ARRAY['monthly'],
                            daily_rate DECIMAL(10,2),
                            monthly_rate DECIMAL(10,2),
                            yearly_rate DECIMAL(10,2),
                            minimum_stay_days INTEGER DEFAULT 1,
                            maximum_stay_days INTEGER,
                            property_type VARCHAR(50) DEFAULT 'apartment',
                            furnishing_status VARCHAR(20) DEFAULT 'unfurnished',
                            available_from DATE DEFAULT CURRENT_DATE,
                            featured BOOLEAN DEFAULT false,
                            is_verified BOOLEAN DEFAULT false,
                            view_count INTEGER DEFAULT 0,
                            payment_terms INTEGER[],


                            property_status VARCHAR(20) DEFAULT 'available' CHECK (property_status IN
                                                                                   ('available', 'occupied', 'maintenance')),
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Property images
CREATE TABLE property_images (
                                 image_id SERIAL PRIMARY KEY,
                                 property_id INTEGER REFERENCES properties(property_id) ON DELETE CASCADE,
                                 image_url VARCHAR(500) NOT NULL,
                                 is_primary BOOLEAN DEFAULT false,
                                 uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Property amenities
CREATE TABLE property_amenities (
                                    amenity_id SERIAL PRIMARY KEY,
                                    property_id INTEGER REFERENCES properties(property_id) ON DELETE CASCADE,
                                    amenity_name VARCHAR(100) NOT NULL
);






-- Viewing appointmentsa
CREATE TABLE viewings (
                          viewing_id SERIAL PRIMARY KEY,
                          tenant_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                          landlord_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                          property_id INTEGER REFERENCES properties(property_id) ON DELETE CASCADE,
                          scheduled_date TIMESTAMP NOT NULL,
                          status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN
                                                                        ('scheduled', 'confirmed', 'completed', 'cancelled')),
                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                          application_unlocked BOOLEAN DEFAULT false
);

-- Applications (after viewing)
CREATE TABLE applications (
                              application_id SERIAL PRIMARY KEY,
                              tenant_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                              landlord_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                              property_id INTEGER REFERENCES properties(property_id) ON DELETE CASCADE,
                              viewing_id INTEGER REFERENCES viewings(viewing_id),

-- Rental type selection
                              requested_rental_type VARCHAR(10) CHECK (requested_rental_type IN ('daily', 'monthly', 'yearly')),
                              requested_start_date DATE,
                              requested_end_date DATE,
                              requested_rate DECIMAL(10,2),

                              status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN
                                                                            ('submitted', 'under_review', 'approved', 'rejected')),
                              additional_comments TEXT,
                              submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

-- Tenant details sent with the application
                              employment_status VARCHAR(50),
                              employer VARCHAR(255),
                              position VARCHAR(255),
                              monthly_income DECIMAL(10,2),
                              number_of_residents INTEGER DEFAULT 1
);

-- Active leases
CREATE TABLE leases (
                        lease_id SERIAL PRIMARY KEY,
                        tenant_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                        landlord_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                        property_id INTEGER REFERENCES properties(property_id) ON DELETE CASCADE,
                        application_id INTEGER REFERENCES applications(application_id),

-- Rental type and pricing
                        rental_type VARCHAR(10) DEFAULT 'monthly' CHECK (rental_type IN ('daily', 'monthly', 'yearly')),
                        rent_amount DECIMAL(10,2) NOT NULL,
                        rent_period VARCHAR(10) DEFAULT 'month' CHECK (rent_period IN ('day', 'month', 'year')),
                        total_rent_amount DECIMAL(10,2),

-- Lease terms
                        start_date DATE NOT NULL,
                        end_date DATE NOT NULL,
                        security_deposit DECIMAL(10,2),
                        commission DECIMAL(10,2),

-- Property rules
                        utilities_included BOOLEAN DEFAULT false,
                        pets_allowed BOOLEAN DEFAULT true,
                        smoking_allowed BOOLEAN DEFAULT false,
                        early_termination_penalty DECIMAL(10,2),
                        notice_period_days INTEGER NOT NULL DEFAULT 90 CHECK (notice_period_days BETWEEN 30 AND 365),
                        late_payment_penalty_percent DECIMAL(5,2) NOT NULL DEFAULT 0 CHECK (late_payment_penalty_percent BETWEEN 0 AND 100),
                        utilities_paid_by VARCHAR(10) NOT NULL DEFAULT 'tenant' CHECK (utilities_paid_by IN ('tenant', 'landlord')),
                        cooling_paid_by VARCHAR(10) NOT NULL DEFAULT 'tenant' CHECK (cooling_paid_by IN ('tenant', 'landlord')),
                        registration_fee_paid_by VARCHAR(10) NOT NULL DEFAULT 'shared' CHECK (registration_fee_paid_by IN ('tenant', 'landlord', 'shared')),
                        special_terms TEXT,

-- Digital signing
                        lease_document_url VARCHAR(500),
                        tenant_signature VARCHAR(255),
                        tenant_signature_date TIMESTAMP,
                        landlord_signature VARCHAR(255),
                        landlord_signature_date TIMESTAMP,

                        lease_status VARCHAR(20) DEFAULT 'pending' CHECK (lease_status IN
                                                                          ('pending', 'active', 'expired', 'terminated')),
                        signed_at TIMESTAMP,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payment tracking
CREATE TABLE payments (
                          payment_id SERIAL PRIMARY KEY,
                          tenant_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                          landlord_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                          lease_id INTEGER REFERENCES leases(lease_id) ON DELETE CASCADE,
                          amount DECIMAL(10,2) NOT NULL,
                          due_date DATE NOT NULL,
                          paid_date DATE,
                          payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN
                                                                              ('pending', 'paid', 'overdue')),
                          payment_frequency VARCHAR(10) DEFAULT 'monthly' CHECK (payment_frequency IN
                                                                                 ('daily', 'weekly', 'monthly', 'yearly')),
                          payment_notes TEXT,
                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance requests
CREATE TABLE maintenance_requests (
                                      request_id SERIAL PRIMARY KEY,
                                      tenant_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                      landlord_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                      property_id INTEGER REFERENCES properties(property_id) ON DELETE CASCADE,
                                      lease_id INTEGER REFERENCES leases(lease_id) ON DELETE CASCADE,
                                      category VARCHAR(50) NOT NULL CHECK (category IN
                                                                           ('HVAC', 'Plumbing', 'Electrical', 'Appliances', 'Doors/Windows', 'Flooring', 'Painting', 'Security', 'Other')),
                                      priority VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
                                      title VARCHAR(255) NOT NULL,
                                      description TEXT NOT NULL,
                                      status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN
                                                                                    ('submitted', 'in_progress', 'resolved')),
                                      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance images
CREATE TABLE maintenance_images (
                                    image_id SERIAL PRIMARY KEY,
                                    request_id INTEGER REFERENCES maintenance_requests(request_id) ON DELETE CASCADE,
                                    image_url VARCHAR(500) NOT NULL,
                                    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NEW: Maintenance chat messages
CREATE TABLE maintenance_messages (
                                      message_id SERIAL PRIMARY KEY,
                                      request_id INTEGER REFERENCES maintenance_requests(request_id) ON DELETE CASCADE,
                                      sender_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                                      sender_role VARCHAR(10) CHECK (sender_role IN ('tenant', 'landlord')),
                                      message_text TEXT NOT NULL,
                                      message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN
                                                                                     ('text', 'image', 'status_update', 'auto_response')),
                                      image_url VARCHAR(500),
                                      is_read BOOLEAN DEFAULT false,
                                      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Landlord-tenant messages
CREATE TABLE messages (
                          message_id SERIAL PRIMARY KEY,
                          lease_id INTEGER REFERENCES leases(lease_id) ON DELETE CASCADE,
                          sender_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                          receiver_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                          content TEXT NOT NULL,
                          is_read BOOLEAN DEFAULT false,
                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                          property_id INTEGER REFERENCES properties(property_id) ON DELETE SET NULL
);
CREATE INDEX idx_messages_lease_id ON messages(lease_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_user_pair ON messages(sender_id, receiver_id);

-- Bidirectional reviews
CREATE TABLE reviews (
                         review_id SERIAL PRIMARY KEY,
                         reviewer_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                         reviewee_user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                         lease_id INTEGER REFERENCES leases(lease_id) ON DELETE CASCADE,
                         property_id INTEGER REFERENCES properties(property_id) ON DELETE CASCADE,
                         reviewer_role VARCHAR(10) CHECK (reviewer_role IN ('tenant', 'landlord')),

                         overall_rating INTEGER NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 5),
                         communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
                         reliability_rating INTEGER CHECK (reliability_rating >= 1 AND reliability_rating <= 5),
                         responsiveness_rating INTEGER CHECK (responsiveness_rating >= 1 AND responsiveness_rating <= 5),

                         review_text TEXT NOT NULL,
                         would_recommend BOOLEAN NOT NULL,
                         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- notifications
CREATE TABLE notifications (
                               notification_id SERIAL PRIMARY KEY,
                               user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                               notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN
                                                                             ('maintenance', 'maintenance_message', 'payment', 'application', 'property', 'viewing', 'lease_signing')),
                               title VARCHAR(255) NOT NULL,
                               message TEXT NOT NULL,
                               related_id INTEGER,
                               related_type VARCHAR(50),
                               is_read BOOLEAN DEFAULT false,
                               is_dismissed BOOLEAN DEFAULT false,
                               created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Account settings
CREATE TABLE user_settings (
                               settings_id SERIAL PRIMARY KEY,
                               user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
                               language VARCHAR(5) DEFAULT 'en' CHECK (language IN ('en', 'ar')),
                               email_notifications BOOLEAN DEFAULT true,
                               sms_notifications BOOLEAN DEFAULT true,
                               push_notifications BOOLEAN DEFAULT true,
                               maintenance_chat_notifications BOOLEAN DEFAULT true,
                               updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
