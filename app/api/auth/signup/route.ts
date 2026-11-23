import { connect } from "@/dbconfig/dbConfigurations";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";


connect();

export async function POST(request:NextRequest){
    try {
        const {fName,email,password} = await request.json();
        if(!fName || !email || !password){
            return NextResponse.json(
                {error:"Empty values"},
                {status:404}
            )
        }

        const userAvailiblity = await user.findOne({email});
        if(userAvailiblity){
            return NextResponse.json(
                {error:"Account already exists"},
                {status:401}
            )
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);

        const newUser = new user({
            fName,
            email,
            password:hashedPassword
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