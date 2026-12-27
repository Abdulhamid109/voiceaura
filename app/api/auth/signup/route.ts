import { connect } from "@/dbconfig/dbConfigurations";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";
import { redisClient } from "@/utils/redis";

interface SignupData {
    name: string;
    email: string;
    password: string;
}

export async function POST(request: NextRequest) {
    try {
        await connect();

        const { OTP,email } = await request.json();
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


        const signUpData = await redisClient.getex<SignupData>(
            `${email}-Data`
        );

        if (!signUpData) {
            return NextResponse.json(
                { success: false, message: "Signup data expired or not found." },
                { status: 404 }
            );
        }

        console.log("Data from Redis:", signUpData);

        const newUser = new user({
            fName: signUpData.name,
            email: signUpData.email,
            password: signUpData.password
        });

        await newUser.save();

        await redisClient.del(`${email}-Data`);

        return NextResponse.json(
            { success: true, message: "Account successfully created!" },
            { status: 200 }
        );

    } catch (error) {
        console.error("Internal server error:", error);

        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}