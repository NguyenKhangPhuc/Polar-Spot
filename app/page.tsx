import SnowEffect from "./components/home/SnowEffect";
import HeroSection from "./components/home/HeroSection";
import OrganizersSection from "./components/home/OrganizersSection";

export default function Home() {
  return (
    <div className="w-full bg-polar-page text-polar-ink font-montserrat overflow-x-hidden relative min-h-screen">
      {/* Background Falling Snowflakes Animation */}
      <SnowEffect />

      {/* Main Home Sections */}
      <div className="relative z-10">
        <HeroSection />
        <OrganizersSection />
      </div>
    </div>
  );
}
