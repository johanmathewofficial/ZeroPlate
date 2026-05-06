import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Package, Navigation, ChevronRight } from "lucide-react";
import Link from "next/link";

interface FoodCardProps {
  donation: any;
  distance: number; // in km
}

export function FoodCard({ donation, distance }: FoodCardProps) {
  const isVeg = donation.isVeg;
  
  return (
    <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full bg-surface">
      <div className="relative h-40 w-full bg-gray-200 overflow-hidden">
        {donation.imageUrls && donation.imageUrls[0] ? (
          <img 
            src={donation.imageUrls[0]} 
            alt="Food" 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <Package className="w-10 h-10" />
          </div>
        )}
        
        {/* Badges Overlay */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <Badge className={`${isVeg ? 'bg-primary' : 'bg-accent'} text-white border-none shadow-sm`}>
            {isVeg ? 'Veg' : 'Non-Veg'}
          </Badge>
          {donation.isHalal === "Yes" && (
            <Badge variant="secondary" className="bg-white/90 text-foreground border-none shadow-sm">
              Halal
            </Badge>
          )}
        </div>
        
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="bg-white/90 text-foreground font-semibold shadow-sm">
            {distance.toFixed(1)} km
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-foreground line-clamp-1">{donation.foodItems.join(", ")}</h3>
          <Badge variant="outline" className="ml-2 whitespace-nowrap bg-background">
            {donation.quantity} {donation.quantityUnit}
          </Badge>
        </div>
        
        <div className="flex flex-wrap gap-1 mb-3">
          {donation.preferredFor?.map((pref: string) => (
            <span key={pref} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm bg-gray-200 text-gray-700">
              {pref}
            </span>
          ))}
        </div>
        
        <div className="mt-auto space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-2 text-accent" />
            <span>Expires: {new Date(donation.availableUntil?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || "N/A"}</span>
          </div>
          <div className="flex items-center">
            <MapPin className="w-4 h-4 mr-2" />
            <span className="line-clamp-1 text-xs">{donation.pickupAddress}</span>
          </div>
        </div>
        
        <Link href={`/consumer/food/${donation.id}`} className="mt-4">
          <Button className="w-full bg-foreground hover:bg-foreground/90 text-background">
            View Details <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
