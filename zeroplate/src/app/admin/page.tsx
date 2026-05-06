"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Package, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<any>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch('/api/admin/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error || 'Login failed');

      setData(result);
      setIsAuthenticated(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <Card className="w-full max-w-md bg-background shadow-xl">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-center mb-6">ZeroPlate Admin</h1>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Enter Admin Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <Button type="submit" className="w-full" disabled={isLoading || !password}>
                {isLoading ? "Authenticating..." : "Login"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <Button variant="outline" onClick={() => setIsAuthenticated(false)}>Logout</Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground font-medium mb-1">Total Users</p>
              <h3 className="text-3xl font-bold">{data.stats.totalUsers}</h3>
              <p className="text-xs text-muted-foreground mt-1">{data.stats.totalDonors} Donors • {data.stats.totalConsumers} Consumers</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground font-medium mb-1">Total Donations</p>
              <h3 className="text-3xl font-bold">{data.stats.totalDonations}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground font-medium mb-1">Active Listings</p>
              <h3 className="text-3xl font-bold text-primary">{data.stats.activeDonations}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground font-medium mb-1">SMS Alerts Sent</p>
              <h3 className="text-3xl font-bold text-accent">{data.stats.totalSmsSent}</h3>
            </CardContent>
          </Card>
        </div>

        {/* Data Tables */}
        <Tabs defaultValue="donors" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="donors"><Users className="w-4 h-4 mr-2" /> Donors</TabsTrigger>
            <TabsTrigger value="consumers"><Users className="w-4 h-4 mr-2" /> Consumers</TabsTrigger>
            <TabsTrigger value="donations"><Package className="w-4 h-4 mr-2" /> Donations</TabsTrigger>
            <TabsTrigger value="sms"><MessageSquare className="w-4 h-4 mr-2" /> SMS Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="donors">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3">Name</th>
                        <th className="px-6 py-3">Email</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.donors.map((d: any) => (
                        <tr key={d.id} className="border-b hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium">{d.name}</td>
                          <td className="px-6 py-4">{d.email}</td>
                          <td className="px-6 py-4"><Badge variant="outline">{d.donorType}</Badge></td>
                          <td className="px-6 py-4 truncate max-w-[200px]">{d.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="consumers">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3">Name</th>
                        <th className="px-6 py-3">Email</th>
                        <th className="px-6 py-3">Phone</th>
                        <th className="px-6 py-3">Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.consumers.map((c: any) => (
                        <tr key={c.id} className="border-b hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium">{c.name}</td>
                          <td className="px-6 py-4">{c.email}</td>
                          <td className="px-6 py-4">{c.phone}</td>
                          <td className="px-6 py-4 truncate max-w-[200px]">{c.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="donations">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3">Food Items</th>
                        <th className="px-6 py-3">Quantity</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Pickup Address</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.donations.map((d: any) => (
                        <tr key={d.id} className="border-b hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium">{d.foodItems?.join(", ")}</td>
                          <td className="px-6 py-4">{d.quantity} {d.quantityUnit}</td>
                          <td className="px-6 py-4">
                            <Badge className={d.status === 'active' ? 'bg-primary' : 'bg-gray-400'}>{d.status}</Badge>
                          </td>
                          <td className="px-6 py-4 truncate max-w-[200px]">{d.pickupAddress}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sms">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3">Consumer Phone</th>
                        <th className="px-6 py-3">Donation ID</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Sent At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.smsLogs.map((log: any) => (
                        <tr key={log.id} className="border-b hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium">{log.phone}</td>
                          <td className="px-6 py-4 truncate max-w-[150px]">{log.donationId}</td>
                          <td className="px-6 py-4">
                            <Badge className={log.status === 'sent' ? 'bg-primary' : 'bg-red-500'}>{log.status}</Badge>
                          </td>
                          <td className="px-6 py-4">
                            {log.sentAt ? new Date(log.sentAt._seconds * 1000).toLocaleString() : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
