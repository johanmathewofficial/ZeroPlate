"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { db } from "@/lib/firebase/config";
import { doc, getDoc, collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, MapPin, Navigation, MessageCircle, ArrowLeft, Package, User, CheckCircle2 } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import Link from "next/link";

export default function FoodDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { profile, loading } = useAuth("consumer");
  const [donation, setDonation] = useState<any>(null);
  const [donor, setDonor] = useState<any>(null);
  const [fetching, setFetching] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    const fetchDonation = async () => {
      if (!params.donationId) return;
      
      try {
        const docRef = doc(db, "donations", params.donationId as string);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setDonation({ id: docSnap.id, ...data });

          // Fetch donor info
          if (data.donorId) {
            const donorRef = doc(db, "users", data.donorId);
            const donorSnap = await getDoc(donorRef);
            if (donorSnap.exists()) {
              setDonor(donorSnap.data());
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setFetching(false);
      }
    };

    fetchDonation();
  }, [params.donationId]);

  const handleStartChat = async () => {
    if (!profile || !donation || !donor) return;
    
    // Check if chat already exists
    const q = query(
      collection(db, "chats"),
      where("consumerId", "==", profile.uid),
      where("donorId", "==", donor.uid),
      where("donationId", "==", donation.id)
    );
    const snap = await getDocs(q);
    
    if (!snap.empty) {
      router.push(`/chat/${snap.docs[0].id}`);
      return;
    }

    // Create new chat
    const chatRef = await addDoc(collection(db, "chats"), {
      consumerId: profile.uid,
      donorId: donor.uid,
      donationId: donation.id,
      updatedAt: serverTimestamp(),
      lastMessage: "Chat started"
    });

    router.push(`/chat/${chatRef.id}`);
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await addDoc(collection(db, "claims"), {
        donationId: donation.id,
        consumerId: profile?.uid,
        donorId: donor.uid,
        status: "pending",
        createdAt: serverTimestamp()
      });
      // Optionally notify donor via a chat message or just alert
      alert("Claim notification sent to donor! Please chat to coordinate.");
      handleStartChat(); // Redirects to chat
    } catch (err) {
      console.error(err);
      alert("Failed to claim.");
    } finally {
      setClaiming(false);
    }
  };

  if (loading || fetching) {
    return <div className="min-h-screen flex items-center justify-center">Loading details...</div>;
  }

  if (!donation) {
    return <div className="min-h-screen flex items-center justify-center">Donation not found or no longer available.</div>;
  }

  const mapUrl = `https://www.google.com/maps/dir/?api=1&destination=${donation.pickupLocation?.lat},${donation.pickupLocation?.lng}`;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <Link href="/consumer/dashboard">
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Col: Images */}
        <div>
          <Card className="overflow-hidden border-none shadow-md bg-surface">
            {donation.imageUrls && donation.imageUrls.length > 0 ? (
              <Carousel className="w-full">
                <CarouselContent>
                  {donation.imageUrls.map((url: string, index: number) => (
                    <CarouselItem key={index}>
                      <div className="relative h-64 md:h-96 w-full">
                        <img src={url} alt={`Food ${index + 1}`} className="absolute inset-0 w-full h-full object-cover" />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {donation.imageUrls.length > 1 && (
                  <>
                    <CarouselPrevious className="left-2" />
                    <CarouselNext className="right-2" />
                  </>
                )}
              </Carousel>
            ) : (
              <div className="h-64 md:h-96 w-full bg-gray-100 flex items-center justify-center">
                <Package className="w-16 h-16 text-muted-foreground opacity-50" />
              </div>
            )}
          </Card>
        </div>

        {/* Right Col: Details */}
        <div className="space-y-6">
          <div>
            <div className="flex gap-2 mb-2">
              <Badge className={`${donation.isVeg ? 'bg-primary' : 'bg-accent'} text-white`}>
                {donation.isVeg ? 'Veg' : 'Non-Veg'}
              </Badge>
              {donation.isHalal === "Yes" && <Badge variant="outline">Halal</Badge>}
            </div>
            <h1 className="text-3xl font-bold text-foreground">
              {donation.foodItems.join(", ")}
            </h1>
            <p className="text-lg text-muted-foreground mt-1 font-medium">
              Quantity: {donation.quantity} {donation.quantityUnit}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-sm font-medium text-foreground mr-2">Preferred For:</span>
            {donation.preferredFor?.map((pref: string) => (
              <Badge key={pref} variant="secondary" className="bg-gray-200">
                {pref}
              </Badge>
            ))}
          </div>

          <Card className="bg-surface shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start">
                <Clock className="w-5 h-5 mr-3 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground">Available Until</p>
                  <p className="text-muted-foreground">{new Date(donation.availableUntil?.seconds * 1000).toLocaleString()}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <MapPin className="w-5 h-5 mr-3 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground">Pickup Address</p>
                  <p className="text-muted-foreground">{donation.pickupAddress}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {donor && (
            <div className="flex items-center p-4 bg-gray-50 rounded-xl border">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mr-4">
                <User className="w-6 h-6 text-gray-500" />
              </div>
              <div>
                <p className="font-bold text-foreground">{donor.name} • <span className="text-sm font-normal text-muted-foreground">{donor.donorType}</span></p>
                <div className="flex items-center text-xs text-primary font-medium mt-1">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Food Safety
                </div>
              </div>
            </div>
          )}

          {donation.notes && (
            <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
              <p className="font-semibold text-orange-800 text-sm mb-1">Special Notes</p>
              <p className="text-orange-700 text-sm">{donation.notes}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-4">
            <a href={mapUrl} target="_blank" rel="noreferrer" className="w-full">
              <Button className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white text-lg">
                <Navigation className="w-5 h-5 mr-2" /> Get Directions
              </Button>
            </a>
            
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-12 text-foreground" onClick={handleStartChat}>
                <MessageCircle className="w-5 h-5 mr-2" /> Chat with Donor
              </Button>
              
              <Button className="h-12 bg-accent hover:bg-accent/90 text-white" onClick={handleClaim} disabled={claiming}>
                {claiming ? "Claiming..." : "I'm Coming to Collect"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
