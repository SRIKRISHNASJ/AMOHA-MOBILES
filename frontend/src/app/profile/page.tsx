'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { HiOutlineUser, HiOutlineMail, HiOutlinePhone, HiOutlineLogout, HiOutlineShoppingBag, HiOutlineHeart, HiOutlineLocationMarker } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth.store';
import { formatDate } from '@/lib/utils';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  if (!isAuthenticated || !user) {
    return (
      <div className="page-container flex flex-col items-center justify-center py-32 text-center">
        <p className="text-5xl">🔐</p>
        <h2 className="mt-4 text-2xl font-bold text-white">Login Required</h2>
        <p className="mt-2 text-sm text-gray-500">Please sign in to view your profile.</p>
        <Link href="/login" className="mt-6 rounded-xl bg-primary-600 px-8 py-3 text-sm font-semibold text-white hover:bg-primary-500">
          Sign In
        </Link>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.push('/');
  };

  const quickLinks = [
    { href: '/orders', icon: HiOutlineShoppingBag, label: 'My Orders', desc: 'Track & manage orders' },
    { href: '/wishlist', icon: HiOutlineHeart, label: 'Wishlist', desc: 'Your saved items' },
  ];

  return (
    <div className="page-container py-6 sm:py-10">
      <h1 className="mb-8 text-2xl font-bold text-white sm:text-3xl">My Profile</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-accent-500 text-2xl font-bold text-white shadow-glow">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">{user.name}</h2>
            <p className="mt-0.5 text-sm text-gray-500">Member since {formatDate(user.createdAt)}</p>

            <div className="mt-6 space-y-3 text-left">
              <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
                <HiOutlineMail className="h-4 w-4 text-primary-400" />
                <span className="text-sm text-gray-300">{user.email}</span>
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
                <HiOutlinePhone className="h-4 w-4 text-primary-400" />
                <span className="text-sm text-gray-300">{user.phone || 'Not provided'}</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-sm font-medium text-red-400 transition-all hover:bg-red-500/20"
            >
              <HiOutlineLogout className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-6 lg:col-span-2">
          {/* Quick Links */}
          <div className="grid gap-3 sm:grid-cols-2">
            {quickLinks.map((link) => (
              <Link key={link.href} href={link.href} className="glass-card-sm group flex items-center gap-4 p-4 transition-all hover:border-primary-500/30 hover:shadow-glow">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 transition-colors group-hover:bg-primary-500/20">
                  <link.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{link.label}</p>
                  <p className="text-xs text-gray-500">{link.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Saved Addresses */}
          <div className="glass-card p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Saved Addresses</h3>
            </div>
            {user.addresses && user.addresses.length > 0 ? (
              <div className="space-y-3">
                {user.addresses.map((addr) => (
                  <div key={addr._id} className="relative rounded-xl border border-white/10 bg-white/5 p-4">
                    {addr.isDefault && (
                      <span className="absolute right-3 top-3 rounded-full bg-primary-500/20 px-2 py-0.5 text-[10px] font-semibold text-primary-400">
                        Default
                      </span>
                    )}
                    <div className="flex items-start gap-3">
                      <HiOutlineLocationMarker className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-400" />
                      <div>
                        <p className="text-sm font-semibold text-white">{addr.fullName}</p>
                        <p className="mt-1 text-xs text-gray-400">
                          {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}<br />
                          {addr.city}, {addr.state} – {addr.pincode}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">{addr.phone}</p>
                        <span className="mt-1 inline-block rounded bg-white/5 px-2 py-0.5 text-[10px] uppercase text-gray-500">
                          {addr.type}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
                <HiOutlineLocationMarker className="mx-auto h-8 w-8 text-gray-600" />
                <p className="mt-2 text-sm text-gray-500">No addresses saved yet.</p>
              </div>
            )}
          </div>

          {/* Account Info */}
          <div className="glass-card p-5 sm:p-6">
            <h3 className="mb-4 text-lg font-bold text-white">Account Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-400">Full Name</label>
                <div className="relative">
                  <HiOutlineUser className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                  <input type="text" defaultValue={user.name} className="glass-input pl-10 py-2.5 text-sm" readOnly />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-400">Email</label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                  <input type="email" defaultValue={user.email} className="glass-input pl-10 py-2.5 text-sm" readOnly />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-400">Phone</label>
                <div className="relative">
                  <HiOutlinePhone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                  <input type="tel" defaultValue={user.phone} className="glass-input pl-10 py-2.5 text-sm" readOnly />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-400">Account Status</label>
                <div className="flex h-[42px] items-center rounded-xl border border-white/10 bg-white/5 px-4">
                  <span className={`text-sm font-medium ${user.isVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {user.isVerified ? '✓ Verified' : '⏳ Pending Verification'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
