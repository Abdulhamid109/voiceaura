"use client"
import React, { useEffect, useRef, useState } from 'react'
import { motion } from "framer-motion";
import { Button } from './ui/button';
import { PhoneIcon } from 'lucide-react';
import { createSocket } from '@/utils/socket';
import { Socket } from 'socket.io-client';
import { useRouter } from 'next/navigation';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './ui/dialog';

const RoomPage = ({ room, userid }: { room: string, userid: string }) => {
    // userid is only the roomid
    const contrainstsred = useRef<HTMLDivElement>(null);
    const [roomID, setRoomID] = useState<string>("");
    const socketRef = useRef<Socket | null>(null);
    const [status, setStatus] = useState("Not connected");
    const [micStatus, setMicStatus] = useState<boolean>(false);

    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localMediaStreamRef = useRef<MediaStream | null>(null);
    const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
    const peerIdRef = useRef<string | null>(null);
    const [communicationStatus, setCommunicationStatus] = useState<boolean>(false);
    const [Timer, setTimer] = useState(5);

    const router = useRouter();

    // ICE candidates may arrive before the remote description.
    const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);


    const createPeerConnection = () => {
        if (peerConnectionRef.current) {
            return peerConnectionRef.current;
        }

        const localStream = localMediaStreamRef.current;
        if (!localStream) {
            throw new Error("Microphone not found!")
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


        localStream.getTracks().forEach((track) => {
            pc.addTrack(track, localStream)
        });

        // ice candidate event-transmition
        pc.onicecandidate = (event) => {
            if (!event.candidate) {
                console.log("Ice -candidates ->" + event.candidate);
                return;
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
            console.log("Remote track received:", event.track);
            console.log("Track kind:", event.track.kind);
            console.log("Track enabled:", event.track.enabled);
            console.log("Track muted:", event.track.muted);
            console.log("Track readyState:", event.track.readyState);
            console.log("Streams:", event.streams);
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
        pendingCandidatesRef.current = [];

        for (const candidate of candidates) {
            await pc.addIceCandidate(
                new RTCIceCandidate(candidate)
            )
        }
    }

    async function StartCall() {
        try {
            setStatus("Started Call and waiting for Peer");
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
        let cancelled = false;
        let socket: Socket | null = null;

        const initializeCall = async () => {
            try {
                // STEP 1: Get microphone access FIRST
                setStatus("Started Call and waiting for Peer...");

                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: true,
                    video: false,
                });

                if (cancelled) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                }

                // STEP 2: Save stream before creating peer connection
                localMediaStreamRef.current = stream;

                console.log("Microphone ready:", stream.getAudioTracks());

                // STEP 3: Create socket
                socket = createSocket();
                socketRef.current = socket;

                // Register all listeners BEFORE connecting
                socket.on("connect", () => {
                    console.log("Connected:", socket?.id);

                    socket?.emit("join-room", {
                        roomID: userid,
                    });
                });

                socket.on("room-joined", (data) => {
                    console.log("Joined room:", data);
                    setRoomID(data.roomID);
                });

                socket.on("notify-peers", async ({ peerId }) => {
                    try {
                        console.log("Peer joined:", peerId);

                        peerIdRef.current = peerId;

                        const pc = createPeerConnection();

                        const offer = await pc.createOffer();

                        // IMPORTANT: Offerer sets LOCAL description
                        await pc.setLocalDescription(offer);

                        socket?.emit("webrtc-offer", {
                            peerId,
                            Offer: pc.localDescription,
                        });

                    } catch (error) {
                        console.error("Offer creation failed:", error);
                    }
                });

                socket.on("webrtc-offer", async ({ from, Offer }) => {
                    try {
                        console.log("Received offer from:", from);

                        peerIdRef.current = from;

                        const pc = createPeerConnection();

                        await pc.setRemoteDescription(
                            new RTCSessionDescription(Offer)
                        );

                        await flusingPendingIceCandidates();

                        const answer = await pc.createAnswer();

                        await pc.setLocalDescription(answer);

                        socket?.emit("webrtc-answer", {
                            peerId: from,
                            answer: pc.localDescription,
                        });

                    } catch (error) {
                        console.error("Answer creation failed:", error);
                    }
                });

                socket.on("webrtc-answer", async ({ answer }) => {
                    try {
                        const pc = peerConnectionRef.current;

                        if (!pc) return;

                        await pc.setRemoteDescription(
                            new RTCSessionDescription(answer)
                        );

                        await flusingPendingIceCandidates();

                    } catch (error) {
                        console.error("Setting answer failed:", error);
                    }
                });

                socket.on("webrtc-ice-candidates", async ({ candidate }) => {
                    try {
                        const pc = peerConnectionRef.current;

                        if (!pc || !pc.remoteDescription) {
                            pendingCandidatesRef.current.push(candidate);
                            return;
                        }

                        await pc.addIceCandidate(
                            new RTCIceCandidate(candidate)
                        );

                    } catch (error) {
                        console.error("Adding ICE candidate failed:", error);
                    }
                });

                socket.on("peer-left", () => {
                    console.log("Other participant disconnected");

                    peerConnectionRef.current?.close();
                    peerConnectionRef.current = null;
                    peerIdRef.current = null;
                    pendingCandidatesRef.current = [];

                    if (remoteAudioRef.current) {
                        remoteAudioRef.current.srcObject = null;
                    }

                    setStatus("Other participant disconnected");
                });

                socket.on("error-message", (message) => {
                    console.error("Server:", message);
                });

                // STEP 4: Connect only after microphone and listeners are ready
                socket.connect();

            } catch (error) {
                console.error("Call initialization failed:", error);
                setStatus("Unable to initialize call");
            }
        };

        initializeCall();

        return () => {
            cancelled = true;

            socket?.disconnect();

            if (socketRef.current === socket) {
                socketRef.current = null;
            }

            peerConnectionRef.current?.close();
            peerConnectionRef.current = null;

            localMediaStreamRef.current?.getTracks().forEach(track => {
                track.stop();
            });

            localMediaStreamRef.current = null;
        };

    }, [userid]);

    const toggleMicrophone = () => {
        const stream = localMediaStreamRef.current;
        if (!stream) return;
        const audiotrack = stream.getAudioTracks()[0];
        if (!audiotrack) return;
        audiotrack.enabled = !audiotrack.enabled;
        setMicStatus(audiotrack.enabled);
    }

    const endCall = () => {
        // Notify the other peer
        socketRef.current?.emit("leave-room");

        // Disconnect signaling socket
        socketRef.current?.disconnect();
        socketRef.current = null;

        // Close WebRTC connection
        const pc = peerConnectionRef.current;

        if (pc && typeof pc.close === "function") {
            pc.close();
        }

        peerConnectionRef.current = null;

        // Stop microphone tracks
        localMediaStreamRef.current?.getTracks().forEach((track) => {
            track.stop();
        });

        localMediaStreamRef.current = null;

        // Clear remaining references
        peerIdRef.current = null;
        pendingCandidatesRef.current = [];

        // Clear remote audio
        if (remoteAudioRef.current) {
            remoteAudioRef.current.pause();
            remoteAudioRef.current.srcObject = null;
        }

        setMicStatus(true);
        setStatus("Call ended");
        setCommunicationStatus(true);
    };



    useEffect(() => {
        if (!communicationStatus) return;

        const id = setInterval(() => {
            setTimer((t) => t - 1);
        }, 1000);

        return () => clearInterval(id)


    }, [communicationStatus]);

    useEffect(() => {
        if (communicationStatus && Timer <= 0) {
            router.push("/dashboard");
        }
    }, [Timer, communicationStatus, router]);


    return (
        communicationStatus ?
            <div className="relative w-screen h-screen overflow-hidden">
                <section className='flex justify-center flex-col min-h-screen items-center gap-2 p-10'>
                    <h2 className='text-4xl'>Call Completed</h2>
                    <label>you will be automatically navigated to the dashboard within {Timer}</label>
                    <p>or</p>
                    <Button
                    onClick={()=>router.push("/dashboard")}
                    >Navigate to Dashboard</Button>

                </section>
            </div>
            :
            <main ref={contrainstsred} className="relative w-screen h-screen overflow-hidden">

                {/* Background layer */}
                <section className="fixed inset-0 flex justify-center items-center bg-black/20 -z-10">
                    <h1 className='text-9xl rounded-2xl bg-gray-600 p-10'>Andrew</h1>
                </section>

                <section className='flex justify-center items-center underline text-xl'>
                    {room}
                </section>

                <section className='p-3'>
                    {status}
                </section>

                <audio
                    ref={remoteAudioRef}
                    autoPlay
                    playsInline
                // controls
                />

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
                    {/* <button
                    onClick={toggleMicrophone}
                    //   disabled={!localMediaStreamRef.current?false:true}
                    className="bg-zinc-700 px-6 py-3 rounded-lg"
                >
                    {micStatus ? "Mute" : "Unmute"}
                </button> */}
                    <Dialog>
                        <DialogTrigger>
                            <Button
                                className={`bg-red-600 bottom-0 absolute m-1 text-white font-thin `}>End Call <PhoneIcon />
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <h6 className='text-xl text-center p-1'>End the call?</h6>
                            <div className='flex justify-center items-center gap-2'>
                                <Button onClick={endCall} className={`bg-red-600 text-white font-thin `}>End Call</Button>
                                <DialogClose><Button className={`bg-white`}>Cancel</Button></DialogClose>
                            </div>
                        </DialogContent>
                    </Dialog>
                </section>

            </main>
    );

}

export default RoomPage;