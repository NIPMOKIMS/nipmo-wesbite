'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  User,
  Lock,
  Monitor,
  Database,
  FileText,
  Newspaper,
  Clock,
  Check,
  X,
  Loader2,
  AlertTriangle,
  LogOut,
  Eye,
  EyeOff,
  Shield,
  RefreshCw,
} from 'lucide-react'

interface Session {
  id: string
  device: string
  browser: string
  location: string
  lastActive: string
  isCurrent: boolean
}

interface QuickInfo {
  databaseStatus: 'connected' | 'disconnected'
  totalResources: number
  totalPosts: number
  lastLogin: string
}

interface ProfileData {
  name: string
  email: string
}

interface PasswordData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

// Mock data
const mockSessions: Session[] = [
  {
    id: '1',
    device: 'MacBook Pro',
    browser: 'Chrome 120',
    location: 'Pretoria, South Africa',
    lastActive: '2024-01-15T14:30:00',
    isCurrent: true,
  },
  {
    id: '2',
    device: 'iPhone 15',
    browser: 'Safari',
    location: 'Johannesburg, South Africa',
    lastActive: '2024-01-14T09:15:00',
    isCurrent: false,
  },
  {
    id: '3',
    device: 'Windows PC',
    browser: 'Firefox 121',
    location: 'Cape Town, South Africa',
    lastActive: '2024-01-13T16:45:00',
    isCurrent: false,
  },
]

