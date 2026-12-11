"use client";
import { navigateWithToast } from "@/app/_components/AppToaster/flashToast";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  LogIn,
  Mail,
  Star,
  Users,
} from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { LoginSchemaType } from "@/types";
import { loginValidationSchema } from "./loginValidation.schema";
import { FacebookLogo, GoogleLogo } from "../AuthLogos";
import AuthShowcase from "../AuthShowcase";
import Logo from "@/app/_components/Logo/Logo";
import { signIn } from "next-auth/react";
import toast from "react-hot-toast";

const trust = [
  { Icon: Lock, label: "SSL Secured" },
  { Icon: Users, label: "50K+ Users" },
  { Icon: Star, label: "4.9 Rating" },
];

const labelClass = "text-sm font-semibold text-gray-700";
// pl-11 leaves room for the icon inside the input
const inputClass =
  "h-12 rounded-xl border-2 border-gray-200 bg-white pl-11 text-base placeholder:text-gray-500 focus-visible:border-primary-500 focus-visible:ring-primary-500/20 md:text-base";
const inputIconClass =
  "pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-500";
const socialClass =
  "flex h-12 w-full items-center justify-center gap-3 rounded-xl border-2 border-gray-200 font-medium text-gray-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:bg-primary-50";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginSchemaType>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(loginValidationSchema),
  });
  const { handleSubmit, control, formState } = form;

  async function mySubmit(data: LoginSchemaType) {
    try {
      const response = await signIn("login", {
        ...data,
        redirect: false,
      });

      // id: clicking again replaces the toast instead of stacking a new one
      if (!response?.ok) {
        toast.error(response?.error ?? "Incorrect email or password", {
          id: "auth",
        });
        return;
      }

      // Full page load: the layout (Navbar counts) must redraw for the new user
      navigateWithToast("/", { message: "Welcome back! Happy shopping 🛒" });
    } catch {
      toast.error("Something went wrong. Please try again.", { id: "auth" });
    }
  }

  return (
    <main className="py-4">
      {/* Fills the screen under the header: announcement bar + navbar (+ nav rail on xl), 2rem = main padding */}
      <div className="container mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-12 px-4 lg:min-h-[calc(100dvh-5.25rem-2rem)] lg:grid-cols-2">
        <div className="hidden h-full py-4 lg:block">
          <AuthShowcase
            title="Everything you love, one cart away."
            text="Sign in to pick up where you left off: your cart, wishlist and orders are waiting."
          />
        </div>

        <div className="self-center rounded-3xl bg-white p-8 ring-1 ring-gray-200/70 shadow-soft lg:p-12">
          <div className="mb-8 text-center">
            <Logo className="mb-6" />
            <h1 className="mb-2 text-2xl font-bold text-gray-800">
              Welcome Back!
            </h1>
            <p className="text-gray-600">
              Sign in to continue shopping
            </p>
          </div>

          <div className="mb-6 space-y-3">
            <button type="button" className={socialClass}>
              <GoogleLogo />
              Continue with Google
            </button>
            <button type="button" className={socialClass}>
              <FacebookLogo />
              Continue with Facebook
            </button>
          </div>

          <div className="my-6 flex items-center gap-4 text-sm font-medium text-gray-500">
            <span className="h-px flex-1 bg-gray-200" />
            OR CONTINUE WITH EMAIL
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          {/* method="post": if JS hasn't loaded yet, the browser must not put the password in the URL */}
          <form
            method="post"
            onSubmit={handleSubmit(mySubmit)}
            className="space-y-6"
          >
            <Controller
              control={control}
              name="email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor={field.name} className={labelClass}>
                    Email Address
                  </FieldLabel>
                  <div className="relative">
                    <Mail className={inputIconClass} aria-hidden="true" />
                    <Input
                      {...field}
                      id={field.name}
                      type="email"
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter your email"
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor={field.name} className={labelClass}>
                      Password
                    </FieldLabel>
                    <Link
                      href="/forgot-password"
                      className="text-sm font-medium text-primary-600 hover:text-primary-700"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className={inputIconClass} aria-hidden="true" />
                    <Input
                      {...field}
                      id={field.name}
                      type={showPassword ? "text" : "password"}
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className={`${inputClass} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Design only: "remember me" needs the auth setup (NextAuth) first */}
            <label className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                name="rememberMe"
                className="size-4 accent-primary-600"
              />
              Keep me signed in
            </label>

            <button
              type="submit"
              disabled={formState.isSubmitting}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-600 text-lg font-semibold text-white shadow-lg shadow-primary-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-600/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {formState.isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-5 animate-spin"
                    aria-hidden="true"
                  />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn
                    className="size-5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="mt-8 border-t border-gray-100 pt-6 text-center text-gray-600">
            New to Vendora?
            <Link
              href="/signup"
              className="ms-2 font-semibold text-primary-600 hover:text-primary-700"
            >
              Create an account
            </Link>
          </p>

          <ul className="mt-6 flex items-center justify-center gap-6 text-xs text-gray-500">
            {trust.map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-1">
                <Icon className="size-3" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
