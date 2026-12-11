import type { Metadata } from "next";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import ForgotPasswordFlow from "./ForgotPasswordFlow";

export const metadata: Metadata = { title: "Forgot Password | Vendora" };

const badges = [
  { Icon: Mail, label: "Email Verification" },
  { Icon: ShieldCheck, label: "Secure Reset" },
  { Icon: Lock, label: "Encrypted" },
];

const ForgotPasswordPage = () => {
  return (
    <main className="py-4">
      {/* Same full-height two-column layout as the login page */}
      <div className="container mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 lg:min-h-[calc(100dvh-5.25rem-2rem)] lg:grid-cols-2">
        {/* Illustration (Figma): lock tile with an envelope and a shield floating around it */}
        <div className="hidden space-y-6 text-center lg:block">
          <div className="relative flex h-96 items-center justify-center overflow-hidden rounded-3xl bg-linear-to-br from-primary-50 via-white to-iris-50 ring-1 ring-gray-200/70">
            <span
              aria-hidden="true"
              className="absolute top-8 left-8 size-24 rounded-full bg-primary-100/60"
            />
            <span
              aria-hidden="true"
              className="absolute top-14 right-20 size-16 rounded-full bg-primary-100/60"
            />
            <span
              aria-hidden="true"
              className="absolute right-6 bottom-6 size-36 rounded-full bg-primary-100/50"
            />

            <div className="relative">
              <span className="flex size-28 items-center justify-center rounded-3xl bg-white shadow-xl">
                <span className="flex size-20 items-center justify-center rounded-2xl bg-primary-100 text-primary-600">
                  <Lock className="size-9" aria-hidden="true" />
                </span>
              </span>
              <span className="absolute top-2 -left-20 flex size-14 -rotate-12 items-center justify-center rounded-2xl bg-white text-primary-600 shadow-lg motion-safe:animate-float animation-duration:[5s]">
                <Mail className="size-6" aria-hidden="true" />
              </span>
              <span className="absolute top-4 -right-20 flex size-14 rotate-12 items-center justify-center rounded-2xl bg-white text-primary-600 shadow-lg motion-safe:animate-float [animation-delay:1.5s] animation-duration:[6s]">
                <ShieldCheck className="size-6" aria-hidden="true" />
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-8 left-1/2 flex -translate-x-1/2 gap-2"
              >
                {[0, 200, 400].map((delay) => (
                  <span
                    key={delay}
                    style={{ animationDelay: `${delay}ms` }}
                    className="size-2.5 rounded-full bg-primary-500 motion-safe:animate-bounce"
                  />
                ))}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-gray-800">
              Reset Your Password
            </h2>
            <p className="text-lg text-gray-600">
              Don&apos;t worry, it happens to the best of us. We&apos;ll help
              you get back into your account in no time.
            </p>
            <ul className="flex items-center justify-center gap-8 text-sm text-gray-500">
              {badges.map(({ Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon
                    className="size-4 text-primary-600"
                    aria-hidden="true"
                  />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ForgotPasswordFlow />
      </div>
    </main>
  );
};

export default ForgotPasswordPage;
