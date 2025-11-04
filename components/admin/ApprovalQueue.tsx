'use client'

import { useState } from 'react'
import { Check, X, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'
import { PG } from '@/lib/types/database.types'
import { toast } from 'sonner'
import Image from 'next/image'

interface ApprovalQueueProps {
  pgs: PG[]
  onUpdate: () => void
}

export function ApprovalQueue({ pgs, onUpdate }: ApprovalQueueProps) {
  const [selectedPG, setSelectedPG] = useState<PG | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [loading, setLoading] = useState<string | null>(null)

  const pendingPGs = pgs.filter(pg => pg.status === 'pending')

  const handleApprove = async (pgId: string) => {
    setLoading(pgId)
    const supabase = createClient()

    const { error } = await supabase
      .from('pgs')
      .update({ status: 'approved' })
      .eq('id', pgId)

    if (error) {
      toast.error('Failed to approve PG')
    } else {
      toast.success('PG approved successfully')
      onUpdate()
    }

    setLoading(null)
  }

  const handleReject = async (pgId: string) => {
    setLoading(pgId)
    const supabase = createClient()

    const { error } = await supabase
      .from('pgs')
      .update({ status: 'suspended' })
      .eq('id', pgId)

    if (error) {
      toast.error('Failed to reject PG')
    } else {
      toast.success('PG rejected')
      onUpdate()
    }

    setLoading(null)
  }

  if (pendingPGs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No pending approvals</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {pendingPGs.map((pg) => (
          <div
            key={pg.id}
            className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-bold text-lg">{pg.name}</h3>
                <Badge variant="secondary">Pending</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{pg.address}</p>
              <div className="flex gap-4 text-sm">
                <span>Owner: {pg.owner?.full_name}</span>
                <span>{pg.total_capacity} beds</span>
                <span className="capitalize">{pg.gender_type}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  setSelectedPG(pg)
                  setShowDetails(true)
                }}
              >
                <Eye className="w-4 h-4" />
              </Button>
              <Button
                variant="default"
                size="icon"
                onClick={() => handleApprove(pg.id)}
                disabled={loading === pg.id}
                className="bg-green-600 hover:bg-green-700"
              >
                <Check className="w-4 h-4" />
              </Button>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => handleReject(pg.id)}
                disabled={loading === pg.id}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="glass-card max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>PG Details</DialogTitle>
          </DialogHeader>

          {selectedPG && (
            <div className="space-y-6">
              {selectedPG.featured_image_url && (
                <div className="relative h-64 rounded-lg overflow-hidden">
                  <Image
                    src={selectedPG.featured_image_url}
                    alt={selectedPG.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              <div>
                <h3 className="font-bold text-xl mb-2">{selectedPG.name}</h3>
                <p className="text-muted-foreground mb-4">{selectedPG.address}</p>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-muted-foreground">Gender Type</span>
                    <p className="font-medium capitalize">{selectedPG.gender_type}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Total Capacity</span>
                    <p className="font-medium">{selectedPG.total_capacity} beds</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Distance from University</span>
                    <p className="font-medium">{selectedPG.distance_from_uni.toFixed(1)} km</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Owner</span>
                    <p className="font-medium">{selectedPG.owner?.full_name}</p>
                  </div>
                </div>

                {selectedPG.description && (
                  <div className="mb-4">
                    <span className="text-sm text-muted-foreground">Description</span>
                    <p className="mt-1">{selectedPG.description}</p>
                  </div>
                )}

                {selectedPG.pricing && (
                  <div className="mb-4">
                    <span className="text-sm text-muted-foreground">Pricing</span>
                    <div className="grid grid-cols-3 gap-4 mt-2">
                      {selectedPG.pricing.single_rate && (
                        <div className="p-3 rounded bg-white/5">
                          <p className="text-xs text-muted-foreground">Single</p>
                          <p className="font-bold">₹{selectedPG.pricing.single_rate}</p>
                        </div>
                      )}
                      {selectedPG.pricing.double_rate && (
                        <div className="p-3 rounded bg-white/5">
                          <p className="text-xs text-muted-foreground">Double</p>
                          <p className="font-bold">₹{selectedPG.pricing.double_rate}</p>
                        </div>
                      )}
                      {selectedPG.pricing.triple_rate && (
                        <div className="p-3 rounded bg-white/5">
                          <p className="text-xs text-muted-foreground">Triple</p>
                          <p className="font-bold">₹{selectedPG.pricing.triple_rate}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedPG.facilities && selectedPG.facilities.length > 0 && (
                  <div>
                    <span className="text-sm text-muted-foreground">Facilities</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedPG.facilities.map((facility) => (
                        <Badge key={facility.id} variant="outline">
                          {facility.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    handleApprove(selectedPG.id)
                    setShowDetails(false)
                  }}
                >
                  <Check className="w-4 h-4 mr-2" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    handleReject(selectedPG.id)
                    setShowDetails(false)
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
