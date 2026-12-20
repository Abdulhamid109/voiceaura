// Openai's dedicated translation auth flow

import { NextRequest, NextResponse } from "next/server";



const ALLOWED_LANGUAGES = ["en", "hi"]

export async function POST(request: NextRequest) {
    try {
        const { traggetedLang } = await request.json();
        // if (!ALLOWED_LANGUAGES.includes(traggetedLang)) {
        //     return NextResponse.json(
        //         { error: "Unsupported target language" },
        //         { status: 400 }
        //     );
        // }

        if (!process.env.OPENAI_API_KEY!) {
            return NextResponse.json(
                { error: "OpenAI API key is not configured" },
                { status: 500 }
            );
        }

        //creating an translation session for browser
        const response = await fetch(
            "https://api.openai.com/v1/realtime/translations/client_secrets",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${process.env.OPENAI_API_KEY!}`,
                    "content-Type": "application/json"
                },
                body: JSON.stringify({
                    session: {
                        model: "gpt-realtime-translate",
                        audio: {
                            output: {
                                language: traggetedLang
                            }
                        }
                    }
                })
            }
        );

        const data = await response.json();
        if (!response.ok) {
            console.error("OpenAI error:", data);
            return NextResponse.json(
                { error: "Could not create translation session", details: data },
                { status: response.status }
            );
        }

        return NextResponse.json(data, {
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        return NextResponse.json(
            { error: "Internal Server error" + error },
            { status: 500 }
        )
    }
}