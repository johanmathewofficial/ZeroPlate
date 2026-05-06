"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth, db } from "@/lib/firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { consumerSignupSchema, ConsumerSignupFormData } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

export function ConsumerSignupForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<ConsumerSignupFormData>({
    resolver: zodResolver(consumerSignupSchema),
    defaultValues: {
      location: { lat: 0, lng: 0 }
    }
  });

  const watchLocation = watch("location");
  const hasLocation = watchLocation.lat !== 0 && watchLocation.lng !== 0;

  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setValue("location", {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (err) => {
          console.error(err);
          alert("Could not detect location. Please ensure location services are enabled.");
        }
      );
    }
  };

  const handleGoogleSignup = async () => {
    if (!hasLocation) {
      setError("Please detect your location before signing up with Google.");
      return;
    }

    // Since we need additional info like mobile number and address, 
    // a pure Google OAuth isn't enough without a multi-step form. 
    // For simplicity, we assume they fill the form and use Google for auth.
    // However, the schema requires email/password. 
    // I'll keep the standard email/password signup for now.
    alert("For complete registration, please use the email and password form.");
  };

  const onSubmit = async (data: ConsumerSignupFormData) => {
    if (!hasLocation) {
      setError("Please detect your location for the map pin.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const userCred = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      await setDoc(doc(db, "users", userCred.user.uid), {
        uid: userCred.user.uid,
        role: "consumer",
        name: data.fullName,
        email: data.email,
        phone: data.mobileNumber,
        address: data.address,
        location: data.location,
        createdAt: serverTimestamp(),
      });

      router.push("/consumer/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to sign up.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full">
      {error && <div className="p-3 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" placeholder="Jane Doe" {...register("fullName")} />
          {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="jane@example.com" {...register("email")} />
          {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...register("password")} />
          {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="mobileNumber">Mobile Number (for SMS Alerts)</Label>
          <Input id="mobileNumber" placeholder="+919876543210" {...register("mobileNumber")} />
          {errors.mobileNumber && <p className="text-red-500 text-xs">{errors.mobileNumber.message}</p>}
          <p className="text-xs text-muted-foreground">We will send SMS alerts when food is available near you.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Full Address</Label>
          <Input id="address" placeholder="123 Street, City, Kerala" {...register("address")} />
          {errors.address && <p className="text-red-500 text-xs">{errors.address.message}</p>}
        </div>

        <div className="space-y-2">
          <Label>Map Location (Required)</Label>
          <div className="flex items-center gap-4">
            <Button type="button" variant="outline" onClick={handleDetectLocation} className="w-full">
              <MapPin className="w-4 h-4 mr-2" />
              Detect Current Location
            </Button>
          </div>
          {hasLocation && <p className="text-sm text-accent font-medium mt-1">Location Set ✓</p>}
        </div>
      </div>

      <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-white mt-6" disabled={isLoading}>
        {isLoading ? "Creating account..." : "Create Consumer Account"}
      </Button>
    </form>
  );
}
