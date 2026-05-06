import Link from "next/link";
import { HandHeart } from "lucide-react";
import { DonorSignupForm } from "@/components/auth/DonorSignupForm";

export default function DonorSignupPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-surface p-4 md:p-8">
      <div className="w-full max-w-2xl bg-background rounded-2xl shadow-xl p-8 border border-border">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <HandHeart className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Become a Donor</h1>
          <p className="text-muted-foreground text-center mt-2">
            Join ZeroPlate and start sharing your surplus food to those in need.
          </p>
        </div>
        
        <DonorSignupForm />
        
        <p className="text-center text-sm text-muted-foreground mt-8">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
