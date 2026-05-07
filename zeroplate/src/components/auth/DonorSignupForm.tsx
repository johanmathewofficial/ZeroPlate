"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { donorSignupSchema, DonorSignupFormData } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

export function DonorSignupForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<DonorSignupFormData>({
    resolver: zodResolver(donorSignupSchema) as any,
    defaultValues: {
      dailyAvailable: false,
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

  const onSubmit = async (data: DonorSignupFormData) => {
    if (!hasLocation) {
      setError("Please detect your location for the map pin.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const userCred = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      // Save to Firestore
      await setDoc(doc(db, "users", userCred.user.uid), {
        uid: userCred.user.uid,
        role: "donor",
        name: data.fullName,
        email: data.email,
        phone: data.contactNumber,
        donorType: data.donorType,
        address: data.address,
        location: data.location,
        fssai: data.fssai || null,
        dailyAvailable: data.dailyAvailable,
        createdAt: serverTimestamp(),
      });

      router.push("/donor/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to sign up.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full">
      {error && <div className="p-3 bg-red-100 text-red-600 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name / Organization</Label>
          <Input id="fullName" placeholder="John Doe" {...register("fullName")} />
          {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="donorType">Donor Type</Label>
          <Select onValueChange={(val) => setValue("donorType", val as any)}>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Individual">Individual</SelectItem>
              <SelectItem value="Restaurant">Restaurant</SelectItem>
              <SelectItem value="Catering Service">Catering Service</SelectItem>
              <SelectItem value="NGO">NGO</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          {errors.donorType && <p className="text-red-500 text-xs">{errors.donorType.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="john@example.com" {...register("email")} />
          {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="contactNumber">Contact Number (WhatsApp)</Label>
          <Input id="contactNumber" placeholder="+919876543210" {...register("contactNumber")} />
          {errors.contactNumber && <p className="text-red-500 text-xs">{errors.contactNumber.message}</p>}
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...register("password")} />
          {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="address">Full Address</Label>
          <Input id="address" placeholder="123 Street, City, Kerala" {...register("address")} />
          {errors.address && <p className="text-red-500 text-xs">{errors.address.message}</p>}
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>Map Location (Required)</Label>
          <div className="flex items-center gap-4">
            <Button type="button" variant="outline" onClick={handleDetectLocation} className="flex-1">
              <MapPin className="w-4 h-4 mr-2" />
              Detect Current Location
            </Button>
            {hasLocation && <span className="text-sm text-primary font-medium flex-1">Location Set ✓</span>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="fssai">FSSAI License (Optional)</Label>
          <Input id="fssai" placeholder="License Number" {...register("fssai")} />
        </div>

        <div className="space-y-2 flex flex-col justify-center">
          <Label className="invisible">Daily Available</Label>
          <div className="flex items-center space-x-2">
            <Checkbox id="dailyAvailable" onCheckedChange={(checked) => setValue("dailyAvailable", checked === true)} />
            <Label htmlFor="dailyAvailable" className="font-normal cursor-pointer">
              Food is available daily
            </Label>
          </div>
        </div>

        <div className="space-y-2 md:col-span-2 mt-2">
          <div className="flex flex-row items-start space-x-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
            <Checkbox 
              id="foodSafetyAssurance" 
              className="mt-1"
              onCheckedChange={(checked) => setValue("foodSafetyAssurance", checked === true ? true : undefined as any, { shouldValidate: true })} 
            />
            <div className="space-y-1 leading-none">
              <Label htmlFor="foodSafetyAssurance" className="font-medium cursor-pointer">
                Food Safety Assurance
              </Label>
              <p className="text-sm text-muted-foreground">
                I confirm the food I donate is safe for consumption, stored properly, and meets basic hygiene standards.
              </p>
            </div>
          </div>
          {errors.foodSafetyAssurance && <p className="text-red-500 text-xs">{errors.foodSafetyAssurance.message}</p>}
        </div>
      </div>

      <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white mt-6" disabled={isLoading}>
        {isLoading ? "Creating account..." : "Create Donor Account"}
      </Button>
    </form>
  );
}
