import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

export async function POST(req: Request) {
  try {
    const { dietaryPreference, healthCondition, donations } = await req.json();

    if (!donations || donations.length === 0) {
      return NextResponse.json({ matches: [] });
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    // Prepare prompt
    const donationsData = donations.map((d: any) => ({
      id: d.id,
      foodItems: d.foodItems,
      isVeg: d.isVeg,
      isHalal: d.isHalal,
      notes: d.notes,
    }));

    const prompt = `
You are an expert nutritionist AI. A consumer is looking for food donations near them.
Consumer Profile:
- Dietary Preference: ${dietaryPreference}
- Health Conditions/Notes: ${healthCondition || "None"}

Available Donations:
${JSON.stringify(donationsData, null, 2)}

Based on the consumer's profile and the available food donations, recommend the top 3 best matches.
If there are fewer than 3 suitable matches, return only those that fit. 
Return the output strictly as a JSON array of objects, where each object has:
- "donationId": the id of the donation
- "reason": A short 1-sentence explanation of why this is a good nutritional match for their specific profile.

Do not include markdown blocks or any other text, just the raw JSON array.
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3-8b-8192',
    });

    let rawText = chatCompletion.choices[0]?.message?.content || "[]";
    
    // Clean up if it returned markdown
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

    const matches = JSON.parse(rawText);

    return NextResponse.json({ matches });
  } catch (error: any) {
    console.error('AI match error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
