import { createContext, useContext } from 'react'
import { useAuth } from '@runechronicle/api'
import type { AuthState } from '@runechronicle/api'

const AuthContext = createContext<AuthState>({
  session: null,
  profile: null,
  isLoading: true,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth()
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  return useContext(AuthContext)
}
