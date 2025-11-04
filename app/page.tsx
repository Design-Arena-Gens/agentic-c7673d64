'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/Navbar'
import { Hero } from '@/components/home/Hero'
import { PGCard } from '@/components/home/PGCard'
import { FilterSidebar } from '@/components/home/FilterSidebar'
import { createClient } from '@/lib/supabase/client'
import { PG, Facility, GenderType, RoomType } from '@/lib/types/database.types'

export default function Home() {
  const [pgs, setPgs] = useState<PG[]>([])
  const [filteredPgs, setFilteredPgs] = useState<PG[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [priceRange, setPriceRange] = useState<[number, number]>([2000, 20000])
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | 'all'>('all')
  const [selectedGender, setSelectedGender] = useState<GenderType | 'all'>('all')
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [pgs, searchQuery, priceRange, selectedRoomType, selectedGender, selectedFacilities])

  const fetchData = async () => {
    const supabase = createClient()

    // Fetch facilities
    const { data: facilitiesData } = await supabase
      .from('facilities')
      .select('*')
      .order('name')

    if (facilitiesData) setFacilities(facilitiesData)

    // Fetch approved PGs with all relations
    const { data: pgsData } = await supabase
      .from('pgs')
      .select(`
        *,
        owner:profiles(*),
        pricing:pg_pricing(*),
        facilities:pg_facilities(facility:facilities(*)),
        images:pg_images(*),
        rooms(*)
      `)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (pgsData) {
      const formattedPgs = pgsData.map((pg: any) => ({
        ...pg,
        facilities: pg.facilities?.map((f: any) => f.facility) || [],
        pricing: Array.isArray(pg.pricing) ? pg.pricing[0] : pg.pricing,
      }))
      setPgs(formattedPgs)
    }

    setLoading(false)
  }

  const applyFilters = () => {
    let filtered = [...pgs]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (pg) =>
          pg.name.toLowerCase().includes(query) ||
          pg.address.toLowerCase().includes(query) ||
          pg.facilities?.some((f) => f.name.toLowerCase().includes(query))
      )
    }

    // Price filter
    filtered = filtered.filter((pg) => {
      if (!pg.pricing) return false
      const minPrice = Math.min(
        pg.pricing.single_rate || Infinity,
        pg.pricing.double_rate || Infinity,
        pg.pricing.triple_rate || Infinity
      )
      return minPrice >= priceRange[0] && minPrice <= priceRange[1]
    })

    // Room type filter
    if (selectedRoomType !== 'all') {
      filtered = filtered.filter((pg) =>
        pg.rooms?.some((room) => room.room_type === selectedRoomType && room.is_available)
      )
    }

    // Gender filter
    if (selectedGender !== 'all') {
      filtered = filtered.filter((pg) => pg.gender_type === selectedGender)
    }

    // Facilities filter
    if (selectedFacilities.length > 0) {
      filtered = filtered.filter((pg) =>
        selectedFacilities.every((facilityId) =>
          pg.facilities?.some((f) => f.id === facilityId)
        )
      )
    }

    setFilteredPgs(filtered)
  }

  const handleReset = () => {
    setPriceRange([2000, 20000])
    setSelectedRoomType('all')
    setSelectedGender('all')
    setSelectedFacilities([])
    setSearchQuery('')
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero onSearch={setSearchQuery} />

      <div className="container mx-auto px-4 py-12">
        <div className="flex gap-8">
          {/* Desktop Filter Sidebar */}
          <div className="hidden md:block w-80 flex-shrink-0">
            <FilterSidebar
              isOpen={true}
              onClose={() => {}}
              priceRange={priceRange}
              onPriceChange={setPriceRange}
              selectedRoomType={selectedRoomType}
              onRoomTypeChange={setSelectedRoomType}
              selectedGender={selectedGender}
              onGenderChange={setSelectedGender}
              selectedFacilities={selectedFacilities}
              onFacilitiesChange={setSelectedFacilities}
              facilities={facilities}
              onReset={handleReset}
            />
          </div>

          {/* Mobile Filter Sidebar */}
          <FilterSidebar
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            priceRange={priceRange}
            onPriceChange={setPriceRange}
            selectedRoomType={selectedRoomType}
            onRoomTypeChange={setSelectedRoomType}
            selectedGender={selectedGender}
            onGenderChange={setSelectedGender}
            selectedFacilities={selectedFacilities}
            onFacilitiesChange={setSelectedFacilities}
            facilities={facilities}
            onReset={handleReset}
          />

          {/* PG Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {filteredPgs.length} PG{filteredPgs.length !== 1 ? 's' : ''} Found
              </h2>
              <Button
                variant="outline"
                className="md:hidden"
                onClick={() => setIsFilterOpen(true)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-card h-96 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : filteredPgs.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <p className="text-xl text-muted-foreground mb-4">No PGs found</p>
                <Button onClick={handleReset}>Reset Filters</Button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredPgs.map((pg, index) => (
                  <PGCard key={pg.id} pg={pg} index={index} />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