const mockQuickInfo: QuickInfo = {
  databaseStatus: 'connected',
  totalResources: 42,
  totalPosts: 156,
  lastLogin: '2024-01-15T14:30:00',
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [sessions, setSessions] = useState<Session[]>([])
  const [quickInfo, setQuickInfo] = useState<QuickInfo | null>(null)

  // Profile state
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    email: '',
  })
  const [isProfileSaving, setIsProfileSaving] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState('')
  const [profileError, setProfileError] = useState('')

  // Password state
  const [passwordData, setPasswordData] = useState<PasswordData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [isPasswordSaving, setIsPasswordSaving] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Session state
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [sessionSuccess, setSessionSuccess] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      // In production, these would be actual API calls
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Simulate fetching user profile
      setProfileData({
        name: 'Admin User',
        email: 'admin@nipmo.gov.za',
      })

      setSessions(mockSessions)
      setQuickInfo(mockQuickInfo)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!profileData.name.trim() || !profileData.email.trim()) {
      setProfileError('All fields are required')
      return
    }

    setIsProfileSaving(true)
    setProfileError('')

    try {
      // In production: await fetch('/api/admin/settings/profile', { method: 'PUT', body: JSON.stringify(profileData) })
      await new Promise((resolve) => setTimeout(resolve, 500))
      setProfileSuccess('Profile updated successfully')
      setTimeout(() => setProfileSuccess(''), 3000)
    } catch (error) {
      setProfileError('Failed to update profile')
    } finally {
      setIsProfileSaving(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError('')

    // Validation
    if (!passwordData.currentPassword) {
      setPasswordError('Current password is required')
      return
    }

    if (!passwordData.newPassword) {
      setPasswordError('New password is required')
      return
    }

    if (passwordData.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordError('New password must be different from current password')
      return
    }

    setIsPasswordSaving(true)

    try {
      // In production: await fetch('/api/admin/settings/password', { method: 'POST', body: JSON.stringify(passwordData) })
      await new Promise((resolve) => setTimeout(resolve, 500))
      setPasswordSuccess('Password updated successfully')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      setTimeout(() => setPasswordSuccess(''), 3000)
    } catch (error) {
      setPasswordError('Failed to update password')
    } finally {
      setIsPasswordSaving(false)
    }
  }

  const handleLogoutAllSessions = async () => {
    setIsLoggingOut(true)
    try {
      // In production: await fetch('/api/admin/settings/sessions/logout-all', { method: 'POST' })
      await new Promise((resolve) => setTimeout(resolve, 500))
      setSessions((prev) => prev.filter((s) => s.isCurrent))
      setSessionSuccess('All other sessions have been logged out')
      setTimeout(() => setSessionSuccess(''), 3000)
    } catch (error) {
      console.error('Error logging out sessions:', error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} minutes ago`
    if (diffHours < 24) return `${diffHours} hours ago`
    return `${diffDays} days ago`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#a4ba36] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-[#a4ba36]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Admin Profile</h2>
                  <p className="text-sm text-gray-500">Update your account information</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="p-6 space-y-4">
              {profileSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <p className="text-sm text-green-700">{profileSuccess}</p>
                </div>
              )}

              {profileError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <p className="text-sm text-red-600">{profileError}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) =>
                    setProfileData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="bg-[#a4ba36] hover:bg-[#93a730] text-white"
                  disabled={isProfileSaving}
                >
                  {isProfileSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Update Profile'
                  )}
                </Button>
              </div>
            </form>
          </div>

          {/* Password Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center">
                  <Lock className="w-5 h-5 text-[#a4ba36]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
                  <p className="text-sm text-gray-500">Ensure your account is secure</p>
                </div>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              {passwordSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <p className="text-sm text-green-700">{passwordSuccess}</p>
                </div>
              )}

              {passwordError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <p className="text-sm text-red-600">{passwordError}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Must be at least 8 characters
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#a4ba36]/20 focus:border-[#a4ba36] outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="bg-[#a4ba36] hover:bg-[#93a730] text-white"
                  disabled={isPasswordSaving}
                >
                  {isPasswordSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </div>
            </form>
          </div>

          {/* Session Management */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center">
                    <Monitor className="w-5 h-5 text-[#a4ba36]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Session Management
                    </h2>
                    <p className="text-sm text-gray-500">
                      Manage your active sessions
                    </p>
                  </div>
                </div>
                {sessions.filter((s) => !s.isCurrent).length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogoutAllSessions}
                    disabled={isLoggingOut}
                    className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                  >
                    {isLoggingOut ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Logging out...
                      </>
                    ) : (
                      <>
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout All Others
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            <div className="p-6">
              {sessionSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2 mb-4">
                  <Check className="w-4 h-4 text-green-500" />
                  <p className="text-sm text-green-700">{sessionSuccess}</p>
                </div>
              )}

              <div className="space-y-4">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className={cn(
                      'flex items-center justify-between p-4 rounded-lg border',
                      session.isCurrent
                        ? 'bg-[#a4ba36]/5 border-[#a4ba36]/20'
                        : 'bg-gray-50 border-gray-200'
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={cn(
                          'w-10 h-10 rounded-lg flex items-center justify-center',
                          session.isCurrent ? 'bg-[#a4ba36]/10' : 'bg-gray-200'
                        )}
                      >
                        <Monitor
                          className={cn(
                            'w-5 h-5',
                            session.isCurrent ? 'text-[#a4ba36]' : 'text-gray-500'
                          )}
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">
                            {session.device}
                          </span>
                          {session.isCurrent && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[#a4ba36] text-white">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {session.browser} • {session.location}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {getRelativeTime(session.lastActive)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDateTime(session.lastActive)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Quick Info */}
        <div className="space-y-6">
          {/* Quick Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#a4ba36]/10 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-[#a4ba36]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Quick Info</h2>
                  <p className="text-sm text-gray-500">System overview</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Database Status */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    Database Status
                  </span>
                </div>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                    quickInfo?.databaseStatus === 'connected'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  )}
                >
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      quickInfo?.databaseStatus === 'connected'
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    )}
                  />
                  {quickInfo?.databaseStatus === 'connected'
                    ? 'Connected'
                    : 'Disconnected'}
                </span>
              </div>

              {/* Total Resources */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    Total Resources
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900">
                  {quickInfo?.totalResources || 0}
                </span>
              </div>

              {/* Total Posts */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Newspaper className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    Total Posts
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900">
                  {quickInfo?.totalPosts || 0}
                </span>
              </div>

              {/* Last Login */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    Last Login
                  </span>
                </div>
                <span className="text-sm text-gray-600">
                  {quickInfo?.lastLogin
                    ? getRelativeTime(quickInfo.lastLogin)
                    : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Refresh Data */}
          <Button
            variant="outline"
            className="w-full"
            onClick={fetchData}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>
    </div>
  )
}
