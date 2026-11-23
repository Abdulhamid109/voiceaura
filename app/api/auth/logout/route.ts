import { NextResponse } from "next/server";


export async function GET() {
    try {
        const response = NextResponse.json(
            { success: true },
            { status: 200 }
        );
        response.cookies.delete("token");
        return response;
    } catch (error) {
        return NextResponse.json(
            { error: "Internal Server error->" + error },
            { status: 500 }
        )
    }
}