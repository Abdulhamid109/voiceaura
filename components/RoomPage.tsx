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
    const [status, setStatus] = useState("Not connected");

    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localMediaStreamRef = useRef<MediaStream | null>(null);
    const remoteAudioRef = useRef<HTMLAudioElement | null>(null);

    const peerIdRef = useRef<string | null>(null);

    // ICE candidates may arrive before the remote description.
    const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);


    const createPeerConnection = () => {
        if (peerConnectionRef.current) {
            return peerConnectionRef.current;
        }

        console.log("Creating the new peer connection");

        const pc = new RTCPeerConnection({
            iceServers: [
                {
                    urls: "stun:stun.l.google.com:19302"
                }
            ]
        });

        peerConnectionRef.current = pc;

        // addig the audio(Media) stream
        const localStream = localMediaStreamRef.current;
        if (!localStream) {
            throw new Error("Microphone not found!")
        }

        localStream.getTracks().forEach((track) => {
            pc.addTrack(track, localStream)
        });

        // ice candidate event-transmition
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                console.log("Ice -candidates ->" + event.candidate)
            }

            socketRef.current?.emit(
                'webrtc-ice-candidates',
                {
                    peerId: peerIdRef.current,
                    candidate: event.candidate.toJSON()
                }
            )
        };

        // audio receving event
        pc.ontrack = (event) => {
            console.log("Remote audio received");
            if (remoteAudioRef.current) {
                const remoteStream = event.streams[0] ?? new MediaStream([event.track]);
                remoteAudioRef.current.srcObject = remoteStream;
                remoteAudioRef.current.play().catch((error) => {
                    console.log("Playback needs user interaction:", error);
                })
            }
        };

        // connection state checking
        pc.onconnectionstatechange = () => {
            console.log("Connection status -> ", pc.connectionState);
            setStatus(pc.connectionState);
        };

        pc.oniceconnectionstatechange = () => {
            console.log("ICE state:", pc.iceConnectionState);
        }

        return pc;
    }

    // adding the recieved ice candiates
    async function flusingPendingIceCandidates() {
        const pc = peerConnectionRef.current;

        if (!pc || !pc.remoteDescription) return;

        const candidates = pendingCandidatesRef.current;
        peerConnectionRef.current = [];

        for (const candidate of candidates) {
            await pc.addIceCandidate(
                new RTCIceCandidate(candidate)
            )
        }
    }

    async function startCall() {
        try {
            setStatus("Requesting microphone...");
            const stream =
                await navigator.mediaDevices.getUserMedia({
                    audio: true,
                    video: false
                });

            localMediaStreamRef.current = stream;

            console.log("Microphone access granted");


        } catch (error) {
            console.log("failed to start the call -> " + error);
        }
    }


    // const socketInitialization = async () => {
    //     try {
    //         const socket = createSocket();
    //         socket.connect();
    //         socket.on("connect", () => {
    //             console.log("Connected to signalling server!");
    //             console.log("Socket ID:", socket.id);
    //         });

    //         socket.emit("uid",({"id":userid}))
    //     } catch (error) {
    //         console.log("Error =>" + error);
    //     }
    // }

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

        socket.on("notify-peers", async (data) => {
            console.log("Peer joined:", data.peerId);
            peerIdRef.current = data.peerId;

            // user creates an sdp offer
            const pc = createPeerConnection();
            const offer = await pc.createOffer();
            await pc.setRemoteDescription(offer);

            console.log("Sending the SDP offer....")
            socket.emit('webrtc-offer', {
                "peerId": data.peerId,
                offer
            });
        });

        // recived offer
        socket.on('webrtc-offer', async ({ from, Offer }) => {
            console.log("Received the sdp offer");
            peerIdRef.current = from;
            const pc = createPeerConnection();

            await pc.setRemoteDescription(
                new RTCSessionDescription(Offer)
            );

            await flusingPendingIceCandidates();

            // creating our anser
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            console.log("Sending answer");
            socket.emit('webrtc-answer', {
                peerId: from,
                answer: pc.localDescription
            })
        });

        //receiving the anser
        socket.on('webrtc-answer', async ({ answer }) => {
            console.log("Received SDP answer");
            const pc = peerConnectionRef.current;
            if (!pc) {
                console.log("No connection found")
                return;
            }

            await pc.setRemoteDescription(
                new RTCSessionDescription(answer)
            );

            await flusingPendingIceCandidates();
        });


        // getting the ice candidtes
        socket.on("webrtc-ice-candidate", async ({ candidate }) => {

            console.log("Received ICE candidate");

            const pc = peerConnectionRef.current;

            // The offer/answer may not have arrived yet.
            if (!pc || !pc.remoteDescription) {

                pendingCandidatesRef.current.push(candidate);

                return;

            }

            await pc.addIceCandidate(
                new RTCIceCandidate(candidate)
            );

        }
        );



        socket.on("peer-left", () => {

            console.log("Other user left");

            setStatus("Other participant disconnected");

            peerConnectionRef.current?.close();

            peerConnectionRef.current = null;

            peerIdRef.current = null;

            pendingCandidatesRef.current = [];

            if (remoteAudioRef.current) {
                remoteAudioRef.current.srcObject = null;
            }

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