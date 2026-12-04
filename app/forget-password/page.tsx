"use client";

import React from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { createClient } from "../utils/supabase/client";
import { useNotification } from "../context/NotificationContext";
import { useLoader } from "../context/LoaderContext";
import { LoginForm } from "../types/authentication";
import BackButton from "../components/BackButton";

const Home = () => {
  const { showNotification } = useNotification();
  const supabase = createClient();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();
  const { setIsOpenLoader } = useLoader();

  const onSubmit = async (userInfo: LoginForm): Promise<void> => {
    setIsOpenLoader(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(userInfo.email);
      if (error) {
        throw new Error("Failed to send the verification code");
      }
      showNotification("Send OTP code successfully");
      setIsOpenLoader(false);
      router.push(`/reset-password?email=${userInfo.email}`);
    } catch (error) {
      if (error instanceof Error) {
        showNotification(error.message);
      }
      setIsOpenLoader(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-polar-page text-polar-ink font-mono flex items-center justify-center p-4 sm:p-6 lg:p-8 select-none">
      <div className="w-full max-w-md flex flex-col gap-2">
        {/* Back Button */}
        <BackButton fallbackHref="/login" label="BACK" className="mb-0" />

        {/* Auth Form Container Card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-polar-surface border border-polar-ink/20 rounded-sm p-6 sm:p-8 shadow-2xl flex flex-col gap-5 w-full"
        >
          {/* Header Title & Brand Logo */}
          <div className="flex flex-col items-center text-center gap-3 border-b border-polar-ink/20 pb-5">
            <div className="w-12 h-12 rounded-sm bg-polar-page border border-polar-ink/25 p-2 flex items-center justify-center shadow-lg">
              <Image
                src="/whitebg_polarbear-logo.png"
                alt="Polar Bear Pitching Logo"
                width={36}
                height={36}
                style={{ width: "auto", height: "auto" }}
                className="object-contain"
              />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-[3px] h-3 bg-polar-accent" />
              <h1 className="text-2xl sm:text-3xl font-extrabold text-polar-ink tracking-tight uppercase leading-tight font-mono">
                FORGOT PASSWORD
              </h1>
            </div>
          </div>

          {/* Email Address Input */}
          <div className="flex flex-col">
            <label className="text-[10px] font-mono font-bold text-polar-subtle uppercase tracking-widest mb-1.5 flex items-center justify-between select-none">
              <span>ACCOUNT EMAIL</span>
              <span className="text-polar-accent-text">*</span>
            </label>
            <div className="relative flex items-center w-full bg-polar-page border border-polar-ink/20 rounded-sm focus-within:border-polar-accent/50 transition-all text-polar-ink">
              <span className="pl-3.5 text-polar-subtle flex items-center shrink-0">
                <svg className="w-4 h-4 text-polar-accent-text" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Enter your registered email"
                className="w-full bg-transparent text-polar-ink placeholder-polar-subtle/40 text-xs p-3.5 outline-none border-none font-mono"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid Email Format",
                  },
                })}
              />
            </div>
            {errors.email && (
              <p className="text-red-600 text-[10px] font-mono font-medium mt-1 uppercase tracking-wider">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Primary Submit Button */}
          <button
            type="submit"
            className="mt-2 w-full bg-polar-accent text-polar-on-accent font-mono font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm hover:brightness-110 transition-all cursor-pointer shadow-lg shadow-polar-accent/10"
          >
            SEND OTP
          </button>

        </form>
      </div>
    </div>
  );
};

export default Home;