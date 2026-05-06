import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { ConsumerSignupForm } from "@/components/auth/ConsumerSignupForm";

export default function ConsumerSignupPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-surface p-4 md:p-8">
      <div className="w-full max-w-md bg-background rounded-2xl shadow-xl p-8 border border-border">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
            <UtensilsCrossed className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Find Food Near You</h1>
          <p className="text-muted-foreground text-center mt-2">
            Create an account to get real-time SMS alerts when free food is available in your area.
          </p>
        </div>
        
        <ConsumerSignupForm />
        
        <p className="text-center text-sm text-muted-foreground mt-8">
          Already have an account?{" "}
          <Link href="/login" className="text-accent font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
