import { connect } from "@/dbconfig/dbConfigurations";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";


connect();

export async function POST(request:NextRequest){
    try {
        const {name,email} = await request.json();
        const updatedProfileData = await user.findOneAndUpdate({email},{fName:name},{new:true});
        return NextResponse.json(
            {data:updatedProfileData,success:true},
            {status:200}
        )
    } catch (error) {
        return NextResponse.json(
            {error:"Internal server error"+error},
            {status:500}
        )
    }
}