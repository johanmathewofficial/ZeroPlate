"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HandHeart, MapPin, BellRing, BrainCircuit, Trophy, ArrowRight, Heart } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg">Z</div>
            <span className="font-bold text-xl tracking-tight text-foreground">ZeroPlate</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground">How it Works</Link>
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground">Features</Link>
            <Link href="/leaderboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">Leaderboard</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="font-semibold">Login</Button>
            </Link>
            <Link href="/login">
              <Button className="bg-primary hover:bg-primary/90 text-white font-semibold">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 md:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[100px] -z-10" />
          
          <div className="max-w-7xl mx-auto px-4 md:px-8 text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <Badge className="bg-accent/10 text-accent hover:bg-accent/20 px-4 py-1.5 rounded-full text-sm font-medium border-none mx-auto mb-4">
              Launching across Kerala, India 🚀
            </Badge>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground max-w-4xl mx-auto leading-tight">
              Don't Waste. <span className="text-primary">Donate.</span> <br /> Feed Kerala.
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A free, community-driven platform connecting surplus food from donors to people who need it, instantly via SMS alerts.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/signup/donor">
                <Button className="w-full sm:w-auto h-14 px-8 bg-primary hover:bg-primary/90 text-white text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all">
                  <HandHeart className="mr-2 h-5 w-5" /> I want to Donate
                </Button>
              </Link>
              <Link href="/signup/consumer">
                <Button className="w-full sm:w-auto h-14 px-8 bg-accent hover:bg-accent/90 text-white text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all">
                  <MapPin className="mr-2 h-5 w-5" /> Find Free Food
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Counters Section */}
        <section className="py-12 bg-white border-y">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x border-border">
              <div className="p-4">
                <h3 className="text-4xl font-bold text-primary mb-2">1,240+</h3>
                <p className="text-muted-foreground font-medium">Meals Rescued</p>
              </div>
              <div className="p-4">
                <h3 className="text-4xl font-bold text-accent mb-2">350+</h3>
                <p className="text-muted-foreground font-medium">Active Donors</p>
              </div>
              <div className="p-4">
                <h3 className="text-4xl font-bold text-foreground mb-2">14</h3>
                <p className="text-muted-foreground font-medium">Districts Covered</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-24 bg-surface">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">How ZeroPlate Works</h2>
              <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-lg">A simple, effective flow designed to minimize food waste and maximize reach.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-16">
              {/* Donor Side */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                  <HandHeart className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-6">For Donors</h3>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">1</div>
                    <div>
                      <h4 className="font-semibold text-lg">Snap & List</h4>
                      <p className="text-muted-foreground">Take a photo of surplus food, set quantity and pickup time.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">2</div>
                    <div>
                      <h4 className="font-semibold text-lg">Instant Alerts Sent</h4>
                      <p className="text-muted-foreground">ZeroPlate automatically texts nearby consumers via Twilio SMS.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">3</div>
                    <div>
                      <h4 className="font-semibold text-lg">Handover Food</h4>
                      <p className="text-muted-foreground">A verified consumer arrives to collect. Mark as claimed!</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Consumer Side */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-6">
                  <MapPin className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-2xl font-bold mb-6">For Consumers</h3>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold shrink-0">1</div>
                    <div>
                      <h4 className="font-semibold text-lg">Sign Up & Wait</h4>
                      <p className="text-muted-foreground">Register your location and mobile number. It's 100% free.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold shrink-0">2</div>
                    <div>
                      <h4 className="font-semibold text-lg">Get SMS Alerts</h4>
                      <p className="text-muted-foreground">Receive a text immediately when food is listed within 5km.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold shrink-0">3</div>
                    <div>
                      <h4 className="font-semibold text-lg">Chat & Collect</h4>
                      <p className="text-muted-foreground">Click the link, chat with the donor, and navigate to pickup.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why ZeroPlate */}
        <section id="features" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Why ZeroPlate is Different</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="p-6 rounded-2xl bg-surface border hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Heart className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-xl font-bold mb-2">100% Free</h4>
                <p className="text-muted-foreground">No hidden charges. We believe food rescue should be entirely free for everyone.</p>
              </div>

              <div className="p-6 rounded-2xl bg-surface border hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <BellRing className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="text-xl font-bold mb-2">Instant SMS</h4>
                <p className="text-muted-foreground">Offline? No problem. We use Twilio to send immediate SMS alerts to phones in a 5km radius.</p>
              </div>

              <div className="p-6 rounded-2xl bg-surface border hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <BrainCircuit className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="text-xl font-bold mb-2">AI Nutrition Match</h4>
                <p className="text-muted-foreground">Powered by Gemini AI, we match dietary needs and health conditions to the best food available.</p>
              </div>

              <div className="p-6 rounded-2xl bg-surface border hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Trophy className="w-6 h-6 text-accent" />
                </div>
                <h4 className="text-xl font-bold mb-2">Gamified Impact</h4>
                <p className="text-muted-foreground">Donors earn credits, badges, and streaks on our public leaderboard for saving food.</p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg">Z</div>
              <span className="font-bold text-xl tracking-tight text-white">ZeroPlate</span>
            </div>
            <p className="text-gray-400 max-w-sm">
              A food donation & rescue platform specifically built for Kerala. Connecting surplus food to those in need.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Platform</h4>
            <ul className="space-y-2">
              <li><Link href="/login" className="hover:text-primary transition-colors">Login</Link></li>
              <li><Link href="/signup/donor" className="hover:text-primary transition-colors">Become a Donor</Link></li>
              <li><Link href="/leaderboard" className="hover:text-primary transition-colors">Leaderboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} ZeroPlate Kerala. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return <span className={`inline-flex items-center ${className}`}>{children}</span>;
}
