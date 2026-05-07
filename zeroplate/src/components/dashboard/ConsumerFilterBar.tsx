import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface FilterState {
  foodType: "Both" | "Veg" | "Non-Veg";
  halalOnly: boolean;
  preferredFor: string[];
  distanceKm: number;
  minQuantity: number;
}

interface ConsumerFilterBarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

export function ConsumerFilterBar({ filters, setFilters }: ConsumerFilterBarProps) {
  
  const togglePreferred = (cat: string) => {
    setFilters(prev => {
      let newPrefs = [...prev.preferredFor];
      if (newPrefs.includes(cat)) {
        newPrefs = newPrefs.filter(p => p !== cat);
      } else {
        newPrefs.push(cat);
      }
      return { ...prev, preferredFor: newPrefs };
    });
  };

  return (
    <div className="bg-surface border border-border p-4 rounded-xl shadow-sm mb-6">
      <div className="space-y-6">
        
        {/* ROW 1: Food Type */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Label className="font-semibold text-foreground shrink-0">Dietary:</Label>
            <ToggleGroup 
              type="single" 
              value={filters.foodType as any} 
              onValueChange={(val) => val && setFilters(f => ({ ...f, foodType: val as any }))}
              className="bg-background border rounded-md p-1"
            >
              <ToggleGroupItem value="Both" className="data-[state=on]:bg-gray-200 data-[state=on]:text-gray-800">Both</ToggleGroupItem>
              <ToggleGroupItem value="Veg" className="data-[state=on]:bg-primary data-[state=on]:text-white">Veg</ToggleGroupItem>
              <ToggleGroupItem value="Non-Veg" className="data-[state=on]:bg-accent data-[state=on]:text-white">Non-Veg</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="flex items-center space-x-2 bg-background px-3 py-2 rounded-md border">
            <Checkbox 
              id="halalFilter" 
              checked={filters.halalOnly} 
              onCheckedChange={(checked) => setFilters(f => ({ ...f, halalOnly: checked === true }))} 
            />
            <Label htmlFor="halalFilter" className="font-medium cursor-pointer">Halal Only</Label>
          </div>
        </div>

        {/* ROW 2: Preferred Recipients & Distance */}
        <div className="flex flex-col md:flex-row gap-6 border-t pt-4">
          <div className="flex-1 space-y-3">
            <Label className="font-semibold text-foreground">Preferred For:</Label>
            <div className="flex flex-wrap gap-2">
              {["Children", "Patients", "Elderly", "Anyone"].map(cat => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => togglePreferred(cat)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border ${filters.preferredFor.includes(cat) ? 'bg-primary border-primary text-white' : 'bg-background border-border text-foreground hover:border-primary/50'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex justify-between">
              <Label className="font-semibold text-foreground">Max Distance</Label>
              <span className="text-sm font-medium text-accent">{filters.distanceKm} km</span>
            </div>
            <Slider 
              value={[filters.distanceKm]} 
              min={1} max={20} step={1}
              onValueChange={(val) => setFilters(f => ({ ...f, distanceKm: val[0] }))}
              className="py-2"
            />
          </div>
        </div>

        {/* ROW 3: Quantity */}
        <div className="border-t pt-4">
          <div className="max-w-md space-y-3">
            <div className="flex justify-between">
              <Label className="font-semibold text-foreground">Min Quantity (kg/servings)</Label>
              <span className="text-sm font-medium text-primary">{filters.minQuantity}</span>
            </div>
            <Slider 
              value={[filters.minQuantity]} 
              min={0} max={50} step={1}
              onValueChange={(val) => setFilters(f => ({ ...f, minQuantity: val[0] }))}
              className="py-2"
            />
          </div>
        </div>
        
      </div>
    </div>
  );
}
