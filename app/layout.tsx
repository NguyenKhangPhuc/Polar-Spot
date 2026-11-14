import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Roboto, Montserrat } from "next/font/google";
import "./globals.css";
import NavbarServer from "./components/NavbarServer";
import NavbarSkeleton from "./components/NavbarSkeleton";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import Notification from "./components/Notification";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoaderProvider } from "./context/LoaderContext";
import { NotificationProvider } from "./context/NotificationContext";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "700", "900"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

const SITE_NAME = "Polar Spot";
const SITE_DESCRIPTION =
  "Polar Spot is the official event platform for Polar Bear Pitching in Oulu, Finland. Browse pitching events, follow team presentations and give live feedback, managed by BusinessOulu.";

export const metadata: Metadata = {
  title: {
    default: "Polar Spot | Polar Bear Pitching Events",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Polar Bear Pitching",
    "Polar Spot",
    "BusinessOulu",
    "Oulu",
    "startup pitching",
    "event management",
  ],
  openGraph: {
    title: "Polar Spot | Polar Bear Pitching Events",
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_FI",
  },
  twitter: {
    card: "summary",
    title: "Polar Spot | Polar Bear Pitching Events",
    description: SITE_DESCRIPTION,
  },
};

// Brand dark blue, tints the mobile browser bar (keep in sync with --polar-navy)
export const viewport: Viewport = {
  themeColor: "#00263A",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${roboto.variable} ${montserrat.variable} h-full antialiased font-sans`}
    >
      <body className="min-h-full flex flex-col polar-snow-bg text-polar-ink selection:bg-polar-accent/30 selection:text-polar-accent-text text-base font-sans bg-polar-page">
        <NotificationProvider>
          <LoaderProvider>
            <TooltipProvider>
              {/* Global Backdrop Loader & Top-Right Animated Notification */}
              <Loader />
              <Notification />

              {/* Global Left Navigation Bar */}
              <Suspense fallback={<NavbarSkeleton />}>
                <NavbarServer />
              </Suspense>

              {/* Main Content Area */}
              <div className="flex-1 flex flex-col lg:pl-73 pt-16 lg:pt-0 min-h-screen">
                <main className="flex-1 w-full relative">{children}</main>

                {/* Global Footer */}
                <Footer />
              </div>
            </TooltipProvider>
          </LoaderProvider>
        </NotificationProvider>
      </body>
    </html>
  );
}
