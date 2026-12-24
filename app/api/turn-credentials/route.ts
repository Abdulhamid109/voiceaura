import { NextRequest, NextResponse } from "next/server";



export async function GET(request: NextRequest) {
    try {
        const turntokenid = process.env.TURN_TOKEN_ID!;
        const turnapikey = process.env.TURN_API_KEY!;

        if (!turntokenid || !turnapikey) {
            return NextResponse.json(
                { error: "TURN configuration missing" },
                { status: 400 }
            );
        }

        const response = await fetch(
            `https://rtc.live.cloudflare.com/v1/turn/keys/${turntokenid}/credentials/generate-ice-servers`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${turnapikey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ttl: 86400,
                }),
                cache: "no-store",
            }
        );

        if (!response.ok) {
            const error = await response.text();
            console.error("Cloudflare TURN error:", error);

            return NextResponse.json(
                { error: "Failed to generate TURN credentials" },
                { status: 502 }
            );
        }

        const creds = await response.json();
        return NextResponse.json(creds, {
            headers: {
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        return NextResponse.json(
            { error: "Internal server error -> " + error },
            { status: 500 }
        )
    }
}