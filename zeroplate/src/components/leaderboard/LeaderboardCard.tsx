import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Flame, Package, Scale } from "lucide-react";

interface LeaderboardCardProps {
  donor: any;
  rank: number;
}

export function LeaderboardCard({ donor, rank }: LeaderboardCardProps) {
  const getRankColor = (rank: number) => {
    switch(rank) {
      case 1: return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case 2: return "bg-gray-100 text-gray-600 border-gray-300";
      case 3: return "bg-orange-100 text-orange-700 border-orange-300";
      default: return "bg-surface text-foreground border-border";
    }
  };

  const getRankMedal = (rank: number) => {
    switch(rank) {
      case 1: return "🥇";
      case 2: return "🥈";
      case 3: return "🥉";
      default: return `#${rank}`;
    }
  };

  return (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:shadow-md border-2 ${getRankColor(rank)}`}>
      <CardContent className="p-4 sm:p-6 flex items-center gap-4">
        <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center text-2xl font-bold bg-white/50 rounded-full shadow-sm">
          {getRankMedal(rank)}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-lg text-foreground truncate">{donor.name}</h3>
            {donor.badge && <span className="text-xl" title={donor.badge}>{donor.badge}</span>}
          </div>
          <p className="text-sm text-muted-foreground truncate">{donor.donorType || "Donor"}</p>
        </div>

        <div className="hidden sm:flex items-center gap-6 text-sm">
          <div className="flex flex-col items-center">
            <span className="flex items-center text-muted-foreground mb-1"><Scale className="w-4 h-4 mr-1"/> Total</span>
            <span className="font-bold">{donor.totalKg || 0} kg</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="flex items-center text-muted-foreground mb-1"><Package className="w-4 h-4 mr-1"/> Donations</span>
            <span className="font-bold">{donor.totalDonations || 0}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="flex items-center text-orange-500 mb-1"><Flame className="w-4 h-4 mr-1"/> Streak</span>
            <span className="font-bold text-orange-600">{donor.streak || 0} days</span>
          </div>
        </div>

        <div className="sm:hidden flex flex-col items-end gap-1 text-sm font-semibold">
          <span>{donor.totalKg || 0} kg</span>
          <span className="text-orange-500 flex items-center"><Flame className="w-3 h-3 mr-1"/> {donor.streak || 0}d</span>
        </div>
      </CardContent>
    </Card>
  );
}
