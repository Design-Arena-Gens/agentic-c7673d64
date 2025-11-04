-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Create enum types
CREATE TYPE user_role AS ENUM ('client', 'owner', 'admin');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'unisex');
CREATE TYPE pg_status AS ENUM ('pending', 'approved', 'suspended');
CREATE TYPE room_type AS ENUM ('single', 'double', 'triple');
CREATE TYPE room_status AS ENUM ('available', 'occupied', 'maintenance');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled');
CREATE TYPE inquiry_status AS ENUM ('new', 'responded');

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'client',
  full_name TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PG Listings
CREATE TABLE pgs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  lat FLOAT NOT NULL,
  lng FLOAT NOT NULL,
  distance_from_uni FLOAT NOT NULL,
  description TEXT,
  gender_type gender_type NOT NULL,
  total_capacity INT NOT NULL DEFAULT 0,
  featured_image_url TEXT,
  status pg_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pricing
CREATE TABLE pg_pricing (
  pg_id UUID PRIMARY KEY REFERENCES pgs(id) ON DELETE CASCADE,
  single_rate INT,
  double_rate INT,
  triple_rate INT,
  security_deposit INT NOT NULL DEFAULT 0,
  maintenance_charges INT NOT NULL DEFAULT 0
);

-- Facilities
CREATE TABLE facilities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  icon_name TEXT NOT NULL
);

-- PG Facilities junction table
CREATE TABLE pg_facilities (
  pg_id UUID REFERENCES pgs(id) ON DELETE CASCADE,
  facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
  PRIMARY KEY (pg_id, facility_id)
);

-- Rooms
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pg_id UUID NOT NULL REFERENCES pgs(id) ON DELETE CASCADE,
  room_number TEXT NOT NULL,
  room_type room_type NOT NULL,
  total_beds INT NOT NULL DEFAULT 1,
  occupied_beds INT NOT NULL DEFAULT 0,
  price INT NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT true,
  has_ac BOOLEAN NOT NULL DEFAULT false,
  has_attached_bath BOOLEAN NOT NULL DEFAULT false,
  status room_status NOT NULL DEFAULT 'available',
  CONSTRAINT valid_occupied_beds CHECK (occupied_beds >= 0 AND occupied_beds <= total_beds)
);

-- Images
CREATE TABLE pg_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pg_id UUID NOT NULL REFERENCES pgs(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  display_order INT NOT NULL DEFAULT 0
);

-- Bookings
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status booking_status NOT NULL DEFAULT 'pending',
  booking_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inquiries
CREATE TABLE inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pg_id UUID NOT NULL REFERENCES pgs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  status inquiry_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_pgs_owner ON pgs(owner_id);
CREATE INDEX idx_pgs_status ON pgs(status);
CREATE INDEX idx_pgs_distance ON pgs(distance_from_uni);
CREATE INDEX idx_rooms_pg ON rooms(pg_id);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_bookings_room ON bookings(room_id);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_inquiries_pg ON inquiries(pg_id);
CREATE INDEX idx_inquiries_status ON inquiries(status);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE pg_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE pg_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE pg_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for pgs
CREATE POLICY "Approved PGs are viewable by everyone" ON pgs
  FOR SELECT USING (status = 'approved' OR owner_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Owners can insert own PGs" ON pgs
  FOR INSERT WITH CHECK (
    owner_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'owner')
  );

CREATE POLICY "Owners can update own PGs" ON pgs
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Admins can update all PGs" ON pgs
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- RLS Policies for pg_pricing
CREATE POLICY "Pricing viewable with PG" ON pg_pricing
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND (status = 'approved' OR owner_id = auth.uid()))
  );

CREATE POLICY "Owners can manage pricing" ON pg_pricing
  FOR ALL USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND owner_id = auth.uid())
  );

-- RLS Policies for facilities
CREATE POLICY "Facilities viewable by everyone" ON facilities
  FOR SELECT USING (true);

-- RLS Policies for pg_facilities
CREATE POLICY "PG facilities viewable with PG" ON pg_facilities
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND (status = 'approved' OR owner_id = auth.uid()))
  );

CREATE POLICY "Owners can manage PG facilities" ON pg_facilities
  FOR ALL USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND owner_id = auth.uid())
  );

-- RLS Policies for rooms
CREATE POLICY "Rooms viewable with PG" ON rooms
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND (status = 'approved' OR owner_id = auth.uid()))
  );

CREATE POLICY "Owners can manage rooms" ON rooms
  FOR ALL USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND owner_id = auth.uid())
  );

-- RLS Policies for pg_images
CREATE POLICY "Images viewable with PG" ON pg_images
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND (status = 'approved' OR owner_id = auth.uid()))
  );

CREATE POLICY "Owners can manage images" ON pg_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND owner_id = auth.uid())
  );

-- RLS Policies for bookings
CREATE POLICY "Users can view own bookings" ON bookings
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create bookings" ON bookings
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Owners can view bookings for their PGs" ON bookings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM rooms r
      JOIN pgs p ON r.pg_id = p.id
      WHERE r.id = room_id AND p.owner_id = auth.uid()
    )
  );

-- RLS Policies for inquiries
CREATE POLICY "Users can view own inquiries" ON inquiries
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create inquiries" ON inquiries
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Owners can view inquiries for their PGs" ON inquiries
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND owner_id = auth.uid())
  );

CREATE POLICY "Owners can update inquiries for their PGs" ON inquiries
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM pgs WHERE id = pg_id AND owner_id = auth.uid())
  );

-- Insert default facilities
INSERT INTO facilities (name, icon_name) VALUES
  ('WiFi', 'Wifi'),
  ('AC', 'AirVent'),
  ('Attached Bathroom', 'Bath'),
  ('Laundry', 'Shirt'),
  ('Parking', 'Car'),
  ('CCTV', 'Camera'),
  ('Gym', 'Dumbbell'),
  ('Meals', 'UtensilsCrossed'),
  ('Hot Water', 'Droplet'),
  ('Power Backup', 'Zap'),
  ('Security Guard', 'ShieldCheck'),
  ('Common Room', 'Sofa');

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'client')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
