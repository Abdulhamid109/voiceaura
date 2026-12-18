"use client"
import { createSocket } from '@/utils/socket';
import React, { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client';
import { Button } from './ui/button';
import { Mic, MicOff, PhoneIcon, Share, Video, VideoOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './ui/dialog';
import { toast } from './ui/toast';

const VideoCallPage = ({ room, roomid }: { room: string, roomid: string }) => {
    const socketRef = useRef<Socket | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localMediaStreamRef = useRef<MediaStream | null>(null);
    const peerIdRef = useRef<string | null>(null);
    const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
    const [status, setStatus] = useState<string>('');
    const pendingCandidatesRef = useRef<RTCIceCandidate[]>([]);
    const [micStatus, setMicStatus] = useState<boolean>(false);
    const [cameraStatus, setCameraStatus] = useState<boolean>(false);
    const localVideoRef = useRef<HTMLVideoElement | null>(null);
    const [communicationStatus, setCommunicationStatus] = useState<boolean>(false);
    const screenStreamRef = useRef<MediaStream | null>(null);
    const [isSharing, setIsSharing] = useState(false);
    const [remoteSharing, setRemoteSharing] = useState(false);

    const [Timer, setTimer] = useState(5);
    const router = useRouter();

    const createPeerConnection = () => {
        try {
            if (peerConnectionRef.current) {
                return peerConnectionRef.current;
            }

            const lMediaStream = localMediaStreamRef.current;
            if (!lMediaStream) {
                throw new Error("MicroPhone not present")
            }

            console.log("Creating a new peerconnection")
            const pc = new RTCPeerConnection({
                iceServers: [
                    {
                        urls: "stun:stun.cloudflare.com:3478"
                    },
                    {
                        urls: "turn:turn.bettercrewl.ink:3478"
                    }
                ]
            });

            peerConnectionRef.current = pc;
            //adding the media track
            lMediaStream.getTracks().forEach((track) => {
                pc.addTrack(track, lMediaStream);
            });

            pc.onicecandidate = (event) => {
                if (!event.candidate) {
                    console.log("Ice -candidates ->" + event.candidate);
                    return;
                }

                socketRef.current.emit(
                    'webrtc-ice-candidates',
                    {
                        peerId: peerIdRef.current,
                        candidate: event.candidate.toJSON()
                    }
                )
            }

            pc.ontrack = (event) => {
                const track = event.track;
                console.log("Remote video received");
                console.log("Remote track received:", event.track);
                console.log("Track kind:", event.track.kind);
                console.log("Track enabled:", event.track.enabled);
                console.log("Track muted:", event.track.muted);
                console.log("Track readyState:", event.track.readyState);
                console.log("Streams:", event.streams);
                const stream = event.streams[0] ?? new MediaStream([track]);
                if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== stream) {
                    remoteVideoRef.current.srcObject = stream;
                    remoteVideoRef.current.play().catch(() => { });
                }

            }
            // connection state checking
            pc.onconnectionstatechange = () => {
                console.log("Connection status -> ", pc.connectionState);
                setStatus(pc.connectionState);
            };

            pc.oniceconnectionstatechange = () => {
                console.log("ICE state:", pc.iceConnectionState);
            }

            return pc;

        } catch (error) {
            console.log("Failed to Establish the RTC Connection -> " + error);
        }
    }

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

    useEffect(() => {
        let cancelled = false;
        let socket: Socket | null = null;

        const initializeCall = async () => {
            try {
                setStatus("started Call and waiting for Peer...");
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: true,
                    video: true
                });

                if (cancelled) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                }
                stream.getTracks().forEach(track => {
                    track.enabled = false;
                });
                setMicStatus(false);
                setCameraStatus(false);

                localMediaStreamRef.current = stream;
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                console.log("user Media devices ready ->" + stream.getTracks());

                socket = createSocket();
                socketRef.current = socket;

                //signally part
                socket.on("connect", () => {
                    console.log("Connected ->" + socket.id);

                    socket?.emit("join-room", {
                        roomID: roomid
                    })
                });

                socket.on("room-joined", (data) => {
                    console.log("User Joined room ->" + data);
                });

                socket.on("notify-peers", async ({ peerId }) => {
                    console.log("Participant Joined -> " + peerId);
                    peerIdRef.current = peerId;
                    //setting the participant status of comming(true)
                    const pc = createPeerConnection();
                    const offer = await pc.createOffer();

                    await pc.setLocalDescription(offer);

                    socket?.emit("webrtc-offer", {
                        peerId,
                        Offer: pc.localDescription,
                    });
                });

                socket.on("webrtc-offer", async ({ from, Offer }) => {
                    try {
                        console.log("Recived the offer from:" + from);
                        peerIdRef.current = from;
                        // setting the participant status (true)
                        const pc = createPeerConnection();
                        await pc.setRemoteDescription(Offer);
                        await flusingPendingIceCandidates();

                        //creating the answer;
                        const answer = await pc.createAnswer();
                        await pc.setLocalDescription(answer);
                        socket?.emit("webrtc-answer", {
                            peerId: from,
                            answer: pc.localDescription,
                        });
                    } catch (error) {
                        console.error("Failed to perform offer answer(creation)" + error);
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
                    console.log("peer left", data);
                    const pc = peerConnectionRef.current;
                    if (pc) {
                        pc.onconnectionstatechange = null;
                        pc.close();
                    }
                    peerConnectionRef.current = null;
                    peerIdRef.current = null;
                    pendingCandidatesRef.current = [];

                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.pause();
                        remoteVideoRef.current.srcObject = null;
                    }

                    // set the participant status to false;
                    setRemoteSharing(false);
                    setStatus("Participant left");
                });
                socket.on("error-message", (message) => {
                    console.error("Server:", message);
                });

                socket.on("screen-share-state", ({ sharing }) => {
                    setRemoteSharing(sharing);
                });

                // STEP 4: Connect only after microphone and listeners are ready
                socket.connect();
            } catch (error) {
                console.log("Failed to start the call");
                setStatus("Unable to initilaize the call");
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
    }, [roomid]);

    //toggle Microphone
    const toggleMicrophone = () => {
        const audioTrack = localMediaStreamRef.current?.getAudioTracks()[0];
        if (!audioTrack) return;
        audioTrack.enabled = !audioTrack.enabled;
        setMicStatus(audioTrack.enabled);
    };
    //toggle camera
    const toggleCamera = () => {
        const videoTrack = localMediaStreamRef.current?.getVideoTracks()[0];
        if (!videoTrack) return;
        videoTrack.enabled = !videoTrack.enabled;
        setCameraStatus(videoTrack.enabled);
    };
    //share screen;

    const shareScreen = async () => {
        try {
            const pc = peerConnectionRef.current;
            if (!pc || pc.connectionState !== "connected") {
                throw new Error("Connection error");
            }
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: false
            });

            screenStreamRef.current = stream;

            const Track = stream.getVideoTracks()[0];
            pc.addTrack(Track, stream);
            const sender = pc.getSenders().find((s) => s.track?.kind === "video");
            if (!sender) throw new Error("No video sender");

            await sender.replaceTrack(Track);

            screenStreamRef.current = stream;
            if (localVideoRef.current) localVideoRef.current.srcObject = stream;
            setIsSharing(true);
            socketRef.current?.emit("screen-share-state", { peerId: peerIdRef.current, sharing: true });
            Track.onended = () => {
                stopScreenSharing();
                toast.add({
                    title: "Screen sharing stopped",
                    timeout: 5000
                })
            }
        } catch (error) {
            console.log("Failed to share the screen->" + error);
            toast.add({
                title: "Peer not connected",
                timeout: 5000
            })
        }
    }
    //stop screen;
    // const stopScreenSharing = async () => {
    //     try {
    //         const pc = peerConnectionRef.current;
    //         const stream = localMediaStreamRef.current;

    //         if (!stream) return;

    //         stream.getTracks().forEach((track) => {

    //             const sender = pc.getSenders().find(sender => sender.track === track)!

    //             if (pc && sender) pc.removeTrack(sender)
    //             track.stop()
    //         });

    //         localMediaStreamRef.current = null;
    //         if (pc && pc.connectionState === "connected") {
    //             const offer = await pc.createOffer();
    //             await pc.setLocalDescription(offer);

    //             socketRef.current?.emit("webrtc-offer", {
    //                 peerId: peerIdRef.current,
    //                 Offer: pc.localDescription
    //             });
    //         }

    //     } catch (error) {
    //         console.log("Failed to stop the screen sharing -> " + error);
    //     }
    // }
    const stopScreenSharing = async () => {
        const screenStream = screenStreamRef.current;
        if (!screenStream) return;

        screenStream.getTracks().forEach((t) => { t.onended = null; t.stop(); });
        screenStreamRef.current = null;

        const cameraTrack = localMediaStreamRef.current?.getVideoTracks()[0];
        const sender = peerConnectionRef.current?.getSenders().find((s) => s.track?.kind === "video");
        if (sender && cameraTrack) await sender.replaceTrack(cameraTrack);

        if (localVideoRef.current) localVideoRef.current.srcObject = localMediaStreamRef.current;
        setIsSharing(false);
        socketRef.current?.emit("screen-share-state", { peerId: peerIdRef.current, sharing: false });
    };
    //end call
    const endCall = async () => {
        try {
            socketRef.current?.emit("leave-room");
            socketRef.current?.disconnect();
            socketRef.current = null;


            const pc = peerConnectionRef.current;
            if (pc && typeof pc.close === "function") {
                pc.close();
            }


            peerConnectionRef.current = null;
            localMediaStreamRef.current?.getTracks().forEach(track => track.stop());
            localMediaStreamRef.current = null;
            screenStreamRef.current?.getTracks().forEach((t) => t.stop());
            screenStreamRef.current = null;
            peerIdRef.current = null;
            pendingCandidatesRef.current = [];

            if (remoteVideoRef.current) {
                remoteVideoRef.current.pause();
                remoteVideoRef.current.srcObject = null;
            }

            setMicStatus(false);
            setCameraStatus(false);
            setStatus("Call ended");
            // make the participant as false
            setCommunicationStatus(true);
        } catch (error) {
            console.log("Failed to end call");
        }
    }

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
                    <label>you will be automatically navigated to the dashboard within <span className='font-bold text-red-500'>{Timer}</span></label>
                    <p>or</p>
                    <Button
                        onClick={() => router.push("/dashboard")}
                    >Navigate to Dashboard</Button>

                </section>
            </div>
            : <main className="w-full h-dvh bg-black flex flex-col md:flex-row">
                <section className="relative flex-1 min-h-0 bg-zinc-900">
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        onResize={(e) => {
                            const v = e.currentTarget;
                            console.log("remote frame size:", v.videoWidth, "x", v.videoHeight);
                        }}
                        className={`w-full h-full ${remoteSharing ? "object-contain" : "object-cover"}`}

                    />
                    <span className="absolute top-2 left-2 text-xs bg-black/60 px-2 py-1 rounded">
                        {status || room}
                    </span>
                </section>

                <section className="relative flex-1 min-h-0 bg-zinc-800">
                    <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        className={`w-full h-full ${isSharing ? "object-contain" : "object-cover -scale-x-100"}`}
                    />
                    <span className="absolute top-2 left-2 text-xs bg-black/60 px-2 py-1 rounded">You</span>

                    <div className="absolute bottom-0 inset-x-0 z-10 flex flex-wrap justify-center items-center gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-linear-to-t from-black/70 to-transparent">
                        <Button className="min-h-12" onClick={shareScreen}>
                            <Share />
                        </Button>
                        <Button className="min-h-12" onClick={toggleCamera}>
                            {cameraStatus ? <Video /> : <VideoOff />}
                        </Button>

                        <Button className="min-h-12" onClick={toggleMicrophone}>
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
                    </div>
                </section>
            </main>
    );
}

export default VideoCallPage;