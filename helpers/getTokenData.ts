import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken';

interface Data{
    uid:string;
    email:string;
}
export async function GETTOKENDATA(request:NextRequest){
    try {
        const token = await request.cookies.get('token')?.value;
        const payloadData = jwt.verify(token!,process.env.SECRET_KEY!) as Data;
        return payloadData.uid;
    } catch (error) {
        return NextResponse.json(
            {error:"Internal server error ->"+error},
            {status:500}
        )
    }
}