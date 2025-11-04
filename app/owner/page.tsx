'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Plus, Home, Users, MessageSquare, IndianRupee } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Navbar } from '@/components/Navbar'
import { createClient } from '@/lib/supabase/client'
import { useStore } from '@/lib/store/useStore'
import { PG, Inquiry } from '@/lib/types/database.types'
import { OwnerPGList } from '@/components/owner/OwnerPGList'
import { AddPGDialog } from '@/components/owner/AddPGDialog'
import { toast } from 'sonner'

export default function OwnerDashboard() {
  const router = useRouter()
  const { user, setUser } = useStore()
  const [pgs, setPgs] = useState<PG[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      router.push('/auth')
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()

    if (!profile || profile.role !== 'owner') {
      toast.error('Access denied')
      router.push('/')
      return
    }

    setUser(profile)
    fetchData(profile.id)
  }

  const fetchData = async (ownerId: string) => {
    const supabase = createClient()

    // Fetch owner's PGs
    const { data: pgsData } = await supabase
      .from('pgs')
      .select(`
        *,
        pricing:pg_pricing(*),
        facilities:pg_facilities(facility:facilities(*)),
        images:pg_images(*),
        rooms(*)
      `)
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false })

    if (pgsData) {
      const formattedPgs = pgsData.map((pg: any) => ({
        ...pg,
        facilities: pg.facilities?.map((f: any) => f.facility) || [],
        pricing: Array.isArray(pg.pricing) ? pg.pricing[0] : pg.pricing,
      }))
      setPgs(formattedPgs)
    }

    // Fetch inquiries for owner's PGs
    const pgIds = pgsData?.map(pg => pg.id) || []
    if (pgIds.length > 0) {
      const { data: inquiriesData } = await supabase
        .from('inquiries')
        .select(`
          *,
          pg:pgs(name),
          user:profiles(full_name, phone)
        `)
        .in('pg_id', pgIds)
        .order('created_at', { ascending: false })

      if (inquiriesData) {
        setInquiries(inquiriesData)
      }
    }

    setLoading(false)
  }

  const stats = [
    {
      title: 'Total PGs',
      value: pgs.length,
      icon: Home,
      color: 'text-indigo-600',
    },
    {
      title: 'Total Capacity',
      value: pgs.reduce((sum, pg) => sum + pg.total_capacity, 0),
      icon: Users,
      color: 'text-pink-600',
    },
    {
      title: 'New Inquiries',
      value: inquiries.filter(i => i.status === 'new').length,
      icon: MessageSquare,
      color: 'text-purple-600',
    },
    {
      title: 'Approved PGs',
      value: pgs.filter(pg => pg.status === 'approved').length,
      icon: Home,
      color: 'text-green-600',
    },
  ]

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-24">
          <div className="animate-pulse space-y-8">
            <div className="h-32 bg-muted rounded-xl" />
            <div className="h-96 bg-muted rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Owner Dashboard</h1>
            <p className="text-muted-foreground">Manage your PG listings and inquiries</p>
          </div>
          <Button
            onClick={() => setShowAddDialog(true)}
            className="gradient-primary text-white"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New PG
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="glass-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                        <p className="text-3xl font-bold">{stat.value}</p>
                      </div>
                      <Icon className={`w-12 h-12 ${stat.color}`} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {/* PG List */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Your PG Listings</CardTitle>
          </CardHeader>
          <CardContent>
            <OwnerPGList pgs={pgs} onUpdate={() => user && fetchData(user.id)} />
          </CardContent>
        </Card>

        {/* Recent Inquiries */}
        {inquiries.length > 0 && (
          <Card className="glass-card mt-8">
            <CardHeader>
              <CardTitle>Recent Inquiries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {inquiries.slice(0, 5).map((inquiry) => (
                  <div
                    key={inquiry.id}
                    className="p-4 rounded-lg bg-white/5 border border-white/10"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{inquiry.user?.full_name}</p>
                        <p className="text-sm text-muted-foreground">{inquiry.pg?.name}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        inquiry.status === 'new' ? 'bg-green-500/20 text-green-500' : 'bg-gray-500/20'
                      }`}>
                        {inquiry.status}
                      </span>
                    </div>
                    <p className="text-sm">{inquiry.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(inquiry.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <AddPGDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSuccess={() => user && fetchData(user.id)}
      />
    </div>
  )
}
