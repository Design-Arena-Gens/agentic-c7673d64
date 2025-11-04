'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Home, Users, CheckCircle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Navbar } from '@/components/Navbar'
import { createClient } from '@/lib/supabase/client'
import { useStore } from '@/lib/store/useStore'
import { PG, Profile } from '@/lib/types/database.types'
import { ApprovalQueue } from '@/components/admin/ApprovalQueue'
import { UserManagement } from '@/components/admin/UserManagement'
import { toast } from 'sonner'

export default function AdminDashboard() {
  const router = useRouter()
  const { user, setUser } = useStore()
  const [pgs, setPgs] = useState<PG[]>([])
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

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

    if (!profile || profile.role !== 'admin') {
      toast.error('Access denied')
      router.push('/')
      return
    }

    setUser(profile)
    fetchData()
  }

  const fetchData = async () => {
    const supabase = createClient()

    // Fetch all PGs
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
      .order('created_at', { ascending: false })

    if (pgsData) {
      const formattedPgs = pgsData.map((pg: any) => ({
        ...pg,
        facilities: pg.facilities?.map((f: any) => f.facility) || [],
        pricing: Array.isArray(pg.pricing) ? pg.pricing[0] : pg.pricing,
      }))
      setPgs(formattedPgs)
    }

    // Fetch all users
    const { data: usersData } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (usersData) {
      setUsers(usersData)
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
      title: 'Total Users',
      value: users.length,
      icon: Users,
      color: 'text-pink-600',
    },
    {
      title: 'Pending Approvals',
      value: pgs.filter(pg => pg.status === 'pending').length,
      icon: CheckCircle,
      color: 'text-yellow-600',
    },
    {
      title: 'Approved PGs',
      value: pgs.filter(pg => pg.status === 'approved').length,
      icon: CheckCircle,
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage PG listings and users</p>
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

        {/* Management Tabs */}
        <Card className="glass-card">
          <CardContent className="p-6">
            <Tabs defaultValue="approvals">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="approvals">PG Approvals</TabsTrigger>
                <TabsTrigger value="users">User Management</TabsTrigger>
              </TabsList>

              <TabsContent value="approvals" className="mt-6">
                <ApprovalQueue pgs={pgs} onUpdate={fetchData} />
              </TabsContent>

              <TabsContent value="users" className="mt-6">
                <UserManagement users={users} onUpdate={fetchData} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
