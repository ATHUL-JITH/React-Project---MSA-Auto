import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { supabase } from './lib/supabaseClient'
import Login from './pages/Login'
import Home from './pages/Home'
import Orders from './pages/Orders'
import Cart from './pages/Cart'
import AddProduct from './pages/admin/AddProduct'
import AdminDashboard from './pages/admin/AdminDashboard'
import CategoryManager from './pages/admin/CategoryManager'
import Profile from './pages/Profile'
import Wishlist from './pages/Wishlist'
import AdminOrders from './pages/admin/AdminOrders'
import ManageInventory from './pages/admin/ManageInventory'
import EditProduct from './pages/admin/EditProduct'

// Protected Route Component
const ProtectedRoute = ({ session, children }) => {
  if (!session) {
    return <Navigate to="/login" replace />
  }
  return children
}

// Admin Route (Strict Check)
const AdminRoute = ({ session, children }) => {
  if (!session) {
    return <Navigate to="/login" replace />
  }

  // Strict Admin Check
  // Note: Since we map "admin" -> "admin@msa.com" in Login.jsx
  if (session.user.email !== "admin@msa.com") {
    // If user is not admin, redirect to home
    return <Navigate to="/" replace />
  }

  return children
}

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
  }

  return (
    <Routes>
      <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />

      <Route path="/" element={
        <ProtectedRoute session={session}>
          <Home session={session} />
        </ProtectedRoute>
      } />

      <Route path="/orders" element={
        <ProtectedRoute session={session}>
          <Orders />
        </ProtectedRoute>
      } />

      <Route path="/cart" element={
        <ProtectedRoute session={session}>
          <Cart />
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute session={session}>
          <Profile />
        </ProtectedRoute>
      } />

      <Route path="/wishlist" element={
        <ProtectedRoute session={session}>
          <Wishlist />
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <AdminRoute session={session}>
          <AdminDashboard />
        </AdminRoute>
      } />

      <Route path="/admin/products/add" element={
        <AdminRoute session={session}>
          <AddProduct />
        </AdminRoute>
      } />

      <Route path="/admin/categories" element={
        <AdminRoute session={session}>
          <CategoryManager />
        </AdminRoute>
      } />

      <Route path="/admin/orders" element={
        <AdminRoute session={session}>
          <AdminOrders />
        </AdminRoute>
      } />

      <Route path="/admin/inventory" element={
        <AdminRoute session={session}>
          <ManageInventory />
        </AdminRoute>
      } />

      <Route path="/admin/products/edit/:id" element={
        <AdminRoute session={session}>
          <EditProduct />
        </AdminRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}