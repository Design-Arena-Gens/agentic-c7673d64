'use client'

import { motion } from 'framer-motion'
import { MapPin, Users, IndianRupee, Wifi, BedDouble } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import Image from 'next/image'
import { PG } from '@/lib/types/database.types'

interface PGCardProps {
  pg: PG
  index: number
}

export function PGCard({ pg, index }: PGCardProps) {
  const availableRooms = pg.rooms?.filter(r => r.is_available).length || 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
    >
      <Link href={`/pg/${pg.id}`}>
        <Card className="glass-card overflow-hidden group cursor-pointer h-full">
          <div className="relative h-64 overflow-hidden">
            {pg.featured_image_url ? (
              <Image
                src={pg.featured_image_url}
                alt={pg.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center">
                <BedDouble className="w-16 h-16 text-white opacity-50" />
              </div>
            )}
            <div className="absolute top-4 right-4 flex gap-2">
              <Badge className="bg-white/90 text-black">
                {pg.gender_type}
              </Badge>
              {availableRooms > 0 && (
                <Badge className="bg-green-500/90 text-white">
                  {availableRooms} Available
                </Badge>
              )}
            </div>
          </div>

          <CardContent className="p-6">
            <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-600 transition-colors">
              {pg.name}
            </h3>

            <div className="flex items-center text-sm text-muted-foreground mb-4">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="truncate">{pg.address}</span>
            </div>

            <div className="flex items-center justify-between text-sm mb-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1 text-indigo-600" />
                  <span>{pg.total_capacity} beds</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1 text-pink-600" />
                  <span>{pg.distance_from_uni.toFixed(1)} km</span>
                </div>
              </div>
            </div>

            {pg.pricing && (
              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <span className="text-sm text-muted-foreground">Starting from</span>
                <div className="flex items-center text-2xl font-bold gradient-text">
                  <IndianRupee className="w-5 h-5" />
                  {Math.min(
                    pg.pricing.single_rate || Infinity,
                    pg.pricing.double_rate || Infinity,
                    pg.pricing.triple_rate || Infinity
                  ).toLocaleString()}
                  <span className="text-sm font-normal text-muted-foreground ml-1">/mo</span>
                </div>
              </div>
            )}

            {pg.facilities && pg.facilities.length > 0 && (
              <div className="flex gap-2 mt-4 flex-wrap">
                {pg.facilities.slice(0, 3).map((facility) => (
                  <Badge key={facility.id} variant="outline" className="text-xs">
                    {facility.name}
                  </Badge>
                ))}
                {pg.facilities.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{pg.facilities.length - 3} more
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}
