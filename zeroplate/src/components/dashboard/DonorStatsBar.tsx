import { Card, CardContent } from "@/components/ui/card";
import { Package, Scale, Coins, Trophy } from "lucide-react";

interface DonorStatsProps {
  stats: {
    totalDonations: number;
    totalKg: number;
    credits: number;
    rank: number | string;
  };
}

export function DonorStatsBar({ stats }: DonorStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <Card className="bg-surface shadow-sm">
        <CardContent className="p-6 flex flex-col items-center justify-center space-y-2">
          <div className="p-3 bg-primary/10 rounded-full">
            <Package className="w-6 h-6 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground text-center">Donations Made</p>
          <h3 className="text-3xl font-bold text-foreground">{stats.totalDonations}</h3>
        </CardContent>
      </Card>
      
      <Card className="bg-surface shadow-sm">
        <CardContent className="p-6 flex flex-col items-center justify-center space-y-2">
          <div className="p-3 bg-primary/10 rounded-full">
            <Scale className="w-6 h-6 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground text-center">Total kg Donated</p>
          <h3 className="text-3xl font-bold text-foreground">{stats.totalKg}</h3>
        </CardContent>
      </Card>

      <Card className="bg-surface shadow-sm">
        <CardContent className="p-6 flex flex-col items-center justify-center space-y-2">
          <div className="p-3 bg-accent/10 rounded-full">
            <Coins className="w-6 h-6 text-accent" />
          </div>
          <p className="text-sm font-medium text-muted-foreground text-center">Credits Earned</p>
          <h3 className="text-3xl font-bold text-foreground">{stats.credits}</h3>
        </CardContent>
      </Card>

      <Card className="bg-surface shadow-sm border-accent/20 border-2">
        <CardContent className="p-6 flex flex-col items-center justify-center space-y-2">
          <div className="p-3 bg-accent/10 rounded-full">
            <Trophy className="w-6 h-6 text-accent" />
          </div>
          <p className="text-sm font-medium text-muted-foreground text-center">Leaderboard Rank</p>
          <h3 className="text-3xl font-bold text-accent">#{stats.rank}</h3>
        </CardContent>
      </Card>
    </div>
  );
}
