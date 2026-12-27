import { connect } from "@/dbconfig/dbConfigurations";
import { GETTOKENDATA } from "@/helpers/getTokenData";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";


export async function DELETE(request:NextRequest){
    try {
        await connect();
        const uid = GETTOKENDATA(request);
        console.log("uid"+uid)
        if(!uid){
            return NextResponse.json(
                {error:"Unauthorized User"},
                {status:401}
            )
        }

        const deleteUser = await user.findByIdAndDelete(uid);
        const cookiedeleteresponse =  NextResponse.json(
            {success:true},
            {status:200}
        );
        cookiedeleteresponse.cookies.delete('token');
        return cookiedeleteresponse;
    } catch (error) {
        return NextResponse.json(
            {error:"Internal Server error -> "+error},
            {status:500}
        )
    }
}