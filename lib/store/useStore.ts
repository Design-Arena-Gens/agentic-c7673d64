import { create } from 'zustand'
import { Profile, Room } from '@/lib/types/database.types'

interface StoreState {
  user: Profile | null
  setUser: (user: Profile | null) => void
  rooms: Room[]
  updateRoom: (roomId: string, updates: Partial<Room>) => void
  setRooms: (rooms: Room[]) => void
  isDarkMode: boolean
  toggleDarkMode: () => void
}

export const useStore = create<StoreState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  rooms: [],
  updateRoom: (roomId, updates) =>
    set((state) => ({
      rooms: state.rooms.map((room) =>
        room.id === roomId ? { ...room, ...updates } : room
      ),
    })),
  setRooms: (rooms) => set({ rooms }),
  isDarkMode: false,
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
}))
