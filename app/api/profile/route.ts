import { connect } from "@/dbconfig/dbConfigurations";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { GETTOKENDATA } from "@/helpers/getTokenData";

connect();

export async function GET(request:NextRequest){
    const uid = GETTOKENDATA(request);
    if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
    try {
        console.log("UID - "+uid);
        const UserData = await user.findById(uid);
        return NextResponse.json(
            {success:true,data:UserData},
            {status:200}
        )
    } catch (error) {
        console.log("Error -> "+error);
        return NextResponse.json(
            {error:"Internal Server error -> "+error},
            {status:500}
        )
    }
}