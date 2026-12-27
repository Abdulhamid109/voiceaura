import { connect } from "@/dbconfig/dbConfigurations";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import user from "@/models/User.modal";


export async function POST(request: NextRequest) {
    await connect();
    try {
        const {password,email} = await request.json();
        if(!password){
            return NextResponse.json(
                {error:"Password not found"},
                {status:404}
            )
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

        const updatedPassword = await user.findOneAndUpdate({email},{
            password:hashedPassword
        });

        return NextResponse.json(
            {success:true,message:"Successfully updated the Password"},
            {status:200}
        )
        
    } catch (error) {
        return NextResponse.json(
            { error: "Internal server error -> " + error },
            { status: 500 }
        )
    }
}