import { AuthEmailTemplate } from "@/components/authEmail-template";
import { connect } from "@/dbconfig/dbConfigurations";
import { generateOTP } from "@/helpers/OTPGeneration";
import user from "@/models/User.modal";
import { redisClient } from "@/utils/redis";
import resendClient from "@/utils/resend";
import { NextRequest, NextResponse } from "next/server";


export async function POST(request: NextRequest) {
    await connect();
    try {
        const { email,reason } = await request.json();
        if (!email) {
            return NextResponse.json(
                { error: "Kindly fill the email" },
                { status: 404 }
            )
        }

        

        const userCheck = await user.findOne({ email });
        if (!userCheck) {
            return NextResponse.json(
                { error: "Email not registered" },
                { status: 401 }
            )
        }

        const OTP = generateOTP();

        const { data, error } = await resendClient.emails.send({
            from: "voiceaura auth <auth@voiceaura.co.in>",
            to: email,
            subject: "Your VoiceAura verification code",
            react: AuthEmailTemplate({ email, OTP, reason: reason===""?"password":"signup" })
        });

        console.log("Data -> " + data);
        if (error) {
            console.log("Something went wrong while sending the email ->" + error);
            return NextResponse.json(
                { error: "Something went wrong" + error },
                { status: 500 }
            )
        }

        await redisClient.setex(`${email}-OTP`,300,OTP);

        return NextResponse.json(
            { success: true, message: "OTP sent successfully" },
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json(
            { error: "Internal server error -> " + error },
            { status: 500 }
        )
    }
}