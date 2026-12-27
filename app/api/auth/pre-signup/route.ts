import { AuthEmailTemplate } from "@/components/authEmail-template";
import { connect } from "@/dbconfig/dbConfigurations";
import { generateOTP } from "@/helpers/OTPGeneration";
import { SignupRateLimit } from "@/lib/rate-limit";
import user from "@/models/User.modal";
import { redisClient } from "@/utils/redis";
import resendClient from "@/utils/resend";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";



export async function POST(request:NextRequest){
    await connect();
    try {
        const {name,email,password} = await request.json();
        if(!name || !email ||!password){
            return NextResponse.json(
                {error:"Empty fields"},
                {status:404}
            )
        }
        const userCheck = await user.findOne({email});
        if(userCheck){
            return NextResponse.json(
                {error:"User already exists"},
                {status:401}
            )
        }

        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";

        const ratelimitcheck = await SignupRateLimit(ip,email);
        if(!ratelimitcheck.success){
            return NextResponse.json(
                {
                    success: false,
                    message: "Too many signup attempts. Please try again later.",
                },
                {
                    status: 429,
                    headers: {
                        "Retry-After": String(
                            Math.max(
                                1,
                                Math.ceil((ratelimitcheck.reset - Date.now()) / 1000)
                            )
                        ),
                    },
                }
            );
        }

        const OTP = generateOTP();

        const {data,error} = await resendClient.emails.send({
            from:"voiceaura auth <auth@voiceaura.co.in>",
            to:email,
            subject:"Your VoiceAura verification code",
            react:AuthEmailTemplate({email,OTP,reason:"signup"})
        });

        console.log("Data -> "+data);
        if(error){
            console.log("Something went wrong while sending the email ->"+error);
            return NextResponse.json(
                {error:"Something went wrong"+error},
                {status:500}
            )
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);
        await redisClient.setex(`${email}-OTP`,300,OTP);
        await redisClient.setex(`${email}-Data`,300,JSON.stringify({
            name,
            email,
            password:hashedPassword
        }));

        return NextResponse.json(
            {success:true,message:"OTP sent successfully"},
            {status:200}
        )
    } catch (error) {
        return NextResponse.json(
            {error:"Internal Server error -> "+error},
            {status:500}
        )
    }
}