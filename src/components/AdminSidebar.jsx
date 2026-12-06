"use client"; 

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from './admin/AdminAuthGate';
import { useUnreadInquiries } from '@/hooks/useUnreadInquiries';

export default function AdminSidebar({ closeSidebar }) {
  const pathname = usePathname();
  const { user, logout } = useAdminAuth();
  const { unreadCount } = useUnreadInquiries();
  const [loggingOut, setLoggingOut] = useState(false);

  // No reset on success: logging out unmounts this sidebar.
  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
  };

  const navItems = [
    { name: 'Dashboard', href: '/admin', icon: 'fa-chart-line' },
    { name: 'Website CMS', href: '/admin/cms', icon: 'fa-globe' },
    { name: 'Manage Projects', href: '/admin/projects', icon: 'fa-diagram-project' },
    { name: 'Manage Events', href: '/admin/events', icon: 'fa-calendar-days' },
    { name: 'Manage Shelters', href: '/admin/shelters', icon: 'fa-house-chimney-user' },
    { name: 'Volunteers', href: '/admin/volunteers', icon: 'fa-hand-holding-heart' },
    { name: 'Donors', href: '/admin/donors', icon: 'fa-hand-holding-dollar' },
    { name: 'Messages', href: '/admin/inquiries', icon: 'fa-message' },
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-2xl h-full font-dm">
      <div className="p-6 border-b border-gray-800 flex justify-between md:justify-center items-center">
        <Image
          src="/helping-hearts.jpeg"
          alt="Helping Hearts"
          width={100}
          height={40}
          className="rounded-md w-auto h-10 object-contain"
        />
        {/* Mobile close button */}
        <button className="md:hidden text-gray-400 hover:text-white text-2xl" onClick={closeSidebar}>
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = item.href === '/admin' 
            ? pathname === '/admin' 
            : pathname.startsWith(item.href);

          return (
            <Link 
              key={item.name} 
              href={item.href}
              onClick={closeSidebar} // Mobile-la click pannathum menu close aagum
              className={`px-4 py-3 rounded-lg transition-all duration-200 flex items-center justify-between ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <div className="flex items-center min-w-0">
                <i className={`fa-solid ${item.icon} w-6 text-lg`}></i> 
                <span className="ml-2 font-medium">{item.name}</span>
              </div>
              {item.href === '/admin/inquiries' && unreadCount > 0 && (
                <span
                  className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full shadow-sm animate-pulse"
                  title={`${unreadCount} unread message${unreadCount === 1 ? '' : 's'}`}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-800 space-y-3">
        {/* Which account is signed in — useful once more than one exists */}
        {user?.email && (
          <p className="px-1 text-xs text-gray-500 truncate" title={user.email}>
            Signed in as <span className="text-gray-300">{user.email}</span>
          </p>
        )}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full bg-gray-800 text-gray-400 hover:text-white hover:bg-red-600 px-4 py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loggingOut ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i> Logging out…
            </>
          ) : (
            <>
              <i className="fa-solid fa-arrow-right-from-bracket"></i> Logout
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
