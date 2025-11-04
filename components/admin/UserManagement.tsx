'use client'

import { Badge } from '@/components/ui/badge'
import { Profile } from '@/lib/types/database.types'

interface UserManagementProps {
  users: Profile[]
  onUpdate: () => void
}

export function UserManagement({ users }: UserManagementProps) {
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin':
        return 'destructive'
      case 'owner':
        return 'default'
      default:
        return 'secondary'
    }
  }

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div
          key={user.id}
          className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
        >
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-bold">{user.full_name}</h3>
              <Badge variant={getRoleBadgeVariant(user.role)}>
                {user.role}
              </Badge>
            </div>
            {user.phone && (
              <p className="text-sm text-muted-foreground">Phone: {user.phone}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Joined: {new Date(user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
