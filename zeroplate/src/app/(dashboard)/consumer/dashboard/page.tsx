"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { db } from "@/lib/firebase/config";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { ConsumerFilterBar } from "@/components/dashboard/ConsumerFilterBar";
import { FoodCard } from "@/components/dashboard/FoodCard";
import { MapView } from "@/components/dashboard/MapView";
import { AINutritionMatch } from "@/components/dashboard/AINutritionMatch";
import { calculateDistance } from "@/lib/utils";
import { Package } from "lucide-react";

export default function ConsumerDashboardPage() {
  const { profile, loading } = useAuth("consumer");
  const [allDonations, setAllDonations] = useState<any[]>([]);
  const [filteredDonations, setFilteredDonations] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  const [filters, setFilters] = useState({
    foodType: "Both" as "Both" | "Veg" | "Non-Veg",
    halalOnly: false,
    preferredFor: [] as string[],
    distanceKm: 5,
    minQuantity: 0,
  });

  const fetchDonations = async () => {
    setFetching(true);
    try {
      const q = query(
        collection(db, "donations"), 
        where("status", "==", "active"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      
      const donations: any[] = [];
      snapshot.forEach(doc => {
        donations.push({ id: doc.id, ...doc.data() });
      });

      setAllDonations(donations);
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

  useEffect(() => {
    if (!profile?.location) return;

    let result = allDonations.filter(d => {
      // Exclude donations without a valid pickup location
      if (!d.pickupLocation?.lat || !d.pickupLocation?.lng) return false;

      // Distance filter
      const distance = calculateDistance(
        profile.location!.lat, profile.location!.lng,
        d.pickupLocation.lat, d.pickupLocation.lng
      );
      d.distance = distance;
      if (distance > filters.distanceKm) return false;

      // Food Type filter
      if (filters.foodType === "Veg" && !d.isVeg) return false;
      if (filters.foodType === "Non-Veg" && d.isVeg) return false;

      // Halal filter
      if (filters.halalOnly && d.isHalal !== "Yes") return false;

      // Quantity filter
      if (d.quantity < filters.minQuantity) return false;

      // Preferred For filter
      if (filters.preferredFor.length > 0) {
        // d.preferredFor is an array like ["Children", "Anyone"]
        const matches = d.preferredFor?.some((pref: string) => 
          filters.preferredFor.includes(pref) || pref === "Anyone" || pref === "All"
        );
        if (!matches) return false;
      }

      return true;
    });

    // Sort by distance
    result.sort((a, b) => a.distance - b.distance);

    setFilteredDonations(result);
  }, [allDonations, filters, profile]);

  if (loading || (!profile && !loading)) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Top Half: Map View */}
      <div className="h-[40vh] md:h-[45vh] w-full border-b relative z-0">
        <MapView 
          userLocation={profile?.location || { lat: 10.8505, lng: 76.2711 }} 
          donations={filteredDonations} 
        />
      </div>

      {/* Bottom Half: Filter and Grid */}
      <div className="h-[60vh] md:h-[55vh] flex flex-col p-4 md:p-6 overflow-hidden">
        <h2 className="text-2xl font-bold mb-4 shrink-0">Available Food Near You</h2>
        
        <div className="flex-1 overflow-y-auto pr-2 pb-10">
          <ConsumerFilterBar filters={filters} setFilters={setFilters} />
          
          {fetching ? (
            <div className="flex items-center justify-center py-12">Loading food listings...</div>
          ) : filteredDonations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredDonations.map(d => (
                <FoodCard key={d.id} donation={d} distance={d.distance} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-surface rounded-xl border border-dashed border-border mt-4">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-foreground">No food found</h3>
              <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                There are currently no active food donations matching your filters within {filters.distanceKm}km. 
                Try expanding your search radius.
              </p>
            </div>
          )}

          {/* AI Match Section */}
          <div className="mt-8 mb-4">
            <AINutritionMatch availableDonations={filteredDonations} />
          </div>
        </div>
      </div>
    </div>
  );
}
