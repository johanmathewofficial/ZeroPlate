"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Navigation, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface AIMatchProps {
  availableDonations: any[];
}

export function AINutritionMatch({ availableDonations }: AIMatchProps) {
  const [dietaryPref, setDietaryPref] = useState("Veg");
  const [healthCondition, setHealthCondition] = useState("");
  const [matches, setMatches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleMatch = async () => {
    if (availableDonations.length === 0) {
      setError("No available donations nearby to match.");
      return;
    }

    setIsLoading(true);
    setError("");
    setMatches([]);

    try {
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dietaryPreference: dietaryPref,
          healthCondition,
          donations: availableDonations,
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      // Join the reasons with the donation objects
      const fullMatches = data.matches.map((m: any) => {
        const donation = availableDonations.find(d => d.id === m.donationId);
        return { ...donation, matchReason: m.reason };
      }).filter((m: any) => m.id); // ensure donation still exists

      setMatches(fullMatches);
    } catch (err: any) {
      setError(err.message || "Failed to fetch AI matches.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-6 border border-primary/20 shadow-sm mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">AI Nutrition Match</h2>
      </div>
      <p className="text-muted-foreground mb-6">
        Tell us your dietary needs, and our Gemini AI will find the best food for you from nearby donations.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-3">
            <Label className="text-base font-semibold">Dietary Preference</Label>
            <RadioGroup defaultValue="Veg" onValueChange={setDietaryPref} className="flex gap-4">
              <div className="flex items-center space-x-2 bg-surface px-4 py-2 rounded-lg border">
                <RadioGroupItem value="Veg" id="r-veg" />
                <Label htmlFor="r-veg" className="cursor-pointer">Veg</Label>
              </div>
              <div className="flex items-center space-x-2 bg-surface px-4 py-2 rounded-lg border">
                <RadioGroupItem value="Non-Veg" id="r-nonveg" />
                <Label htmlFor="r-nonveg" className="cursor-pointer">Non-Veg</Label>
              </div>
              <div className="flex items-center space-x-2 bg-surface px-4 py-2 rounded-lg border">
                <RadioGroupItem value="Vegan" id="r-vegan" />
                <Label htmlFor="r-vegan" className="cursor-pointer">Vegan</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label htmlFor="health" className="text-base font-semibold">Health Conditions (Optional)</Label>
            <Input 
              id="health" 
              placeholder="e.g. diabetic, low sodium, high protein" 
              value={healthCondition}
              onChange={(e) => setHealthCondition(e.target.value)}
              className="bg-surface"
            />
          </div>

          <Button 
            onClick={handleMatch} 
            className="w-full bg-primary hover:bg-primary/90 text-white shadow-md h-12 text-lg"
            disabled={isLoading}
          >
            {isLoading ? "Analyzing..." : "Find Best Matches"}
          </Button>

          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>

        <div>
          {matches.length > 0 ? (
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              <h3 className="font-bold text-lg mb-2">Top Recommendations</h3>
              {matches.map(m => (
                <Card key={m.id} className="bg-surface border-primary/30 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-lg line-clamp-1 pr-2">{m.foodItems.join(", ")}</h4>
                      <Badge className="bg-accent shrink-0">Best Match</Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      "{m.matchReason}"
                    </p>
                    
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-semibold text-foreground bg-gray-100 px-2 py-1 rounded">
                        {m.distance?.toFixed(1) || "?"} km away
                      </span>
                      <Link href={`/consumer/food/${m.id}`}>
                        <Button size="sm" variant="outline" className="text-primary border-primary hover:bg-primary/10">
                          View Details <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="h-full border-2 border-dashed border-primary/20 rounded-xl flex flex-col items-center justify-center p-8 text-center bg-white/50">
              <Sparkles className="w-12 h-12 text-primary/30 mb-4" />
              <p className="text-muted-foreground font-medium">Your AI recommendations will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
