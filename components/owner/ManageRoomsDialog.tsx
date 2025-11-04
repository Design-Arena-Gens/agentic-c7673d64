'use client'

import { useState, useEffect } from 'react'
import { Plus, Minus } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { PG, Room, RoomType } from '@/lib/types/database.types'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

interface ManageRoomsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  pg: PG
  onUpdate: () => void
}

export function ManageRoomsDialog({ open, onOpenChange, pg, onUpdate }: ManageRoomsDialogProps) {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newRoom, setNewRoom] = useState({
    roomNumber: '',
    roomType: 'single' as RoomType,
    totalBeds: 1,
    price: 5000,
    hasAc: false,
    hasAttachedBath: false,
  })

  useEffect(() => {
    if (open) {
      fetchRooms()
    }
  }, [open, pg.id])

  const fetchRooms = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('rooms')
      .select('*')
      .eq('pg_id', pg.id)
      .order('room_number')

    if (data) {
      setRooms(data)
    }
  }

  const handleAddRoom = async () => {
    setLoading(true)
    const supabase = createClient()

    const { error } = await supabase.from('rooms').insert({
      pg_id: pg.id,
      room_number: newRoom.roomNumber,
      room_type: newRoom.roomType,
      total_beds: newRoom.totalBeds,
      occupied_beds: 0,
      price: newRoom.price,
      is_available: true,
      has_ac: newRoom.hasAc,
      has_attached_bath: newRoom.hasAttachedBath,
      status: 'available',
    })

    if (error) {
      toast.error('Failed to add room')
    } else {
      toast.success('Room added successfully')
      setShowAddForm(false)
      setNewRoom({
        roomNumber: '',
        roomType: 'single',
        totalBeds: 1,
        price: 5000,
        hasAc: false,
        hasAttachedBath: false,
      })
      fetchRooms()
      onUpdate()
    }

    setLoading(false)
  }

  const handleToggleAvailability = async (roomId: string, isAvailable: boolean) => {
    const supabase = createClient()

    const { error } = await supabase
      .from('rooms')
      .update({ is_available: isAvailable })
      .eq('id', roomId)

    if (error) {
      toast.error('Failed to update room')
    } else {
      toast.success('Room updated')
      fetchRooms()
      onUpdate()
    }
  }

  const handleUpdateOccupancy = async (roomId: string, change: number) => {
    const room = rooms.find(r => r.id === roomId)
    if (!room) return

    const newOccupied = room.occupied_beds + change
    if (newOccupied < 0 || newOccupied > room.total_beds) return

    const supabase = createClient()

    const { error } = await supabase
      .from('rooms')
      .update({ occupied_beds: newOccupied })
      .eq('id', roomId)

    if (error) {
      toast.error('Failed to update occupancy')
    } else {
      fetchRooms()
      onUpdate()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Rooms - {pg.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {!showAddForm ? (
            <Button onClick={() => setShowAddForm(true)} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add New Room
            </Button>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4 p-4 rounded-lg bg-white/5 border border-white/10"
            >
              <h3 className="font-semibold">Add New Room</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Room Number</Label>
                  <Input
                    value={newRoom.roomNumber}
                    onChange={(e) => setNewRoom({ ...newRoom, roomNumber: e.target.value })}
                    placeholder="e.g., 101"
                  />
                </div>

                <div>
                  <Label>Room Type</Label>
                  <Select
                    value={newRoom.roomType}
                    onValueChange={(value) => {
                      const type = value as RoomType
                      setNewRoom({
                        ...newRoom,
                        roomType: type,
                        totalBeds: type === 'single' ? 1 : type === 'double' ? 2 : 3,
                      })
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="double">Double</SelectItem>
                      <SelectItem value="triple">Triple</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Total Beds</Label>
                  <Input
                    type="number"
                    value={newRoom.totalBeds}
                    onChange={(e) => setNewRoom({ ...newRoom, totalBeds: parseInt(e.target.value) })}
                  />
                </div>

                <div>
                  <Label>Price (₹/month)</Label>
                  <Input
                    type="number"
                    value={newRoom.price}
                    onChange={(e) => setNewRoom({ ...newRoom, price: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newRoom.hasAc}
                    onCheckedChange={(checked) => setNewRoom({ ...newRoom, hasAc: checked })}
                  />
                  <Label>AC</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newRoom.hasAttachedBath}
                    onCheckedChange={(checked) => setNewRoom({ ...newRoom, hasAttachedBath: checked })}
                  />
                  <Label>Attached Bathroom</Label>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleAddRoom} disabled={loading} className="flex-1">
                  {loading ? 'Adding...' : 'Add Room'}
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}

          <div className="space-y-4">
            <h3 className="font-semibold">Existing Rooms</h3>
            {rooms.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No rooms added yet</p>
            ) : (
              rooms.map((room) => (
                <div
                  key={room.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold">Room {room.room_number}</span>
                      <Badge className="capitalize">{room.room_type}</Badge>
                      {room.has_ac && <Badge variant="outline">AC</Badge>}
                      {room.has_attached_bath && <Badge variant="outline">Attached Bath</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      ₹{room.price.toLocaleString()}/month
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleUpdateOccupancy(room.id, -1)}
                        disabled={room.occupied_beds === 0}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="text-sm min-w-[80px] text-center">
                        {room.occupied_beds}/{room.total_beds} beds
                      </span>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleUpdateOccupancy(room.id, 1)}
                        disabled={room.occupied_beds >= room.total_beds}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Label className="text-sm">Available</Label>
                      <Switch
                        checked={room.is_available}
                        onCheckedChange={(checked) => handleToggleAvailability(room.id, checked)}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
