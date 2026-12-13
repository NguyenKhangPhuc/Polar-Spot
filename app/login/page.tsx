"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { useRouter, unstable_rethrow } from "next/navigation";
import { useNotification } from "../context/NotificationContext";
import { AUTH_ERROR_CODE } from "../types/enum";
import { login, resendVerificationCode } from "../actions/authentication";
import { LoginForm } from "../types/authentication";
import LoginMainInfoSection from "./components/LoginMainInfo";
import LoginSubInfoSection from "./components/LoginSubInfo";

import BackButton from "../components/BackButton";

const Home = () => {
  const { showNotification } = useNotification();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const router = useRouter();

  // /auth/confirm redirects here when a one-time login link is used, expired or invalid.
  // Read the URL directly so the page does not need a Suspense boundary for useSearchParams.
  // showNotification is recreated on every render, so a ref keeps this to a single run.
  const hasHandledLinkError = useRef(false);
  useEffect(() => {
    if (hasHandledLinkError.current) return;
    hasHandledLinkError.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "link_expired") {
      showNotification("This login link has expired or was already used. Ask for a new one.");
      router.replace("/login");
    }
  }, [showNotification, router]);

  const onSubmit = async (userInfo: LoginForm): Promise<void> => {
    setIsSigningIn(true);
    try {
      const res = await login(userInfo);
      if (res?.error) {
        if (
          res.error === AUTH_ERROR_CODE.EMAIL_NOT_CONFIRMED ||
          res.error === "email_not_confirmed"
        ) {
          try {
            await resendVerificationCode(userInfo.email, window.location.origin);
            showNotification("Please verify your email");
            router.push(`/sign-up/verify-account?email=${userInfo.email}`);
          } catch {
            showNotification("Failed to send verification code");
          }
        } else if (
          res.error === AUTH_ERROR_CODE.INVALID_CREDENTIALS ||
          res.error === "invalid_credentials"
        ) {
          showNotification("Invalid credentials");
        } else {
          showNotification("Failed to login");
        }
        setIsSigningIn(false);
        return;
      }

      // On success the server action redirects to "/"; the button stays disabled until it loads.
    } catch (error) {
      // The redirect rejects this await with a Next.js redirect error; let Next.js handle it.
      unstable_rethrow(error);
      showNotification("Failed to login");
      setIsSigningIn(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-polar-page text-polar-ink font-mono flex items-center justify-center p-4 sm:p-6 lg:p-8 select-none">
      <div className="w-full max-w-md flex flex-col gap-2">
        {/* Top Navigation */}
        <BackButton fallbackHref="/" label="BACK" className="mb-0" />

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
                SIGN IN
              </h1>
            </div>
          </div>

          {/* Form Inputs */}
          <LoginMainInfoSection register={register} errors={errors} />
          <LoginSubInfoSection register={register} errors={errors} />

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={isSigningIn}
            className="mt-2 w-full bg-polar-accent text-polar-on-accent font-mono font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm hover:brightness-110 transition-all cursor-pointer shadow-lg shadow-polar-accent/10 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSigningIn ? "SIGNING IN..." : "SIGN IN"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default Home;