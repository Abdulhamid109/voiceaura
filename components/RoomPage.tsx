"use client"
import React, { useEffect, useRef } from 'react'
import { motion } from "framer-motion";
import { Button } from './ui/button';
import { PhoneIcon } from 'lucide-react';
import { createSocket } from '@/utils/socket';

const RoomPage = ({ room, userid }: { room: string, userid: string[] }) => {

    const contrainstsred = useRef<HTMLDivElement>(null);

    const socketInitialization = async () => {
        try {
            const socket = createSocket();
            socket.connect();
            socket.on("connect", () => {
                console.log("Connected to signalling server!");
                console.log("Socket ID:", socket.id);
            });

            socket.emit("uid",({"id":userid}))
        } catch (error) {
            console.log("Error =>" + error);
        }
    }

    useEffect(() => {
        // socketInitialization();
    }, [])
    return (
        <main ref={contrainstsred} className="relative w-screen h-screen overflow-hidden">

            {/* Background layer */}
            <section className="fixed inset-0 flex justify-center items-center bg-black/20 -z-10">
                <h1 className='text-9xl rounded-2xl bg-gray-600 p-10'>Andrew</h1>
            </section>

            <section className='flex justify-center items-center underline text-xl'>
                {room}
            </section>

            <motion.div
                drag
                dragConstraints={contrainstsred}
                dragMomentum={false}
                className="absolute top-20 left-20 z-10 cursor-grab"
            >
                <div className="rounded-md p-3 bg-linear-to-l from-gray-500 to-green-700">
                    <h1 className="text-7xl p-5 bg-linear-to-t from-blue-600 to-blue-900 rounded-full">You</h1>
                </div>
            </motion.div>


            <section className='flex justify-end items-center flex-col min-h-screen'>
                <Button className={`bg-red-600 mb-10 text-white font-thin `}>End Call <PhoneIcon /> </Button>
            </section>

        </main>
    );

}

export default RoomPage