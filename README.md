# PG Locator - Assam Downtown University

Enterprise-grade PG accommodation platform with real-time availability, 3-tier role system, and modern glassmorphic UI.

## Features

### For Students/Clients
- Browse approved PG listings with advanced filters
- Search by location, price, facilities, and room type
- Interactive map view with location markers
- Detailed PG information with image galleries
- Real-time room availability
- Send inquiries to PG owners

### For PG Owners
- Add and manage PG listings
- Manage rooms with real-time occupancy tracking
- View and respond to inquiries
- Dashboard with statistics
- Image upload with automatic compression

### For Admins
- Approve/reject PG listings
- User management
- System-wide analytics
- Monitor all activities

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Maps**: React Leaflet
- **Forms**: React Hook Form + Zod

## Setup Instructions

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Configure Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL schema from \`supabase/schema.sql\` in the Supabase SQL Editor
3. Copy your project URL and anon key

### 3. Environment Variables

Update \`.env.local\` with your Supabase credentials:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
\`\`\`

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Visit [http://localhost:3000](http://localhost:3000)

## Database Setup

The database schema includes:
- User profiles with role-based access (client/owner/admin)
- PG listings with pricing and facilities
- Room management with real-time occupancy
- Bookings and inquiries
- Row Level Security (RLS) policies

## Deployment

### Deploy to Vercel

\`\`\`bash
vercel deploy --prod
\`\`\`

Make sure to add environment variables in Vercel project settings.

## User Roles

1. **Client**: Browse and search PGs, send inquiries
2. **Owner**: Manage PG listings and rooms
3. **Admin**: Approve listings, manage users

## Key Features

- ✅ Real-time room availability updates
- ✅ Advanced filtering (price, type, facilities, gender)
- ✅ Interactive map with markers
- ✅ Image compression and upload
- ✅ Mobile-responsive design
- ✅ Dark mode support
- ✅ Glassmorphic UI design
- ✅ Role-based access control
- ✅ Smooth animations and transitions

## Project Structure

\`\`\`
├── app/                    # Next.js app routes
│   ├── page.tsx           # Home page (client view)
│   ├── auth/              # Authentication pages
│   ├── owner/             # Owner dashboard
│   ├── admin/             # Admin panel
│   └── pg/[id]/           # PG detail page
├── components/            # React components
│   ├── ui/                # shadcn/ui components
│   ├── home/              # Home page components
│   ├── owner/             # Owner components
│   └── admin/             # Admin components
├── lib/                   # Utilities and helpers
│   ├── supabase/          # Supabase client
│   ├── types/             # TypeScript types
│   ├── store/             # Zustand store
│   └── utils/             # Utility functions
└── supabase/              # Database schema
\`\`\`

## License

MIT
