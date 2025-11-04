'use client'

import { useState } from 'react'
import { MoreVertical, Edit, Trash, Eye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PG } from '@/lib/types/database.types'
import Link from 'next/link'
import { ManageRoomsDialog } from './ManageRoomsDialog'

interface OwnerPGListProps {
  pgs: PG[]
  onUpdate: () => void
}

export function OwnerPGList({ pgs, onUpdate }: OwnerPGListProps) {
  const [selectedPG, setSelectedPG] = useState<PG | null>(null)
  const [showRoomsDialog, setShowRoomsDialog] = useState(false)

  if (pgs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No PG listings yet. Create your first listing!</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {pgs.map((pg) => (
          <div
            key={pg.id}
            className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-bold text-lg">{pg.name}</h3>
                <Badge
                  variant={
                    pg.status === 'approved'
                      ? 'default'
                      : pg.status === 'pending'
                      ? 'secondary'
                      : 'destructive'
                  }
                >
                  {pg.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{pg.address}</p>
              <div className="flex gap-4 text-sm">
                <span>{pg.total_capacity} beds</span>
                <span>{pg.rooms?.length || 0} rooms</span>
                <span className="capitalize">{pg.gender_type}</span>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <Link href={`/pg/${pg.id}`}>
                  <DropdownMenuItem>
                    <Eye className="w-4 h-4 mr-2" />
                    View
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem
                  onClick={() => {
                    setSelectedPG(pg)
                    setShowRoomsDialog(true)
                  }}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Manage Rooms
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </div>

      {selectedPG && (
        <ManageRoomsDialog
          open={showRoomsDialog}
          onOpenChange={setShowRoomsDialog}
          pg={selectedPG}
          onUpdate={onUpdate}
        />
      )}
    </>
  )
}
