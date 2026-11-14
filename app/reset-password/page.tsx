import ResetPasswordClient from "./ResetPasswordClient";
import BackButton from "@/app/components/BackButton";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Home({ searchParams }: PageProps) {
  const resolveSearchParams = await searchParams;
  const userEmail = (resolveSearchParams.email as string) || "";

  return (
    <div className="w-full min-h-screen bg-polar-page text-polar-ink font-mono flex items-center justify-center p-4 sm:p-6 lg:p-8 select-none">
      <div className="w-full max-w-md flex flex-col gap-2">
        <BackButton fallbackHref="/login" label="BACK" className="mb-0" />
        <ResetPasswordClient email={userEmail} />
      </div>
    </div>
  );
}
