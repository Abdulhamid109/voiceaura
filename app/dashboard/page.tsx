
"use client"
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Phone, Send, Video } from 'lucide-react';
import { useRouter } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react';
// import crypto from "crypto";
// import { Socket } from 'socket.io-client';

const Page = () => {
    // const { id } = useParams();


    const [uidCheck, setuidCheck] = useState<boolean>(true);
    const [email, setEmail] = useState<string>("");
    const [name, setName] = useState<string>("");
    const [roomName, setRoomName] = useState<string>("");
    const router = useRouter();

    const UIDValidation = async () => {
        try {
            const response = await fetch(`/api/profile`, {
                headers: { "Content-Type": "application/json" },
                method: "GET"
            });

            if (response.status !== 200) {
                setuidCheck(false);
            }
            if (response.status === 200) {
                const resbody = await response.json();
                console.log("Email -> " + resbody.data.email)
                setEmail(resbody.data.email);
                setName(resbody.data.fName);
                setuidCheck(true);
            }
        } catch (error) {
            console.log("Failed to perfomr the functionality -> " + error);
        }
    }

    useEffect(() => {
        const uidcheck = () => {
            UIDValidation();
        }
        uidcheck();
    }, []);

    // named-based roomid generation
//     function slugify(name: string) {
//     return name
//         .toLowerCase()
//         .trim()
//         .replace(/[^a-z0-9]+/g, "-")
//         .replace(/^-+|-+$/g, "");
// }

// async function roomIdFromName(name: string) {
//     const slug = slugify(name);

//     if (!slug) {
//         throw new Error("Invalid room name");
//     }

//     const data = new TextEncoder().encode(slug);

//     const hashBuffer = await crypto.subtle.digest("SHA-256", data);

//     const hash = Array.from(new Uint8Array(hashBuffer))
//         .map(byte => byte.toString(16).padStart(2, "0"))
//         .join("")
//         .slice(0, 6);

//     return `${slug}-${hash}`;
// }

// const JoinMeeting = async (roomId) => {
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
    return (
        uidCheck ? (
            <Suspense>
                <div>
                    <Navbar />
                    <section className='flex justify-center items-center max-w-full gap-8 mt-15 flex-wrap'>
                        <Dialog onOpenChange={UIDValidation} >
                            <DialogTrigger>
                                <div className='hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-gray-500 to-gray-800 flex flex-col justify-center items-center gap-4 p-10 rounded-xl backdrop-blur-2xl shadow-2xl shadow-black/15'>
                                    <Phone />

                                    <h5 className='font-semibold'>
                                        Initiate voice Call
                                    </h5>
                                </div>
                            </DialogTrigger>
                            <DialogContent showCloseButton={false}>
                                <DialogTitle>
                                    <h6 className='text-xl text-center'>Start Your Audio Communication</h6>
                                </DialogTitle>
                                <input type="text" placeholder='Name' value={name} className='p-4 min-w-[40ch] rounded-2xl focus:outline focus:border focus:border-blue-900 tracking-wider  bg-zinc-950' />
                                <input type="text" placeholder='Gmail' disabled value={email} className='p-4 min-w-[40ch] rounded-2xl focus:outline focus:border focus:border-blue-900 tracking-wider  bg-zinc-950' />
                                <input type="text"
                                    onChange={(e) => setRoomName(e.target.value)}
                                    placeholder='RoomName' className='p-4 min-w-[40ch] rounded-2xl focus:outline  focus:border focus:border-blue-900 tracking-wider  bg-zinc-950' />

                                <input type="email" placeholder='Recipient email address' className='p-4 min-w-[40ch] rounded-2xl focus:outline  focus:border focus:border-blue-900 tracking-wider  bg-zinc-950' />
                                <DialogClose>
                                    <Button className={'w-full'} onClick={() => {
                                    //the random roomid should be created and need to emit the websocket connection from here
                                    const roomid = crypto.randomUUID();
                                    console.log("roomid -> "+roomid);
                                    // JoinMeeting(roomid);
                                    router.push(`/call/${roomName}/${roomid}`);
                                }} >Start Meeting</Button>
                                </DialogClose>
                            </DialogContent>
                        </Dialog>
                        <div className='hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-gray-500 to-gray-800 flex flex-col justify-center items-center gap-4 p-10 rounded-xl backdrop-blur-2xl shadow-2xl shadow-black/15'>
                            <Video />
                            <h5 className='font-semibold'>Initiate voice Call</h5>
                        </div>
                        <div 
                        onClick={()=>{
                            const roomid = crypto.randomUUID();
                            router.push(`/share/fileShare/${roomid}`);
                        }}
                        className='cursor-pointer hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-gray-500 to-gray-800 flex flex-col justify-center items-center gap-4 p-10 rounded-xl backdrop-blur-2xl shadow-2xl shadow-black/15'>
                            <Send />
                            <h5 className='font-semibold'>Initiate File sharing <span className='font-thin text-[13px] text-red-800'>(beta)</span></h5>
                        </div>
                    </section>
                    <div className='flex justify-center items-center mt-15'>
                        or
                    </div>
                    <section className='max-w-full flex justify-center items-center mt-10'>
                        <input type="url" placeholder='Paste Your meeting Link' className='p-4 min-w-[40ch] rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900' />
                    </section>
                    <section className='max-w-full flex justify-center items-center mt-10'>
                        <button className='rounded-full p-2 hover:bg-linear-to-t hover:from-blue-700 hover:to-blue-900 hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-blue-900 to-blue-500'>Start new communication</button>

                    </section>
                </div>
            </Suspense>
        ) : (
            <div className='flex justify-center items-center max-w-full relative top-[10vh] text-xl text-center font-bold'>No Data found with this associated id - </div>
        )
    )
}

export default Page