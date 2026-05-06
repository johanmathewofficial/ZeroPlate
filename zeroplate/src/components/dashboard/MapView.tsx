"use client";

import { useMemo, useState } from "react";
import { GoogleMap, useLoadScript, Marker, InfoWindow } from "@react-google-maps/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface MapViewProps {
  userLocation: { lat: number; lng: number };
  donations: any[];
}

export function MapView({ userLocation, donations }: MapViewProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string,
  });

  const [selectedDonation, setSelectedDonation] = useState<any>(null);

  const center = useMemo(() => userLocation || { lat: 10.8505, lng: 76.2711 }, [userLocation]); // Default to Kerala if no location

  const mapContainerStyle = {
    width: "100%",
    height: "100%",
  };

  if (!isLoaded) return <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center">Loading Maps...</div>;

  return (
    <GoogleMap 
      zoom={13} 
      center={center} 
      mapContainerStyle={mapContainerStyle}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
      }}
    >
      {/* Consumer Location Marker */}
      {userLocation.lat !== 0 && (
        <Marker 
          position={userLocation} 
          icon={{
            url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          }}
          title="You are here"
        />
      )}

      {/* Donation Markers */}
      {donations.map((d) => {
        if (!d.pickupLocation?.lat) return null;
        return (
          <Marker
            key={d.id}
            position={{ lat: d.pickupLocation.lat, lng: d.pickupLocation.lng }}
            icon={{
              url: d.isVeg 
                ? "http://maps.google.com/mapfiles/ms/icons/green-dot.png" 
                : "http://maps.google.com/mapfiles/ms/icons/orange-dot.png"
            }}
            onClick={() => setSelectedDonation(d)}
          />
        );
      })}

      {/* Info Window for Selected Marker */}
      {selectedDonation && selectedDonation.pickupLocation && (
        <InfoWindow
          position={{ lat: selectedDonation.pickupLocation.lat, lng: selectedDonation.pickupLocation.lng }}
          onCloseClick={() => setSelectedDonation(null)}
        >
          <div className="p-1 max-w-[200px]">
            <h4 className="font-bold text-sm mb-1 line-clamp-1">{selectedDonation.foodItems.join(", ")}</h4>
            <div className="flex gap-2 items-center mb-2">
              <Badge className={`text-[10px] px-1 py-0 ${selectedDonation.isVeg ? 'bg-primary' : 'bg-accent'} text-white border-none`}>
                {selectedDonation.isVeg ? 'Veg' : 'Non-Veg'}
              </Badge>
              <span className="text-xs text-muted-foreground">{selectedDonation.quantity} {selectedDonation.quantityUnit}</span>
            </div>
            <Link href={`/consumer/food/${selectedDonation.id}`} className="text-xs text-primary font-medium hover:underline flex items-center">
              View Details <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
