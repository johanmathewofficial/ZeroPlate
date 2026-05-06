"use client";

import { useState } from "react";
import Link from "next/link";
import { HandHeart, UtensilsCrossed } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<"donor" | "consumer" | null>(null);

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-background">
      {/* Donor Half */}
      <div 
        className={`transition-all duration-500 ease-in-out flex flex-col items-center justify-center p-8 
          ${selectedRole === "donor" ? "w-full md:w-full bg-surface" : 
            selectedRole === "consumer" ? "hidden" : "w-full md:w-1/2 hover:bg-gray-50 cursor-pointer"}`}
        onClick={() => !selectedRole && setSelectedRole("donor")}
      >
        {!selectedRole ? (
          <div className="text-center space-y-6 max-w-sm">
            <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
              <HandHeart className="w-12 h-12 text-primary" />
            </div>
            <div>
              <h2 className="text-4xl font-bold tracking-tight text-foreground mb-2">I'm a Donor</h2>
              <p className="text-muted-foreground text-lg">I want to list surplus food to help others.</p>
            </div>
            <button className="w-full py-4 px-8 bg-primary hover:bg-primary/90 text-white rounded-xl text-lg font-semibold transition-colors shadow-md">
              Login as Donor
            </button>
          </div>
        ) : selectedRole === "donor" ? (
          <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="text-center">
              <button 
                onClick={() => setSelectedRole(null)}
                className="text-sm text-muted-foreground hover:text-foreground mb-4"
              >
                ← Back to roles
              </button>
              <h2 className="text-3xl font-bold tracking-tight">Welcome back, Donor</h2>
              <p className="text-muted-foreground mt-2">Log in to manage your food donations.</p>
            </div>
            <LoginForm role="donor" />
            <p className="text-center text-sm text-muted-foreground">
              New here? <Link href="/signup/donor" className="text-primary font-medium hover:underline">Create an account</Link>
            </p>
          </div>
        ) : null}
      </div>

      {/* Divider for desktop */}
      {!selectedRole && (
        <div className="hidden md:flex w-px bg-border my-8" />
      )}
      
      {/* Divider for mobile */}
      {!selectedRole && (
        <div className="md:hidden h-px w-full bg-border mx-8" />
      )}

      {/* Consumer Half */}
      <div 
        className={`transition-all duration-500 ease-in-out flex flex-col items-center justify-center p-8 
          ${selectedRole === "consumer" ? "w-full md:w-full bg-surface" : 
            selectedRole === "donor" ? "hidden" : "w-full md:w-1/2 hover:bg-gray-50 cursor-pointer"}`}
        onClick={() => !selectedRole && setSelectedRole("consumer")}
      >
        {!selectedRole ? (
          <div className="text-center space-y-6 max-w-sm">
            <div className="mx-auto w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center">
              <UtensilsCrossed className="w-12 h-12 text-accent" />
            </div>
            <div>
              <h2 className="text-4xl font-bold tracking-tight text-foreground mb-2">I'm a Consumer</h2>
              <p className="text-muted-foreground text-lg">I want to find free food near me.</p>
            </div>
            <button className="w-full py-4 px-8 bg-accent hover:bg-accent/90 text-white rounded-xl text-lg font-semibold transition-colors shadow-md">
              Login as Consumer
            </button>
          </div>
        ) : selectedRole === "consumer" ? (
          <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="text-center">
              <button 
                onClick={() => setSelectedRole(null)}
                className="text-sm text-muted-foreground hover:text-foreground mb-4"
              >
                ← Back to roles
              </button>
              <h2 className="text-3xl font-bold tracking-tight">Welcome back, Consumer</h2>
              <p className="text-muted-foreground mt-2">Log in to discover food near you.</p>
            </div>
            <LoginForm role="consumer" />
            <p className="text-center text-sm text-muted-foreground">
              New here? <Link href="/signup/consumer" className="text-accent font-medium hover:underline">Create an account</Link>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
