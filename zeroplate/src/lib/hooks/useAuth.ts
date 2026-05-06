"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { useRouter } from "next/navigation";

export interface UserProfile {
  uid: string;
  role: "donor" | "consumer";
  name: string;
  email: string;
  location?: { lat: number; lng: number };
  [key: string]: any;
}

export function useAuth(requiredRole?: "donor" | "consumer" | "admin") {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as UserProfile;
            setProfile(userData);

            // Role check
            if (requiredRole && userData.role !== requiredRole) {
              router.push(`/${userData.role}/dashboard`);
            }
          } else {
            // User exists in Auth but not in Firestore
            if (requiredRole) {
              router.push("/login");
            }
          }
        } catch (error) {
          console.error("Error fetching user role", error);
        }
      } else {
        setUser(null);
        setProfile(null);
        if (requiredRole) {
          router.push("/login");
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [requiredRole, router]);

  return { user, profile, loading };
}
