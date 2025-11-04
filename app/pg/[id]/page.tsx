'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, IndianRupee, Bed, ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Navbar } from '@/components/Navbar'
import { createClient } from '@/lib/supabase/client'
import { PG, Room } from '@/lib/types/database.types'
import { toast } from 'sonner'
import * as icons from 'lucide-react'

const MapView = dynamic(() => import('@/components/pg/MapView'), { ssr: false })

export default function PGDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [pg, setPg] = useState<PG | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)

  useEffect(() => {
    if (params.id) {
      fetchPGDetails()
    }
  }, [params.id])

  const fetchPGDetails = async () => {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('pgs')
      .select(`
        *,
        owner:profiles(*),
        pricing:pg_pricing(*),
        facilities:pg_facilities(facility:facilities(*)),
        images:pg_images(*),
        rooms(*)
      `)
      .eq('id', params.id)
      .single()

    if (error) {
      toast.error('Failed to load PG details')
      router.push('/')
      return
    }

    if (data) {
      const formattedPg = {
        ...data,
        facilities: data.facilities?.map((f: any) => f.facility) || [],
        pricing: Array.isArray(data.pricing) ? data.pricing[0] : data.pricing,
      }
      setPg(formattedPg)
    }

    setLoading(false)
  }

  const handleInquiry = async () => {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      toast.error('Please sign in to send an inquiry')
      router.push('/auth')
      return
    }

    // In a real app, this would open a dialog/modal
    toast.success('Inquiry feature coming soon!')
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-24">
          <div className="animate-pulse space-y-8">
            <div className="h-96 bg-muted rounded-xl" />
            <div className="h-64 bg-muted rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!pg) return null

  const allImages = pg.images && pg.images.length > 0
    ? pg.images.sort((a, b) => a.display_order - b.display_order)
    : pg.featured_image_url
    ? [{ image_url: pg.featured_image_url, id: '1' }]
    : []

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-24">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative h-96 rounded-xl overflow-hidden glass-card"
            >
              {allImages.length > 0 ? (
                <Image
                  src={allImages[selectedImage].image_url}
                  alt={pg.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center">
                  <Bed className="w-24 h-24 text-white opacity-50" />
                </div>
              )}
            </motion.div>

            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-4">
                {allImages.slice(0, 4).map((img, idx) => (
                  <div
                    key={img.id || idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative h-24 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                      selectedImage === idx ? 'border-indigo-600 scale-105' : 'border-transparent'
                    }`}
                  >
                    <Image src={img.image_url} alt="" fill className="object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <Card className="glass-card p-6">
            <h1 className="text-3xl font-bold mb-2">{pg.name}</h1>
            <div className="flex items-center text-muted-foreground mb-4">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{pg.address}</span>
            </div>
            <div className="space-y-3 mb-6">
              <Badge className="mr-2">{pg.gender_type}</Badge>
              <Badge variant="outline">{pg.distance_from_uni.toFixed(1)} km from university</Badge>
            </div>

            {pg.pricing && (
              <div className="space-y-2 mb-6 p-4 rounded-lg bg-white/5">
                {pg.pricing.single_rate && (
                  <div className="flex justify-between">
                    <span>Single Room</span>
                    <span className="font-bold flex items-center">
                      <IndianRupee className="w-4 h-4" />
                      {pg.pricing.single_rate.toLocaleString()}/mo
                    </span>
                  </div>
                )}
                {pg.pricing.double_rate && (
                  <div className="flex justify-between">
                    <span>Double Room</span>
                    <span className="font-bold flex items-center">
                      <IndianRupee className="w-4 h-4" />
                      {pg.pricing.double_rate.toLocaleString()}/mo
                    </span>
                  </div>
                )}
                {pg.pricing.triple_rate && (
                  <div className="flex justify-between">
                    <span>Triple Room</span>
                    <span className="font-bold flex items-center">
                      <IndianRupee className="w-4 h-4" />
                      {pg.pricing.triple_rate.toLocaleString()}/mo
                    </span>
                  </div>
                )}
              </div>
            )}

            <Button className="w-full gradient-primary text-white" onClick={handleInquiry}>
              Send Inquiry
            </Button>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="rooms">Rooms</TabsTrigger>
            <TabsTrigger value="location">Location</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card className="glass-card p-6">
              <h2 className="text-2xl font-bold mb-4">About</h2>
              <p className="text-muted-foreground mb-8">{pg.description || 'No description available'}</p>

              {pg.facilities && pg.facilities.length > 0 && (
                <>
                  <h3 className="text-xl font-bold mb-4">Facilities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {pg.facilities.map((facility) => {
                      const Icon = (icons as any)[facility.icon_name] || icons.Check
                      return (
                        <div key={facility.id} className="flex items-center space-x-2 p-3 rounded-lg bg-white/5">
                          <Icon className="w-5 h-5 text-indigo-600" />
                          <span>{facility.name}</span>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="rooms">
            <Card className="glass-card p-6">
              <h2 className="text-2xl font-bold mb-4">Available Rooms</h2>
              {pg.rooms && pg.rooms.length > 0 ? (
                <div className="space-y-4">
                  {pg.rooms.map((room) => (
                    <div
                      key={room.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
                    >
                      <div>
                        <h3 className="font-bold">{room.room_number}</h3>
                        <p className="text-sm text-muted-foreground capitalize">{room.room_type} Room</p>
                        <div className="flex gap-2 mt-2">
                          {room.has_ac && <Badge variant="outline">AC</Badge>}
                          {room.has_attached_bath && <Badge variant="outline">Attached Bath</Badge>}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center font-bold text-lg mb-1">
                          <IndianRupee className="w-4 h-4" />
                          {room.price.toLocaleString()}/mo
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {room.total_beds - room.occupied_beds} of {room.total_beds} beds available
                        </div>
                        <Badge className="mt-2" variant={room.is_available ? 'default' : 'secondary'}>
                          {room.is_available ? 'Available' : 'Occupied'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No rooms available</p>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="location">
            <Card className="glass-card p-6">
              <h2 className="text-2xl font-bold mb-4">Location</h2>
              <div className="h-96 rounded-lg overflow-hidden">
                <MapView lat={pg.lat} lng={pg.lng} name={pg.name} />
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
