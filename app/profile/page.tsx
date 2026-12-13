import { redirect } from "next/navigation";
import { getCachedUser, getCachedProfileById } from "@/app/utils/cached-queries";
import BackButton from "@/app/components/BackButton";
import { tw } from "@/app/constants/design-tokens";
import ProfileClient from "./ProfileClient";

export const metadata = {
  title: "My Profile",
  description: "View and edit your Polar Spot profile.",
};

export default async function ProfilePage() {
  const { data } = await getCachedUser();
  const user = data?.user ?? null;

  // proxy.ts already redirects logged-out visitors; this keeps the page safe on its own.
  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await getCachedProfileById(user.id);

  if (error || !profile) {
    return (
      <div className={`w-full min-h-screen ${tw.bg.main} ${tw.text.primary} font-mono py-24 px-4 md:px-16 flex flex-col items-center justify-center select-none`}>
        <div className={`${tw.bg.surfacePanel} ${tw.radius.card} p-8 sm:p-12 max-w-lg w-full text-center space-y-6`}>
          <div className="space-y-2">
            <h2 className={`text-2xl font-extrabold ${tw.text.primary} tracking-tight`}>
              Failed to Load Profile
            </h2>
            <p className={`text-xs ${tw.text.muted} leading-relaxed`}>
              {error || "Your profile record could not be found."}
            </p>
          </div>
          <div className="pt-2 flex justify-center">
            <BackButton fallbackHref="/" label="BACK" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full min-h-screen ${tw.bg.main} ${tw.text.primary} font-mono px-4 md:px-16 py-24`}>
      <div className="max-w-3xl mx-auto flex flex-col">
        <ProfileClient initialProfile={profile} />
      </div>
    </div>
  );
}
