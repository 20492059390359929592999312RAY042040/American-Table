import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function RequireAuth({
  children,
  adminOnly = false,
  featureName = 'this feature',
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
  featureName?: string;
}) {
  const { user, authReady, isAdmin } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 text-center text-sm text-[#716A61]">
        Checking your account…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20">
        <div className="bg-white border border-[#DCD3C4] p-8">
          <p className="text-xs tracking-wider uppercase text-[#716A61] mb-2">Account required</p>
          <h1 className="font-serif text-3xl text-[#1E1B18] mb-3">Sign in to use {featureName}</h1>
          <p className="text-sm text-[#534D45] leading-relaxed mb-6">
            Your saved recipes, collections, meal plans, and grocery lists are stored privately in your account so they remain synced across sessions and devices.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to={`/auth?next=${encodeURIComponent(location.pathname + location.search)}`}
              className="px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] transition-colors"
            >
              Sign In or Register
            </Link>
            <Link
              to="/recipes"
              className="px-5 py-2.5 border border-[#DCD3C4] text-[#1E1B18] text-sm font-medium hover:bg-[#F2EDE4] transition-colors"
            >
              Browse Recipes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20">
        <div className="bg-white border border-[#DCD3C4] p-8">
          <p className="text-xs tracking-wider uppercase text-[#9B2C2C] mb-2">Restricted area</p>
          <h1 className="font-serif text-3xl text-[#1E1B18] mb-3">Moderator access required</h1>
          <p className="text-sm text-[#534D45] leading-relaxed mb-6">
            This moderation queue is only available to verified American Table administrators.
          </p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] transition-colors"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
