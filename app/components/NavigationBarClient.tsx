"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { signout } from "@/app/actions/authentication";
import { useNotification } from "@/app/context/NotificationContext";
import { useLoader } from "@/app/context/LoaderContext";

interface NavItem {
  title: string;
  link: string;
  icon: (props: { className?: string }) => React.ReactNode;
}

interface NavCategory {
  category: string;
  items: NavItem[];
}

const baseCategory: NavCategory = {
  category: "Navigation",
  items: [
    {
      title: "Home",
      link: "/",
      icon: ({ className }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      title: "About",
      link: "/about",
      icon: ({ className }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Terms & Conditions",
      link: "/terms-and-conditions",
      icon: ({ className }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      title: "Privacy Policy",
      link: "/privacy-policy",
      icon: ({ className }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      title: "Events",
      link: "/events",
      icon: ({ className }) => (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
  ],
};

const eventsManagementItem: NavItem = {
  title: "Events Management",
  link: "/events-management",
  icon: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

const groupsManagementItem: NavItem = {
  title: "Groups Management",
  link: "/groups-management",
  icon: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
};

const userManagementItem: NavItem = {
  title: "User Management",
  link: "/users-management",
  icon: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 100 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
};

const feedbacksManagementItem: NavItem = {
  title: "Feedbacks Management",
  link: "/feedbacks-management",
  icon: ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
    </svg>
  ),
};

interface NavigationBarClientProps {
  user?: User | null;
  isAdmin?: boolean;
  isJudge?: boolean;
}

export default function NavigationBarClient({
  user,
  isAdmin = false,
  isJudge = false,
}: NavigationBarClientProps) {
  const pathname = usePathname();
  const { showNotification } = useNotification();
  const { setIsOpenLoader } = useLoader();

  const handleLogout = async (): Promise<void> => {
    setIsOpenLoader(true);
    try {
      await signout();
    } catch (error) {
      setIsOpenLoader(false);
      if (error instanceof Error && error.message !== "NEXT_REDIRECT") {
        showNotification(error.message);
      }
    }
  };

  const managementItems: NavItem[] = [];
  if (isAdmin || isJudge) {
    managementItems.push(eventsManagementItem, feedbacksManagementItem);
  }
  if (isAdmin) {
    managementItems.push(groupsManagementItem, userManagementItem);
  }

  const categories: NavCategory[] = [baseCategory];
  if (managementItems.length > 0) {
    categories.push({
      category: isAdmin ? "Administration" : "Management",
      items: managementItems,
    });
  }

  const authLabel = user
    ? isAdmin
      ? "Auth: ADMIN"
      : isJudge
        ? "Auth: JUDGE"
        : "Auth: USER"
    : "Auth: Offline";

  return (
    <aside className="hidden lg:flex lg:flex-col fixed top-0 left-0 bottom-0 w-73 bg-polar-surface/95 backdrop-blur-xl border-r border-polar-line z-40 p-6 overflow-y-auto font-montserrat select-none">
      {/* Brand Logo & Name */}
      <div className="mb-8 flex flex-col justify-start pb-6 border-b border-polar-ink/10">
        <Link href="/" className="flex items-center gap-3.5 group">
          <div className="relative w-11 h-11 rounded-sm bg-polar-surface p-1.5 border border-polar-line/50 flex items-center justify-center shrink-0 group-hover:border-polar-accent/50 transition-colors shadow-sm">
            <Image
              src="/whitebg_polarbear-logo.png"
              alt="Polar Bear Pitching Logo"
              width={34}
              height={34}
              style={{ width: "auto", height: "auto" }}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-polar-ink font-montserrat leading-tight group-hover:text-polar-accent-text transition-colors">
              POLAR SPOT
            </span>
            <span className="text-[10px] font-mono text-polar-accent-text uppercase tracking-wider">
              Polar Bear Pitching
            </span>
          </div>
        </Link>
      </div>

      {/* Categorized Navigation Sections */}
      <nav className="flex flex-col gap-6 flex-1">
        {categories.map((category) => (
          <div key={`category-${category.category}`} className="flex flex-col gap-2">
            <div className="text-xs font-mono text-polar-subtle/60 uppercase tracking-widest px-4 select-none font-bold">
              {category.category}
            </div>
            <div className="flex flex-col gap-1.5">
              {category.items.map((item) => {
                const isActive = pathname === item.link;
                const Icon = item.icon;
                return (
                  <Link
                    key={`item-${item.title}`}
                    href={item.link}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-sm transition-all font-semibold text-[15px] group ${isActive
                      ? "text-polar-accent-text bg-polar-accent/5 border-r-2 border-polar-accent"
                      : "text-polar-muted hover:text-polar-accent-text hover:bg-polar-accent/5"
                      }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${isActive ? "text-polar-accent-text" : "text-polar-subtle group-hover:text-polar-accent-text"
                        }`}
                    />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Auth Navigation Action Section */}
      <div className="mt-auto pt-6 border-t border-polar-ink/10 flex flex-col gap-4">
        {user ? (
          <button
            onClick={handleLogout}
            type="button"
            className="w-full bg-red-500/10 text-red-600 border border-red-500/20 px-4 py-2.5 rounded-sm font-semibold text-xs hover:bg-red-500 hover:text-white transition-all uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer font-montserrat"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Sign Out</span>
          </button>
        ) : (
          <div className="flex flex-col gap-2 w-full">
            <Link
              href="/login"
              className="w-full bg-polar-accent text-polar-on-accent px-4 py-2.5 rounded-sm font-bold text-xs hover:brightness-110 transition-all uppercase tracking-widest flex items-center justify-center gap-2 text-center font-montserrat shadow-md shadow-polar-accent/15"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              <span>Sign In</span>
            </Link>
            <Link
              href="/sign-up"
              className="w-full bg-polar-surface-hover text-polar-ink border border-polar-ink/15 hover:bg-polar-line-strong hover:border-polar-accent/30 px-4 py-2.5 rounded-sm font-bold text-xs transition-all uppercase tracking-widest flex items-center justify-center gap-2 text-center font-montserrat"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>Sign Up</span>
            </Link>
          </div>
        )}

        {/* System Auth Status Indicator */}
        <div className="flex items-center gap-2.5 text-[10px] font-mono text-polar-subtle select-none pt-1">
          <div className={`w-2 h-2 rounded-full animate-pulse ${user ? "bg-polar-accent" : "bg-red-500"}`} />
          <span>{authLabel}</span>
        </div>
      </div>
    </aside>
  );
}
