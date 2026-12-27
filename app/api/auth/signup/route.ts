import { connect } from "@/dbconfig/dbConfigurations";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { redisClient } from "@/utils/redis";


interface Data{
    name:string;
    email:string;
    password:string;
}

export async function POST(request:NextRequest){
    await connect();
    try {
        const {email} = await request.json();
        const Data:string = await redisClient.getex(`${email}-Data`);

        const signUpData:Data = JSON.parse(Data);
        const newUser = new user({
            fName:signUpData.name,
            email:signUpData.email,
            password:signUpData.password
        });

        const savedUser = await newUser.save();
        console.log("User"+savedUser);
        return NextResponse.json(
            {success:true,message:"Account successfully created!"},
            {status:200}
        )
    } catch (error) {
        return NextResponse.json(
            {error:"Internal server error -> "+error},
            {status:500}
        )
    }
}