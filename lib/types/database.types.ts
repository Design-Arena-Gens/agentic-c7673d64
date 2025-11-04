export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'client' | 'owner' | 'admin'
export type GenderType = 'male' | 'female' | 'unisex'
export type PGStatus = 'pending' | 'approved' | 'suspended'
export type RoomType = 'single' | 'double' | 'triple'
export type RoomStatus = 'available' | 'occupied' | 'maintenance'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'
export type InquiryStatus = 'new' | 'responded'

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  phone: string | null
  created_at: string
}

export interface PG {
  id: string
  owner_id: string
  name: string
  address: string
  lat: number
  lng: number
  distance_from_uni: number
  description: string
  gender_type: GenderType
  total_capacity: number
  featured_image_url: string | null
  status: PGStatus
  created_at: string
  owner?: Profile
  pricing?: PGPricing
  facilities?: Facility[]
  images?: PGImage[]
  rooms?: Room[]
}

export interface PGPricing {
  pg_id: string
  single_rate: number | null
  double_rate: number | null
  triple_rate: number | null
  security_deposit: number
  maintenance_charges: number
}

export interface Facility {
  id: string
  name: string
  icon_name: string
}

export interface PGFacility {
  pg_id: string
  facility_id: string
}

export interface Room {
  id: string
  pg_id: string
  room_number: string
  room_type: RoomType
  total_beds: number
  occupied_beds: number
  price: number
  is_available: boolean
  has_ac: boolean
  has_attached_bath: boolean
  status: RoomStatus
}

export interface PGImage {
  id: string
  pg_id: string
  image_url: string
  is_featured: boolean
  display_order: number
}

export interface Booking {
  id: string
  room_id: string
  user_id: string
  status: BookingStatus
  booking_date: string
  created_at: string
  room?: Room
}

export interface Inquiry {
  id: string
  pg_id: string
  user_id: string
  message: string
  status: InquiryStatus
  created_at: string
  pg?: PG
  user?: Profile
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>
      }
      pgs: {
        Row: PG
        Insert: Omit<PG, 'id' | 'created_at'>
        Update: Partial<Omit<PG, 'id' | 'owner_id' | 'created_at'>>
      }
      pg_pricing: {
        Row: PGPricing
        Insert: PGPricing
        Update: Partial<Omit<PGPricing, 'pg_id'>>
      }
      facilities: {
        Row: Facility
        Insert: Omit<Facility, 'id'>
        Update: Partial<Omit<Facility, 'id'>>
      }
      pg_facilities: {
        Row: PGFacility
        Insert: PGFacility
        Update: never
      }
      rooms: {
        Row: Room
        Insert: Omit<Room, 'id'>
        Update: Partial<Omit<Room, 'id' | 'pg_id'>>
      }
      pg_images: {
        Row: PGImage
        Insert: Omit<PGImage, 'id'>
        Update: Partial<Omit<PGImage, 'id' | 'pg_id'>>
      }
      bookings: {
        Row: Booking
        Insert: Omit<Booking, 'id' | 'created_at'>
        Update: Partial<Omit<Booking, 'id' | 'created_at'>>
      }
      inquiries: {
        Row: Inquiry
        Insert: Omit<Inquiry, 'id' | 'created_at'>
        Update: Partial<Omit<Inquiry, 'id' | 'created_at'>>
      }
    }
  }
}
