import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { adminDb } from '@/lib/firebase/admin';

// Haversine formula copied for server-side use
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function POST(req: Request) {
  try {
    const { donationId, lat, lng } = await req.json();

    if (!donationId || !lat || !lng) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    // Fetch donation info
    const donationSnap = await adminDb.collection('donations').doc(donationId).get();
    if (!donationSnap.exists) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
    }
    const donation = donationSnap.data();

    // Fetch donor info
    const donorSnap = await adminDb.collection('users').doc(donation?.donorId).get();
    const donor = donorSnap.data();

    // Fetch consumers
    const consumersSnap = await adminDb.collection('users').where('role', '==', 'consumer').get();
    
    let smsSentCount = 0;

    for (const doc of consumersSnap.docs) {
      const consumer = doc.data();
      if (!consumer.location || !consumer.phone) continue;

      const distance = calculateDistance(lat, lng, consumer.location.lat, consumer.location.lng);
      
      if (distance <= 5) {
        // Check if already sent
        const logId = `${donationId}_${consumer.uid}`;
        const logSnap = await adminDb.collection('smsLogs').doc(logId).get();
        
        if (!logSnap.exists) {
          try {
            // Send SMS
            const messageStr = `ZeroPlate: ${donor?.name} has ${donation?.quantity} ${donation?.quantityUnit} of ${donation?.foodItems.join(', ')} near you (${distance.toFixed(1)}km away). Pickup: ${donation?.pickupAddress}. zeroplate.in`;
            
            await twilioClient.messages.create({
              body: messageStr.substring(0, 160), // Twilio limit
              from: process.env.TWILIO_PHONE_NUMBER,
              to: consumer.phone,
            });

            // Log it
            await adminDb.collection('smsLogs').doc(logId).set({
              donationId,
              consumerId: consumer.uid,
              phone: consumer.phone,
              status: 'sent',
              sentAt: new Date()
            });

            smsSentCount++;
          } catch (smsErr) {
            console.error("Twilio error for", consumer.phone, smsErr);
            
            await adminDb.collection('smsLogs').doc(logId).set({
              donationId,
              consumerId: consumer.uid,
              phone: consumer.phone,
              status: 'failed',
              error: (smsErr as Error).message,
              sentAt: new Date()
            });
          }
        }
      }
    }

    return NextResponse.json({ success: true, smsSentCount });

  } catch (error: any) {
    console.error('SMS trigger error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
