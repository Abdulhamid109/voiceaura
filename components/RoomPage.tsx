"use client"
import React, { useEffect, useRef, useState } from 'react'
import { motion } from "framer-motion";
import { Button } from './ui/button';
import { PhoneIcon } from 'lucide-react';
import { createSocket } from '@/utils/socket';
import { Socket } from 'socket.io-client';

const RoomPage = ({ room, userid }: { room: string, userid: string }) => {
    // userid is only the roomid
    const contrainstsred = useRef<HTMLDivElement>(null);
    const [roomID, setRoomID] = useState<string>("");
        const socketRef = useRef<Socket | null>(null);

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

    // const JoinMeeting = async (roomId:string) => {
    //     try {
    //         const socket = createSocket();
    
    //         socketRef.current = socket;
    
    //         // Wait for the actual Socket.IO connection
    //         // await new Promise<void>((resolve, reject) => {
    //         //     socket.once("connect", () => resolve());
    //         //     socket.once("connect_error", reject);
    
    //         // });
    //         socket.connect();
    //         socket.on("connect", () => {
    //                 console.log("Connected to signalling server!");
    //                 console.log("Socket ID:", socket.id);
    
    
    //                 console.log("Connected:", socket.id);
    //                 console.log("Room ID:", roomId);
                    
                            
    //                         // const roomId = Math.random().toString(36).slice(2, 10);
    //                         // const roomId = await roomIdFromName(roomName);
                    
                    
    //                         socket.emit("join-room", { "roomID":roomId });
    //                         // Register response listener before joining
    //                         socket.once("room-joined", (data) => {
    //                             console.log("Successfully joined:", data);
    //                             setRoomID(roomId);
    //                         });
    
    //                         //notifying the peers
    //                         socket.on("notify-peers",(data)=>{
    //                             console.log("Peers joined id -> "+data.peerId)
    //                         })
                    
    //             });
    
    //             // listen the notification of the users joining into the room
    
    //     } catch (error) {
    //         console.error("Join meeting error:", error);
    //     }
    // };

    useEffect(() => {
        // socketInitialization();
        // JoinMeeting(userid);
    }, [])

    useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on("connect", () => {
        console.log("Connected:", socket.id, "Room:", userid);
        socket.emit("join-room", { roomID: userid });
    });

    socket.on("room-joined", (data) => {
        console.log("Joined:", data);  
        setRoomID(data.roomID);
    });

    socket.on("notify-peers", (data) => {
        console.log("Peer joined:", data.peerId);
    });

    socket.on("error-message", (msg) => console.warn(msg));

    socket.connect();

    return () => {
        socket.off();
        socket.disconnect();
    };
}, [userid]);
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