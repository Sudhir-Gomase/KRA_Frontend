import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
    id: string
    email: string
    firstName: string
    lastName: string
    avatar?: string
    roles: string[]
    company?: any
    employee?: any
}

interface AuthState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
    setAuth: (user: User, token: string) => void
    clearAuth: () => void
    updateUser: (user: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            setAuth: (user, token) => {
                localStorage.setItem('token', token)
                set({ user, token, isAuthenticated: true })
            },
            clearAuth: () => {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                set({ user: null, token: null, isAuthenticated: false })
            },
            updateUser: (userData) => set((state) => ({
                user: state.user ? { ...state.user, ...userData } : null
            })),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
)

interface AppState {
    sidebarOpen: boolean
    activeCycleId: string | null
    toggleSidebar: () => void
    setSidebarOpen: (open: boolean) => void
    setActiveCycleId: (id: string | null) => void
}

export const useAppStore = create<AppState>()((set) => ({
    sidebarOpen: true,
    activeCycleId: null,
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setSidebarOpen: (open) => set({ sidebarOpen: open }),
    setActiveCycleId: (id) => set({ activeCycleId: id }),
}))
