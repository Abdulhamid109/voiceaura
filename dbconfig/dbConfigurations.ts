import mongoose from "mongoose";
import { NextResponse } from "next/server";


export async function connect(){
    try {
        await mongoose.connect(process.env.MONGO_URL!);
        const connection = mongoose.connection;
        connection.on("connected",()=>{
            console.log("Successfully connected to mongodb");
        });
        connection.on('error',()=>{
            console.log("Failed to connected to mongodb")
            process.exit(1);
        })
    } catch (error) {
        return NextResponse.json(
            {error:"failed to establish the mongodb connection"+error},
            {status:500}
        )
    }
}