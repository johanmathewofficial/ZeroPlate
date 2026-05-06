import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';

export async function POST(req: Request) {
  try {
    const { password } = await req.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch stats
    const usersSnap = await adminDb.collection('users').get();
    const donationsSnap = await adminDb.collection('donations').get();
    const smsLogsSnap = await adminDb.collection('smsLogs').get();

    let totalDonors = 0;
    let totalConsumers = 0;
    const donors: any[] = [];
    const consumers: any[] = [];

    usersSnap.forEach(doc => {
      const data = doc.data();
      if (data.role === 'donor') {
        totalDonors++;
        donors.push({ id: doc.id, ...data });
      } else {
        totalConsumers++;
        consumers.push({ id: doc.id, ...data });
      }
    });

    const donations: any[] = [];
    let activeDonations = 0;
    donationsSnap.forEach(doc => {
      const data = doc.data();
      if (data.status === 'active') activeDonations++;
      donations.push({ id: doc.id, ...data });
    });

    const smsLogs: any[] = [];
    smsLogsSnap.forEach(doc => {
      smsLogs.push({ id: doc.id, ...doc.data() });
    });

    return NextResponse.json({
      stats: {
        totalUsers: usersSnap.size,
        totalDonors,
        totalConsumers,
        totalDonations: donationsSnap.size,
        activeDonations,
        totalSmsSent: smsLogs.length
      },
      donors,
      consumers,
      donations,
      smsLogs
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
