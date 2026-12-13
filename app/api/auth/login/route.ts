import { connect } from "@/dbconfig/dbConfigurations";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


connect();
interface data{
    email:string;
    password:string
}
export async function POST(request:NextRequest){
    try {
        const {email,password}:data = await request.json();
        if(!email || !password){
            return NextResponse.json(
                {error:"Empty values"},
                {status:404}
            )
        }
        const userAvailiblity = await user.findOne({email});
        if(!userAvailiblity){
            return NextResponse.json(
                {error:"Account not found"},
                {status:401}
            );
        }
        const result = await bcrypt.compare(password,userAvailiblity.password);
        if(!result){
            return NextResponse.json(
                {error:"Invalid credentails"},
                {status:401}
            )
        }
        const payload = {
            email,
            uid:userAvailiblity._id
        }

        const token = jwt.sign(payload,process.env.SECRET_KEY!,{expiresIn:'1d'});
        const response = NextResponse.json(
            {success:true,id:userAvailiblity._id},
            {status:200}
        )
        response.cookies.set('token',token);
        return response;
    } catch (error) {
        return NextResponse.json(
            {error:"Internal Server error->"+error},
            {status:500}
        )
    }
}