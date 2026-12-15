import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Create a free account",
  description:
    "Open a free Munshi account: 50 questions a month about your sales, stock and expenses, in Hindi or English.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
