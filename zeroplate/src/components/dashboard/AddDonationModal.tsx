"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addDonationSchema, AddDonationFormData } from "@/lib/schemas";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { auth, db, storage } from "@/lib/firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";

interface AddDonationModalProps {
  onDonationAdded: () => void;
  donorProfile: any;
}

export function AddDonationModal({ onDonationAdded, donorProfile }: AddDonationModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  
  const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm<AddDonationFormData>({
    resolver: zodResolver(addDonationSchema),
    defaultValues: {
      isVeg: true,
      preferredFor: ["Anyone"],
      pickupAddress: donorProfile?.address || ""
    }
  });

  const isVeg = watch("isVeg");
  const preferredFor = watch("preferredFor") || [];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).slice(0, 5);
      setImages(filesArray);
    }
  };

  const togglePreferred = (category: string) => {
    let newPrefs = [...preferredFor];
    if (category === "Anyone" || category === "All") {
      newPrefs = ["Anyone"];
    } else {
      newPrefs = newPrefs.filter(p => p !== "Anyone" && p !== "All");
      if (newPrefs.includes(category)) {
        newPrefs = newPrefs.filter(p => p !== category);
      } else {
        newPrefs.push(category);
      }
    }
    setValue("preferredFor", newPrefs);
  };

  const onSubmit = async (data: AddDonationFormData) => {
    setIsLoading(true);
    try {
      const donationId = uuidv4();
      
      // Upload Images in PARALLEL for speed
      const imageUrls: string[] = await Promise.all(
        images.map(async (file) => {
          const imageRef = ref(storage, `donations/${donationId}/${file.name}`);
          const snapshot = await uploadBytes(imageRef, file);
          return getDownloadURL(snapshot.ref);
        })
      );

      // Convert availableUntil to a Date object or timestamp
      const availableUntilDate = new Date(data.availableUntil);

      await setDoc(doc(db, "donations", donationId), {
        donationId,
        donorId: auth.currentUser?.uid,
        foodItems: data.foodItems.split(",").map(i => i.trim()),
        imageUrls,
        isVeg: data.isVeg,
        isHalal: data.isHalal,
        quantity: data.quantity,
        quantityUnit: data.quantityUnit,
        preferredFor: data.preferredFor,
        pickupAddress: data.pickupAddress,
        pickupLocation: donorProfile?.location, // Ensure this exists on donor profile
        availableUntil: availableUntilDate,
        notes: data.notes || "",
        status: "active",
        createdAt: serverTimestamp()
      });

      // Fire SMS trigger in background — do NOT await, it should not block the donor
      fetch('/api/sms/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donationId, lat: donorProfile?.location?.lat, lng: donorProfile?.location?.lng })
      }).catch(err => console.error("Failed to trigger SMS:", err));

      reset();
      setImages([]);
      setIsOpen(false);
      onDonationAdded();
      
    } catch (err) {
      console.error(err);
      alert("Failed to create donation. Check console for details.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger>
        <Button className="bg-primary hover:bg-primary/90 text-white font-semibold">
          + Add New Donation
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">List Surplus Food</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          {/* Images */}
          <div className="space-y-2">
            <Label>Food Images (Up to 5)</Label>
            <Input type="file" accept="image/*" multiple onChange={handleImageChange} className="cursor-pointer" />
            <p className="text-xs text-muted-foreground">{images.length} file(s) selected.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="foodItems">Food Items (comma separated)</Label>
            <Input id="foodItems" placeholder="e.g. Biriyani, Sambar, Rice" {...register("foodItems")} />
            {errors.foodItems && <p className="text-red-500 text-xs">{errors.foodItems.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Dietary Type</Label>
              <div className="flex bg-surface rounded-lg border p-1 overflow-hidden">
                <button 
                  type="button"
                  onClick={() => setValue("isVeg", true)}
                  className={`flex-1 py-1 text-sm font-medium rounded-md transition-colors ${isVeg ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-gray-100'}`}
                >
                  Veg
                </button>
                <button 
                  type="button"
                  onClick={() => setValue("isVeg", false)}
                  className={`flex-1 py-1 text-sm font-medium rounded-md transition-colors ${!isVeg ? 'bg-accent text-white' : 'text-muted-foreground hover:bg-gray-100'}`}
                >
                  Non-Veg
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="isHalal">Halal Certified?</Label>
              <Select onValueChange={(val) => setValue("isHalal", val as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Yes">Yes</SelectItem>
                  <SelectItem value="No">No</SelectItem>
                  <SelectItem value="Not Sure">Not Sure</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input id="quantity" type="number" min="1" {...register("quantity", { valueAsNumber: true })} />
              {errors.quantity && <p className="text-red-500 text-xs">{errors.quantity.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantityUnit">Unit</Label>
              <Select onValueChange={(val) => setValue("quantityUnit", val as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="servings">servings</SelectItem>
                  <SelectItem value="packets">packets</SelectItem>
                </SelectContent>
              </Select>
              {errors.quantityUnit && <p className="text-red-500 text-xs">{errors.quantityUnit.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Preferred Recipients</Label>
            <div className="flex flex-wrap gap-2">
              {["Children", "Patients", "Elderly", "Anyone"].map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => togglePreferred(cat)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border ${preferredFor.includes(cat) ? 'bg-primary border-primary text-white' : 'bg-surface border-border text-foreground hover:border-primary/50'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {errors.preferredFor && <p className="text-red-500 text-xs">{errors.preferredFor.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="availableUntil">Available Until</Label>
            <Input id="availableUntil" type="datetime-local" {...register("availableUntil")} />
            {errors.availableUntil && <p className="text-red-500 text-xs">{errors.availableUntil.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pickupAddress">Pickup Address</Label>
            <Input id="pickupAddress" {...register("pickupAddress")} />
            {errors.pickupAddress && <p className="text-red-500 text-xs">{errors.pickupAddress.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Special Notes (Optional)</Label>
            <Textarea id="notes" placeholder="e.g. Please bring your own containers" {...register("notes")} />
          </div>

          <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white" disabled={isLoading}>
            {isLoading ? "Posting Donation..." : "Post Donation"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
