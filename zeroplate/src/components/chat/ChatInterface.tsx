"use client";

import { useState, useEffect, useRef } from "react";
import { db } from "@/lib/firebase/config";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc, updateDoc } from "firebase/firestore";
import { useAuth } from "@/lib/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, ArrowLeft, Package } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export function ChatInterface({ chatId }: { chatId: string }) {
  const { profile, loading } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [chatInfo, setChatInfo] = useState<any>(null);
  const [donationInfo, setDonationInfo] = useState<any>(null);
  const [otherUser, setOtherUser] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile) return;

    // Fetch chat meta info
    const fetchMeta = async () => {
      const chatSnap = await getDoc(doc(db, "chats", chatId));
      if (chatSnap.exists()) {
        const cData = chatSnap.data();
        setChatInfo(cData);

        // Fetch donation info
        const dSnap = await getDoc(doc(db, "donations", cData.donationId));
        if (dSnap.exists()) setDonationInfo(dSnap.data());

        // Fetch other user info
        const otherUserId = profile.role === "donor" ? cData.consumerId : cData.donorId;
        const uSnap = await getDoc(doc(db, "users", otherUserId));
        if (uSnap.exists()) setOtherUser(uSnap.data());
      }
    };
    fetchMeta();

    // Listen to messages
    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: any[] = [];
      snapshot.forEach(doc => {
        msgs.push({ id: doc.id, ...doc.data() });
      });
      setMessages(msgs);
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    });

    return () => unsubscribe();
  }, [chatId, profile]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !profile) return;

    const msgText = newMessage.trim();
    setNewMessage("");

    await addDoc(collection(db, "chats", chatId, "messages"), {
      senderId: profile.uid,
      text: msgText,
      timestamp: serverTimestamp(),
      read: false
    });

    await updateDoc(doc(db, "chats", chatId), {
      lastMessage: msgText,
      updatedAt: serverTimestamp()
    });
  };

  if (loading || !chatInfo) return <div className="h-screen flex items-center justify-center bg-background">Loading chat...</div>;

  const returnPath = profile?.role === "donor" ? "/donor/dashboard" : "/consumer/dashboard";

  return (
    <div className="flex flex-col h-screen max-h-screen bg-surface">
      {/* Header */}
      <header className="flex items-center px-4 py-3 bg-background border-b shadow-sm sticky top-0 z-10">
        <Link href={returnPath}>
          <Button variant="ghost" size="icon" className="mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center font-bold text-primary">
            {otherUser?.name?.charAt(0) || "U"}
          </div>
          <div>
            <h2 className="font-semibold text-foreground">{otherUser?.name || "Loading..."}</h2>
            <p className="text-xs text-muted-foreground capitalize">{otherUser?.role}</p>
          </div>
        </div>
      </header>

      {/* Donation Context Card */}
      {donationInfo && (
        <div className="p-3 bg-background border-b shadow-sm flex items-center gap-3 shrink-0">
          <div className="w-12 h-12 bg-gray-200 rounded object-cover overflow-hidden shrink-0">
            {donationInfo.imageUrls?.[0] ? (
              <img src={donationInfo.imageUrls[0]} alt="Food" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex justify-center items-center"><Package className="w-6 h-6 text-gray-400" /></div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{donationInfo.foodItems?.join(", ")}</p>
            <p className="text-xs text-muted-foreground">{donationInfo.quantity} {donationInfo.quantityUnit}</p>
          </div>
          <Badge variant={donationInfo.status === "active" ? "default" : "secondary"}>
            {donationInfo.status}
          </Badge>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.senderId === profile?.uid;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div 
                className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                  isMe 
                    ? profile?.role === 'donor' ? 'bg-primary text-white rounded-br-none' : 'bg-accent text-white rounded-br-none'
                    : 'bg-white border text-foreground rounded-bl-none'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              </div>
              <span className="text-[10px] text-muted-foreground mt-1 mx-1">
                {msg.timestamp ? new Date(msg.timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Sending..."}
              </span>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-background border-t">
        <form onSubmit={handleSendMessage} className="flex gap-2 max-w-4xl mx-auto">
          <Input 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-full bg-surface border-border focus-visible:ring-1"
          />
          <Button type="submit" size="icon" className="rounded-full shrink-0" disabled={!newMessage.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
