"use client"
import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from "framer-motion";
import { Button } from './ui/button';
import { Mic, MicOff, PhoneIcon } from 'lucide-react';
import { createSocket } from '@/utils/socket';
import { Socket } from 'socket.io-client';
import { useRouter } from 'next/navigation';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './ui/dialog';
import { toast } from './ui/toast';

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
    const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
    const screenStreamRef = useRef<MediaStream | null>(null);
    const peerIdRef = useRef<string | null>(null);
    const [communicationStatus, setCommunicationStatus] = useState<boolean>(false);
    const [Timer, setTimer] = useState(5);
    const [peerPresent, setPeerPresent] = useState<boolean>(false);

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
            const video = remoteVideoRef.current;
            const track = event.track;
            if (track.kind === "video" && remoteVideoRef.current) {
                console.log("Remote video received");
                console.log("Remote track received:", event.track);
                console.log("Track kind:", event.track.kind);
                console.log("Track enabled:", event.track.enabled);
                console.log("Track muted:", event.track.muted);
                console.log("Track readyState:", event.track.readyState);
                console.log("Streams:", event.streams);
                const stream = event.streams[0] ?? new MediaStream([track]);
                video.srcObject = stream;

                const clear = () => {
                    video.pause();
                    video.srcObject = null;
                };

                // fires after the sender removes the track and renegotiates
                stream.onremovetrack = clear;
                track.onended = clear;
                // fires when frames stop flowing; restore if they resume
                track.onmute = clear;
                track.onunmute = () => {
                    video.srcObject = stream;
                    video.play().catch(() => { });
                };
            }
            if (track.kind === "audio" && remoteAudioRef.current) {
                console.log("Remote audio received");
                console.log("Remote track received:", event.track);
                console.log("Track kind:", event.track.kind);
                console.log("Track enabled:", event.track.enabled);
                console.log("Track muted:", event.track.muted);
                console.log("Track readyState:", event.track.readyState);
                console.log("Streams:", event.streams);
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

    const startScreenSharing = async () => {
        try {
            const pc = peerConnectionRef.current;
            if (!pc || pc.connectionState !== "connected") {
                throw new Error("Connection terminated / not ready");

            }
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { displaySurface: "monitor" },
                audio: false
            });

            screenStreamRef.current = stream;

            const screenTrack = stream.getVideoTracks()[0];
            pc.addTrack(screenTrack, stream);

            //creating the offer
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            const socket = socketRef.current;
            socket.emit("webrtc-offer", {
                peerId: peerIdRef.current,
                Offer: pc.localDescription
            })


            screenTrack.onended = () => {
                stopScreenSharing();
                toast.add({
                    title: "Screen sharing stopped",
                    timeout:5000
                })
            }
        } catch (error) {
            console.log("Failed to share the screen -> " + error);
            toast.add({
                title:"Peer not connected",
                timeout:5000
            })
        }
    }

    const stopScreenSharing = async () => {
        try {
            const pc = peerConnectionRef.current;
            const stream = screenStreamRef.current;

            if (!stream) return;

            stream.getTracks().forEach((track) => {

                const sender = pc.getSenders().find(sender => sender.track === track)!

                if (pc && sender) pc.removeTrack(sender)
                track.stop()
            });

            screenStreamRef.current = null;
            if (pc && pc.connectionState === "connected") {
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);

                socketRef.current?.emit("webrtc-offer", {
                    peerId: peerIdRef.current,
                    Offer: pc.localDescription
                });
            }

        } catch (error) {
            console.log("Failed to stop the screen sharing -> " + error);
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
                stream.getAudioTracks().forEach(track => {
                    track.enabled = false;
                });
                setMicStatus(false);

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

                        setPeerPresent(true);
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
                        setPeerPresent(true);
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

                socket.on("peer-left", (data) => {
                    console.log("peer-left received", data);

                    const pc = peerConnectionRef.current;
                    if (pc) {
                        pc.onconnectionstatechange = null;
                        pc.close();
                    }
                    peerConnectionRef.current = null;
                    peerIdRef.current = null;
                    pendingCandidatesRef.current = [];
 
                    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.pause();
                        remoteVideoRef.current.srcObject = null;
                    }

                    setPeerPresent(false);
                    setStatus("Other participant left");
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
        const audioTrack = localMediaStreamRef.current?.getAudioTracks()[0];
        if (!audioTrack) return;
        audioTrack.enabled = !audioTrack.enabled;
        setMicStatus(audioTrack.enabled);
    };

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
        //stoppinng screen-sharing
        screenStreamRef.current?.getTracks().forEach(track => track.stop());
        screenStreamRef.current = null;

        // Clear remaining references
        peerIdRef.current = null;
        pendingCandidatesRef.current = [];

        // Clear remote audio
        if (remoteAudioRef.current) {
            remoteAudioRef.current.pause();
            remoteAudioRef.current.srcObject = null;
        }

        setMicStatus(false);
        setStatus("Call ended");
        setPeerPresent(false);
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
                        onClick={() => router.push("/dashboard")}
                    >Navigate to Dashboard</Button>

                </section>
            </div>
            :
            <main ref={contrainstsred} className="relative w-screen h-screen overflow-hidden">

                {/* Background layer */}
                <section className="fixed inset-0 flex justify-center items-center bg-black/20 -z-10">
                    <h1 className='p-10 text-gray-400'>Audio Call</h1>
                </section>

                <section className='flex  justify-center items-center  text-xl'>
                    <p className='bg-gray-900 p-1 rounded-md w-1/3 text-center m-1'>{room}</p>
                    <section className='p-3 text-[10px] animate-pulse'>
                        {status}
                    </section>
                </section>



                <audio
                    ref={remoteAudioRef}
                    autoPlay
                    playsInline
                // controls
                />

                <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full max-h-[75vh] md:max-h-[80vh] object-contain rounded-lg "
                />

                <motion.div
                    drag
                    dragConstraints={contrainstsred}
                    dragMomentum={false}
                    className="absolute top-20 left-20 z-10 cursor-grab"
                >
                    <div className="rounded-md p-3 bg-linear-to-l from-gray-500 to-green-700">
                        <h1 className="md:text-7xl text-3xl p-5 bg-linear-to-t from-blue-600 to-blue-900 rounded-full">You</h1>
                    </div>
                </motion.div>
                <AnimatePresence>
                    {peerPresent && (
                        <motion.div
                            key="peer-frame"
                            drag
                            dragConstraints={contrainstsred}
                            dragMomentum={false}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.25 }}
                            className="absolute bottom-20 left-20 z-10 cursor-grab"
                        >
                            <div className="rounded-md p-3 bg-linear-to-l from-gray-500 to-green-700">
                                <h1 className="md:text-7xl text-3xl p-5 bg-linear-to-t from-blue-600 to-blue-900 rounded-full">
                                    Andrew
                                </h1>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>



                <section className="absolute bottom-6 left-0 w-full flex flex-wrap justify-center items-center gap-4 z-50">

                    <Button
                        className="px-8 py-3"
                        onClick={startScreenSharing}
                    >
                        Share screen
                    </Button>
                    <Button
                        className="px-8 py-3"
                        onClick={toggleMicrophone}
                        disabled={status === "Not connected" || status === "Unable to initialize call"}
                    >
                        {micStatus ? <Mic /> : <MicOff />}
                    </Button>

                    <Dialog>
                        <DialogTrigger >
                            <Button className="bg-red-600 text-white font-medium px-8 py-3 hover:bg-red-700">
                                End Call <PhoneIcon className="ml-2 h-4 w-4" />
                            </Button>
                        </DialogTrigger>

                        <DialogContent>
                            <h6 className="text-xl text-center p-1">
                                End the call?
                            </h6>

                            <div className="flex justify-center items-center gap-2">
                                <Button onClick={endCall} className="bg-red-600 text-white">
                                    End Call
                                </Button>

                                <DialogClose>
                                    <Button className="bg-white text-black">
                                        Cancel
                                    </Button>
                                </DialogClose>
                            </div>
                        </DialogContent>
                    </Dialog>

                </section>

            </main>
    );

}

export default RoomPage;