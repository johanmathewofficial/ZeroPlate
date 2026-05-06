"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { DonorStatsBar } from "@/components/dashboard/DonorStatsBar";
import { AddDonationModal } from "@/components/dashboard/AddDonationModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db, auth } from "@/lib/firebase/config";
import { collection, query, where, getDocs, orderBy, doc, updateDoc } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Package, CheckCircle } from "lucide-react";

interface Donation {
  id: string;
  foodItems: string[];
  quantity: number;
  quantityUnit: string;
  isVeg: boolean;
  status: string;
  availableUntil: any;
  pickupAddress: string;
  imageUrls: string[];
}

export default function DonorDashboardPage() {
  const { profile, loading } = useAuth("donor");
  const [activeDonations, setActiveDonations] = useState<Donation[]>([]);
  const [pastDonations, setPastDonations] = useState<Donation[]>([]);
  const [stats, setStats] = useState({ totalDonations: 0, totalKg: 0, credits: 0, rank: "1st" });
  const [fetching, setFetching] = useState(true);

  const fetchDonations = async () => {
    if (!auth.currentUser) return;
    setFetching(true);
    try {
      const q = query(
        collection(db, "donations"), 
        where("donorId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      
      const active: Donation[] = [];
      const past: Donation[] = [];
      let totalKg = 0;
      let count = 0;

      snapshot.forEach(doc => {
        const data = doc.data() as any;
        const d: Donation = { id: doc.id, ...data };
        if (data.status === "active") active.push(d);
        else past.push(d);

        count++;
        if (data.quantityUnit === "kg") totalKg += data.quantity;
      });

      setActiveDonations(active);
      setPastDonations(past);
      
      // Calculate simple stats
      setStats({
        totalDonations: count,
        totalKg,
        credits: count + (totalKg * 2), // 1 per donation, 2 per kg
        rank: count > 50 ? "1st" : count > 10 ? "2nd" : "3rd"
      });

    } catch (error) {
      console.error("Error fetching donations:", error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (profile) {
      fetchDonations();
    }
  }, [profile]);

  const markAsClaimed = async (donationId: string) => {
    try {
      await updateDoc(doc(db, "donations", donationId), {
        status: "claimed"
      });
      fetchDonations(); // Refresh
    } catch (err) {
      console.error("Error marking as claimed:", err);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const renderDonationCard = (d: Donation, isActive: boolean) => (
    <Card key={d.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row">
        <div className="w-full sm:w-48 h-32 sm:h-auto bg-gray-100 relative">
          {d.imageUrls && d.imageUrls[0] ? (
            <img src={d.imageUrls[0]} alt="Food" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Package className="w-8 h-8" />
            </div>
          )}
          <Badge className={`absolute top-2 right-2 ${d.isVeg ? 'bg-primary' : 'bg-accent'}`}>
            {d.isVeg ? 'Veg' : 'Non-Veg'}
          </Badge>
        </div>
        
        <CardContent className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-lg text-foreground line-clamp-1">{d.foodItems.join(", ")}</h3>
              <Badge variant="outline" className="ml-2 whitespace-nowrap">
                {d.quantity} {d.quantityUnit}
              </Badge>
            </div>
            
            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1 text-accent" />
                <span>Expires: {new Date(d.availableUntil?.seconds * 1000).toLocaleString() || "N/A"}</span>
              </div>
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                <span className="line-clamp-1">{d.pickupAddress}</span>
              </div>
            </div>
          </div>
          
          {isActive && (
            <div className="mt-4 flex justify-end">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => markAsClaimed(d.id)}
                className="text-primary border-primary hover:bg-primary/10"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Mark as Claimed
              </Button>
            </div>
          )}
        </CardContent>
      </div>
    </Card>
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Donor Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your surplus food donations</p>
        </div>
        <AddDonationModal onDonationAdded={fetchDonations} donorProfile={profile} />
      </div>

      <DonorStatsBar stats={stats} />

      <Tabs defaultValue="active" className="w-full mt-8">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-6 bg-surface">
          <TabsTrigger value="active">Active Listings ({activeDonations.length})</TabsTrigger>
          <TabsTrigger value="past">Past Listings ({pastDonations.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="space-y-4">
          {fetching ? (
            <p className="text-muted-foreground">Loading active donations...</p>
          ) : activeDonations.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activeDonations.map(d => renderDonationCard(d, true))}
            </div>
          ) : (
            <div className="text-center py-12 bg-surface rounded-xl border border-dashed border-border">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground">No active donations</h3>
              <p className="text-muted-foreground mt-1">Your listed surplus food will appear here.</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="past" className="space-y-4">
          {fetching ? (
            <p className="text-muted-foreground">Loading past donations...</p>
          ) : pastDonations.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pastDonations.map(d => renderDonationCard(d, false))}
            </div>
          ) : (
            <div className="text-center py-12 bg-surface rounded-xl border border-dashed border-border">
              <h3 className="text-lg font-medium text-foreground">No past donations</h3>
              <p className="text-muted-foreground mt-1">Donations that are claimed or expired will appear here.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
