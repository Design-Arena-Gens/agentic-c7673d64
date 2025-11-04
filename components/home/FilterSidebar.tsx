'use client'

import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Facility, GenderType, RoomType } from '@/lib/types/database.types'
import { Card } from '@/components/ui/card'

interface FilterSidebarProps {
  isOpen: boolean
  onClose: () => void
  priceRange: [number, number]
  onPriceChange: (range: [number, number]) => void
  selectedRoomType: RoomType | 'all'
  onRoomTypeChange: (type: RoomType | 'all') => void
  selectedGender: GenderType | 'all'
  onGenderChange: (gender: GenderType | 'all') => void
  selectedFacilities: string[]
  onFacilitiesChange: (facilities: string[]) => void
  facilities: Facility[]
  onReset: () => void
}

export function FilterSidebar({
  isOpen,
  onClose,
  priceRange,
  onPriceChange,
  selectedRoomType,
  onRoomTypeChange,
  selectedGender,
  onGenderChange,
  selectedFacilities,
  onFacilitiesChange,
  facilities,
  onReset,
}: FilterSidebarProps) {
  const handleFacilityToggle = (facilityId: string) => {
    if (selectedFacilities.includes(facilityId)) {
      onFacilitiesChange(selectedFacilities.filter(id => id !== facilityId))
    } else {
      onFacilitiesChange([...selectedFacilities, facilityId])
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Mobile Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-40 md:hidden"
        onClick={onClose}
      />

      {/* Sidebar */}
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        exit={{ x: -300 }}
        className="fixed left-0 top-20 bottom-0 w-80 glass-card p-6 z-50 overflow-y-auto md:sticky md:top-24 md:h-fit md:max-h-[calc(100vh-6rem)]"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Filters</h2>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onReset}>
              Reset
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Price Range */}
        <div className="mb-8">
          <Label className="text-base font-semibold mb-4 block">Price Range</Label>
          <div className="space-y-4">
            <Slider
              value={priceRange}
              onValueChange={(value) => onPriceChange(value as [number, number])}
              min={2000}
              max={20000}
              step={500}
              className="w-full"
            />
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">₹{priceRange[0].toLocaleString()}</span>
              <span className="font-medium">₹{priceRange[1].toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Room Type */}
        <div className="mb-8">
          <Label className="text-base font-semibold mb-4 block">Room Type</Label>
          <RadioGroup value={selectedRoomType} onValueChange={(value) => onRoomTypeChange(value as RoomType | 'all')}>
            <div className="flex items-center space-x-2 mb-3">
              <RadioGroupItem value="all" id="all" />
              <Label htmlFor="all" className="cursor-pointer">All Types</Label>
            </div>
            <div className="flex items-center space-x-2 mb-3">
              <RadioGroupItem value="single" id="single" />
              <Label htmlFor="single" className="cursor-pointer">Single</Label>
            </div>
            <div className="flex items-center space-x-2 mb-3">
              <RadioGroupItem value="double" id="double" />
              <Label htmlFor="double" className="cursor-pointer">Double</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="triple" id="triple" />
              <Label htmlFor="triple" className="cursor-pointer">Triple</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Gender Type */}
        <div className="mb-8">
          <Label className="text-base font-semibold mb-4 block">Gender Preference</Label>
          <RadioGroup value={selectedGender} onValueChange={(value) => onGenderChange(value as GenderType | 'all')}>
            <div className="flex items-center space-x-2 mb-3">
              <RadioGroupItem value="all" id="gender-all" />
              <Label htmlFor="gender-all" className="cursor-pointer">All</Label>
            </div>
            <div className="flex items-center space-x-2 mb-3">
              <RadioGroupItem value="male" id="male" />
              <Label htmlFor="male" className="cursor-pointer">Male</Label>
            </div>
            <div className="flex items-center space-x-2 mb-3">
              <RadioGroupItem value="female" id="female" />
              <Label htmlFor="female" className="cursor-pointer">Female</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="unisex" id="unisex" />
              <Label htmlFor="unisex" className="cursor-pointer">Unisex</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Facilities */}
        <div>
          <Label className="text-base font-semibold mb-4 block">Facilities</Label>
          <div className="space-y-3">
            {facilities.map((facility) => (
              <div key={facility.id} className="flex items-center space-x-2">
                <Checkbox
                  id={facility.id}
                  checked={selectedFacilities.includes(facility.id)}
                  onCheckedChange={() => handleFacilityToggle(facility.id)}
                />
                <Label htmlFor={facility.id} className="cursor-pointer">
                  {facility.name}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </>
  )
}
