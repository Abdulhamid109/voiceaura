import { redisClient } from "@/utils/redis";
import { NextRequest, NextResponse } from "next/server";



export async function POST(request: NextRequest) {
    try {
        const { OTP, email } = await request.json();
        if (!OTP) {
            return NextResponse.json(
                { error: "OTP not found" },
                { status: 404 }
            )
        }

        const OTPFromRedis = await redisClient.getex(`${email}-OTP`);
        if (!OTPFromRedis) {
            return NextResponse.json(
                { error: "OTP Expired" },
                { status: 404 }
            )
        }

        if (Number(OTPFromRedis) !== Number(OTP)) {
            return NextResponse.json(
                { error: "Invalid OTP" },
                { status: 401 }
            )
        }

        return NextResponse.json(
            {success:true,message:"OTP successfully authenticated"},
            {status:200}
        )
    } catch (error) {
        return NextResponse.json(
            { error: "Internal server error -> " + error },
            { status: 500 }
        )
    }
}