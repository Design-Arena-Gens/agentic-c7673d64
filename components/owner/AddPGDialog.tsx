'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { useStore } from '@/lib/store/useStore'
import { toast } from 'sonner'
import { GenderType } from '@/lib/types/database.types'
import { ASSAM_DOWNTOWN_UNIVERSITY_COORDS } from '@/lib/constants/facilities'

const pgSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  lat: z.number(),
  lng: z.number(),
  description: z.string().optional(),
  genderType: z.enum(['male', 'female', 'unisex']),
  totalCapacity: z.number().min(1),
})

type PGFormData = z.infer<typeof pgSchema>

interface AddPGDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function AddPGDialog({ open, onOpenChange, onSuccess }: AddPGDialogProps) {
  const { user } = useStore()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PGFormData>({
    resolver: zodResolver(pgSchema),
    defaultValues: {
      lat: 26.1445,
      lng: 91.7362,
      totalCapacity: 10,
    },
  })

  const onSubmit = async (data: PGFormData) => {
    if (!user) return

    setLoading(true)
    const supabase = createClient()

    // Calculate distance from university
    const distance = calculateDistance(
      data.lat,
      data.lng,
      ASSAM_DOWNTOWN_UNIVERSITY_COORDS.lat,
      ASSAM_DOWNTOWN_UNIVERSITY_COORDS.lng
    )

    const { data: pgData, error: pgError } = await supabase
      .from('pgs')
      .insert({
        owner_id: user.id,
        name: data.name,
        address: data.address,
        lat: data.lat,
        lng: data.lng,
        distance_from_uni: distance,
        description: data.description || '',
        gender_type: data.genderType,
        total_capacity: data.totalCapacity,
        status: 'pending',
      })
      .select()
      .single()

    if (pgError) {
      toast.error('Failed to create PG listing')
      setLoading(false)
      return
    }

    // Create default pricing
    await supabase.from('pg_pricing').insert({
      pg_id: pgData.id,
      single_rate: 5000,
      double_rate: 3500,
      triple_rate: 2500,
      security_deposit: 5000,
      maintenance_charges: 500,
    })

    toast.success('PG listing created successfully!')
    setLoading(false)
    onOpenChange(false)
    onSuccess()
  }

  // Haversine formula to calculate distance
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180)
    const dLon = (lon2 - lon1) * (Math.PI / 180)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New PG Listing</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">PG Name *</Label>
            <Input id="name" {...register('name')} placeholder="e.g., Sunrise PG" />
            {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              {...register('address')}
              placeholder="Complete address with landmarks"
            />
            {errors.address && <p className="text-sm text-red-500 mt-1">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="lat">Latitude *</Label>
              <Input
                id="lat"
                type="number"
                step="any"
                {...register('lat', { valueAsNumber: true })}
              />
              {errors.lat && <p className="text-sm text-red-500 mt-1">{errors.lat.message}</p>}
            </div>
            <div>
              <Label htmlFor="lng">Longitude *</Label>
              <Input
                id="lng"
                type="number"
                step="any"
                {...register('lng', { valueAsNumber: true })}
              />
              {errors.lng && <p className="text-sm text-red-500 mt-1">{errors.lng.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              {...register('description')}
              className="w-full min-h-[100px] px-3 py-2 rounded-md border border-input bg-background"
              placeholder="Describe your PG..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="genderType">Gender Type *</Label>
              <Select
                onValueChange={(value) => setValue('genderType', value as GenderType)}
                defaultValue="unisex"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="unisex">Unisex</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="totalCapacity">Total Capacity *</Label>
              <Input
                id="totalCapacity"
                type="number"
                {...register('totalCapacity', { valueAsNumber: true })}
              />
              {errors.totalCapacity && (
                <p className="text-sm text-red-500 mt-1">{errors.totalCapacity.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full gradient-primary text-white" disabled={loading}>
            {loading ? 'Creating...' : 'Create PG Listing'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
