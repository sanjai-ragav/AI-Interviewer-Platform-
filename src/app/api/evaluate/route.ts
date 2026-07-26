import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const callId = req.nextUrl.searchParams.get("callId");

  if (!callId) {
    return NextResponse.json({ error: "callId is required" }, { status: 400 });
  }

  const vapiPrivateKey = process.env.VAPI_PRIVATE_KEY;
  if (!vapiPrivateKey) {
    return NextResponse.json({ error: "VAPI_PRIVATE_KEY is not configured" }, { status: 500 });
  }

  try {
    const response = await fetch(`https://api.vapi.ai/call/${callId}`, {
      headers: {
        "Authorization": `Bearer ${vapiPrivateKey}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Vapi API Error:", errorText);
      return NextResponse.json({ error: "Failed to fetch call data from Vapi" }, { status: response.status });
    }

    const data = await response.json();

    // Vapi stores the structured data under analysis.structuredData
    const analysis = data?.analysis?.structuredData || null;
    
    // If analysis is still generating, we might not have it yet
    const status = data?.status; // e.g. "ended"
    
    return NextResponse.json({ 
      status, 
      analysis 
    });

  } catch (error) {
    console.error("Error fetching Vapi call:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
