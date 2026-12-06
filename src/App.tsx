import { Route, Routes } from 'react-router'
import { RequireAuth } from './auth/RequireAuth'
import { SetupRequired } from './components/SetupRequired'
import { isSupabaseConfigured } from './lib/supabase'
import LoginPage from './pages/LoginPage'

export default function App() {
  if (!isSupabaseConfigured) return <SetupRequired />

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route index element={<p className="p-6">Logged in.</p>} />
      </Route>
    </Routes>
  )
}
