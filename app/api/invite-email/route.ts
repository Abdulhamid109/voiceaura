import { InviteEmailTemplate } from "@/components/inviteEmail-template";
import resendClient from "@/utils/resend";
import { NextRequest, NextResponse } from "next/server";


export async function POST(request:NextRequest){
    try {
        const {fName,inviteLink,recipient} = await request.json();
        if(!fName || !inviteLink || !recipient){
            return NextResponse.json(
                {error:"Invite user access"},
                {status:401}
            )
        }

        const {data,error} = await resendClient.emails.send({
            from: `${fName} <invitation@voiceaura.co.in>`,
            to:recipient,
            subject:"Meeting invitation Link",
            react:InviteEmailTemplate({fName,inviteLink})
        });

        if(error){
            console.log("Error ->"+error.message)
            return NextResponse.json({error:error.message},{status:500})
        }

        return NextResponse.json(data);
    } catch (error) {
        console.log("Error -> "+error);
        return NextResponse.json(
            {error:"Internal Server error -> "+error},
            {status:500}
        )
    }
}