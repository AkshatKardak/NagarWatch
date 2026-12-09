import type { ComponentProps } from "react";
import type { SignIn } from "@clerk/nextjs";

type ClerkAppearance = ComponentProps<typeof SignIn>["appearance"];

export const authAppearance: ClerkAppearance = {
  variables: {
    colorBackground: "#FFFFFF",
    colorText: "#1F2937",
    colorTextSecondary: "#4B5563",
    colorInputBackground: "#FFFFFF",
    colorInputText: "#1F2937",
    colorPrimary: "#D95D0F",
    colorDanger: "#DC2626",
    borderRadius: "8px",
    fontFamily: "inherit",
    fontSize: "14px",
  },
  elements: {
    rootBox: "!w-full !max-w-none !mx-0",
    cardBox: "!w-full !max-w-none !mx-0 !shadow-none !border-0 !bg-transparent !p-0",
    card: "!w-full !max-w-none !mx-0 !shadow-none !border-0 !bg-transparent !text-left",
    main: "!w-full",
    header: "!hidden",
    headerTitle: "!hidden",
    headerSubtitle: "!hidden",
    footer: "!hidden",
    footerAction: "!hidden",
    footerActionText: "!hidden",
    footerActionLink: "!hidden",
    form: "!w-full !gap-3.5 !p-0",
    formContainer: "!w-full !gap-3.5",
    socialButtons: "!w-full",
    dividerRow: "!w-full",
    formField: "!w-full",
    formFieldRow: "!gap-1.5",
    formFieldLabel: "!text-[11px] !font-semibold !uppercase !tracking-wider !text-slate-600",
    formFieldInput:
      "!rounded-lg !border !border-[#ECE7DE] !bg-white !text-slate-900 !placeholder-slate-400 focus:!border-[#D95D0F] focus:!ring-2 focus:!ring-[#D95D0F]/20 !text-sm !py-2.5 !px-3.5 !min-h-[44px] !transition-colors",
    formFieldInputShowPasswordButton: "!text-slate-400 hover:!text-slate-700",
    formButtonPrimary:
      "!w-full !rounded-lg !py-3 !px-4 !gap-2 !text-[13px] !font-semibold !normal-case !bg-[#D95D0F] hover:!bg-[#B94E0C] !text-white !shadow-none !transition-colors",
    formButtonReset: "!text-slate-500 hover:!text-slate-800",
    dividerLine: "!bg-[#ECE7DE]",
    dividerText: "!text-slate-400 !text-[10px] !font-semibold !uppercase !tracking-widest",
    socialButtonsBlockButton:
      "!rounded-lg !border !border-[#ECE7DE] !bg-white hover:!bg-[#FAF8F5] !text-slate-800 !text-[13px] !font-semibold !transition-colors !min-h-[44px] !shadow-none",
    socialButtonsBlockButtonText: "!text-slate-800 !font-semibold !text-[13px]",
    identityPreviewText: "!text-slate-700 !text-[13px]",
    identityPreviewEditButton: "!text-[#D95D0F] hover:!text-[#B94E0C]",
    formResendCodeLink: "!text-[#D95D0F] hover:!text-[#B94E0C] !font-semibold !text-[12px]",
    otpCodeFieldInput:
      "!bg-white !border !border-[#ECE7DE] !text-slate-900 !rounded-lg !text-xl focus:!border-[#D95D0F]",
    otpCodeFieldInputs: "!gap-2",
    alertText: "!text-red-700 !text-[12px]",
    alert: "!bg-red-50 !border !border-red-200 !rounded-lg !p-3",
    badge: "!bg-[#FAF8F5] !text-slate-600 !border !border-[#ECE7DE]",
    pageScrollBox: "!p-0",
    navbar: "!hidden",
    navbarMobileMenuButton: "!hidden",
    footerPages: "!hidden",
  },
  layout: { socialButtonsPlacement: "top", socialButtonsVariant: "blockButton" },
};
