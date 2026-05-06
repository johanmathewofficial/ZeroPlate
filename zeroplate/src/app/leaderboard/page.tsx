"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase/config";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { LeaderboardCard } from "@/components/leaderboard/LeaderboardCard";
import { Trophy, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const q = query(
          collection(db, "leaderboard"),
          orderBy("totalKg", "desc"),
          orderBy("totalDonations", "desc"),
          limit(50)
        );
        const snapshot = await getDocs(q);
        
        const data: any[] = [];
        snapshot.forEach(doc => {
          data.push({ id: doc.id, ...doc.data() });
        });

        // Dummy data fallback for demo purposes if firestore is empty
        if (data.length === 0) {
          data.push(
            { id: '1', name: "Anees Kitchen", donorType: "Restaurant", totalKg: 450, totalDonations: 112, streak: 14, badge: "🌟" },
            { id: '2', name: "Kerala Catering", donorType: "Catering Service", totalKg: 320, totalDonations: 85, streak: 5, badge: "🥇" },
            { id: '3', name: "John Doe", donorType: "Individual", totalKg: 150, totalDonations: 45, streak: 21, badge: "⚡" },
            { id: '4', name: "City NGO", donorType: "NGO", totalKg: 90, totalDonations: 20, streak: 2, badge: "🥈" },
            { id: '5', name: "Green Leaf Cafe", donorType: "Restaurant", totalKg: 40, totalDonations: 12, streak: 1, badge: "🥉" }
          );
        }

        setLeaders(data);
      } catch (error) {
        console.error("Error fetching leaderboard", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <div className="bg-primary pt-16 pb-24 px-4 relative overflow-hidden">
        <div className="absolute top-4 left-4 z-10">
          <Link href="/">
            <Button variant="ghost" className="text-white hover:bg-white/20">
              <ArrowLeft className="w-5 h-5 mr-2" /> Home
            </Button>
          </Link>
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Zero Waste Heroes</h1>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
            Celebrating the top donors in Kerala who are leading the fight against food waste. 
            Thank you for making a difference!
          </p>
        </div>
        
        {/* Background decorations */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-black/10 rounded-full blur-3xl"></div>
      </div>

      {/* Leaderboard List */}
      <div className="max-w-4xl mx-auto px-4 -mt-12 relative z-20 pb-20">
        {loading ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center text-muted-foreground animate-pulse">
            Loading leaderboard...
          </div>
        ) : (
          <div className="space-y-4">
            {leaders.map((donor, index) => (
              <LeaderboardCard key={donor.id} donor={donor} rank={index + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
