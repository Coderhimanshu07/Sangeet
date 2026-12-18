"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { MobileMenuOverlay } from "./MobileMenuOverlay";
import { BottomPlayer } from "./BottomPlayer";
import { Footer } from "./Footer";
import { PlayerProvider } from "@/context/PlayerContext";
import { PlaylistProvider } from "@/context/PlaylistContext";
import { ToastProvider } from "./Toast";
import { Menu, User, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { SearchBar } from "./SearchBar";

const AUTH_PAGES = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
]);

const PUBLIC_PATHS = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/privacy",
  "/terms",
  "/contact",
]);

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublicPath = PUBLIC_PATHS.has(pathname);
  const isAuthPage = AUTH_PAGES.has(pathname);

  useEffect(() => {
    if (!loading && !user && !isPublicPath) {
      router.replace("/login");
    }
  }, [loading, user, isPublicPath, router]);

  useEffect(() => {
    if (!loading && user && isAuthPage) {
      router.replace("/");
    }
  }, [loading, user, isAuthPage, router]);

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    await signOut();
  };

  return (
    <PlayerProvider>
      <PlaylistProvider>
        <ToastProvider>
      <div className="relative flex h-[100dvh] w-full overflow-hidden bg-bg-base text-text-base selection:bg-brand selection:text-white">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex w-64 flex-col bg-bg-base border-r border-bg-elevated p-6 z-20">
          <Sidebar />
        </div>

        {/* Mobile Menu Overlay */}
        <MobileMenuOverlay 
          isOpen={isMobileMenuOpen} 
          onClose={() => setIsMobileMenuOpen(false)} 
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 relative">
          {/* Topbar / Mobile Header */}
          <header className="h-16 flex items-center justify-between px-4 md:px-8 bg-bg-base/80 backdrop-blur-md sticky top-0 z-10">
            <div className="flex items-center md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 text-text-subdued hover:text-white transition-colors"
                aria-label="Open Menu"
              >
                <Menu size={24} />
              </button>
            </div>

            {/* Search Area */}
            <div className="ml-4 flex-1 max-w-md md:ml-0">
              <SearchBar />
            </div>

            <div className="flex items-center ml-4 gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="hidden md:block text-xs font-medium text-text-subdued truncate max-w-[100px]">
                    {user.user_metadata?.full_name || user.email}
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center hover:bg-bg-highlight hover:text-red-500 transition-colors"
                    title="Logout"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => router.push("/login")}
                  className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center hover:bg-bg-highlight transition-colors"
                  title="Login"
                >
                  <User size={16} />
                </button>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto pb-28 scrollbar-hide px-4 md:px-8 pt-4 flex flex-col">
            <div className="flex-1">
              {children}
            </div>
            <Footer />
          </main>
        </div>
        
        {/* Bottom Player (keep mounted while logged in so playback doesn't stop on navigation) */}
        {user && !isAuthPage && (
          <div className="absolute bottom-0 left-0 right-0 z-50">
            <BottomPlayer />
          </div>
        )}
      </div>
        </ToastProvider>
      </PlaylistProvider>
    </PlayerProvider>
  );
}
