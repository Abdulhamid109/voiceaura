import { connect } from "@/dbconfig/dbConfigurations";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

connect();

interface DecodedData{
    uid:string,
    email:string
}
export async function GET(request:NextRequest){
    try {
        // const {searchParams} = new URL(request.url);
        // const uid = searchParams.get("id");
        // if(!uid){
        //     return NextResponse.json(
        //         {error:'U-ID not found'},
        //         {status:404}
        //     )
        // } 
        // check the uid from frontend and the uid from the jwt is same or not...
        const token = request.cookies.get("token")?.value;
        const tokenverification = jwt.decode(token!) as DecodedData;
        console.log("Data"+tokenverification!.uid);
        // if(tokenverification!.uid !== uid){
        //     // console.log("Unauthorized User");
        //     return NextResponse.json(
        //         {error:"Unauthorized User"},
        //         {status:401}
        //     )
        // }
        const UserData = await user.findById(tokenverification!.uid);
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