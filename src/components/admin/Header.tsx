'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Menu,
  User,
  LogOut,
  ChevronDown,
  Bell,
  Home,
  ChevronRight,
} from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
  user: {
    username: string
    email?: string
    role?: string
  } | null
}

const pageTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/resources': 'Resources',
  '/admin/posts': 'Blog Posts',
  '/admin/posts/new': 'Create Post',
  '/admin/categories': 'Categories',
  '/admin/settings': 'Settings',
}

export default function Header({ onMenuClick, user }: HeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      })
      router.push('/admin/login')
      router.refresh()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setLoggingOut(false)
    }
  }

  // Get page title from pathname
  const getPageTitle = () => {
    if (!pathname) return 'Dashboard'

    // Check for exact match first
    if (pageTitles[pathname]) {
      return pageTitles[pathname]
    }

    // Check for edit pages
    if (pathname.includes('/admin/posts/edit/')) {
      return 'Edit Post'
    }
    if (pathname.includes('/admin/resources/edit/')) {
      return 'Edit Resource'
    }

    return 'Dashboard'
  }

  // Build breadcrumb items
  const getBreadcrumbs = () => {
    if (!pathname) return []

    const segments = pathname.split('/').filter(Boolean)
    const breadcrumbs: { name: string; href: string }[] = []

    let path = ''
    for (let i = 0; i < segments.length; i++) {
      path += `/${segments[i]}`
      const segment = segments[i]

      // Skip 'admin' as it's the base
      if (segment === 'admin') continue

      // Handle special segments
      if (segment === 'edit' || segment === 'new') {
        breadcrumbs.push({
          name: segment === 'new' ? 'New' : 'Edit',
          href: path,
        })
      } else if (i === segments.length - 1 && (segments[i - 1] === 'edit')) {
        // Skip ID in edit paths
        continue
      } else {
        breadcrumbs.push({
          name: segment.charAt(0).toUpperCase() + segment.slice(1),
          href: path,
        })
      }
    }

    return breadcrumbs
  }

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 lg:px-6">
        {/* Left side - Menu button and breadcrumb */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>

          {/* Breadcrumb / Page title */}
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <Home className="h-4 w-4 text-gray-400" />
            <ChevronRight className="h-4 w-4 text-gray-300" />
            <span className="font-medium text-gray-900">{getPageTitle()}</span>
          </div>

          {/* Mobile title */}
          <h1 className="sm:hidden text-lg font-semibold text-gray-900">
            {getPageTitle()}
          </h1>
        </div>

        {/* Right side - User menu */}
        <div className="flex items-center gap-3">
          {/* Notifications (placeholder) */}
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
            <Bell className="h-5 w-5 text-gray-600" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#a4ba36] rounded-full" />
          </button>

          {/* User dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-[#a4ba36] rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-900">
                  {user?.username || 'Admin'}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.role || 'Administrator'}
                </p>
              </div>
              <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.username || 'Admin'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email || 'admin@nipmo.co.za'}
                  </p>
                </div>

                <div className="py-1">
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4" />
                    {loggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
