"use client"
import { createSocket } from '@/utils/socket';
import React, { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client';
import { Button } from './ui/button';
import { Mic, MicOff, PhoneIcon, Share, Video, VideoOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from './ui/toast';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from './ui/select';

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

    //translation hooks
    const [translationStatus, setTranslationStatus] = useState<boolean>(false);
    const translationPCRef = useRef<RTCPeerConnection | null>(null);
    const translatedAudioRef = useRef<HTMLAudioElement | null>(null);
    const [traggetedLang, settraggetedLang] = useState<string>('en');
    const micSenderRef = useRef<RTCRtpSender | null>(null);

    const getNow = () =>Date.now();

    const [elapsedTime, setElapsedTime] = useState(0);
    
        const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
        const startTimeRef = useRef<number | null>(null);
        const remainingTimeRef = useRef(0);
    
        const StartTimer = async (): Promise<boolean> => {
            // Prevent starting multiple timers
            if (startTimeRef.current !== null) return true;
    
            try {
                const response = await fetch("/api/t-usage", {
                    method: "GET",
                    cache: "no-store",
                });
    
                if (!response.ok) {
                    toast.add({
                        title: "Unable to verify your free credits",
                        timeout: 3000,
                    });
                    return false;
                }
    
                const resbody = await response.json();
    
                // Supports either top-level or nested usage response
                const usage = resbody.data ?? resbody.freeDemo ?? resbody;
    
                const totalTime = Number(usage.TotalTime ?? 150);
                const timeSpend = Number(usage.timeSpend ?? 0);
    
                const remaining = Number(
                    usage.remainingTime ?? Math.max(0, totalTime - timeSpend)
                );
    
                if (resbody.expired || usage.expired || remaining <= 0) {
                    toast.add({
                        title: "Your free translation credits have expired",
                        timeout: 3000,
                    });
                    return false;
                }
    
                remainingTimeRef.current = remaining;
                setElapsedTime(0);
    
                // Start counting only after successful allowance verification
                const startedAt = getNow();
                startTimeRef.current = startedAt;
    
                intervalRef.current = setInterval(() => {
                    const elapsed = Math.floor((getNow() - startedAt) / 1000);
    
                    setElapsedTime(elapsed);
    
                    // Automatically stop translation at the free usage limit
                    if (elapsed >= remainingTimeRef.current) {
                        void stopTranslation();
    
                        toast.add({
                            title: "Free translation limit reached",
                            timeout: 4000,
                            description: "Your call will continue, but translation has stopped.",
                        });
                    }
                }, 250);
    
                return true;
    
            } catch (error) {
                console.error("Usage verification failed:", error);
    
                toast.add({
                    title: "Could not verify translation usage",
                    timeout: 3000,
                });
    
                return false;
            }
        };
    
    
        const stopTranslationTimer = async () => {
            const startedAt = startTimeRef.current;
    
            // Already stopped or never started
            if (startedAt === null) return;
    
            // Clear the timer immediately to prevent duplicate saves
            startTimeRef.current = null;
    
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
    
            const actualElapsed = Math.floor((Date.now() - startedAt) / 1000);
    
            // Never charge more than the user's remaining allowance
            const elapsedTime = Math.min(
                actualElapsed,
                remainingTimeRef.current
            );
    
            setElapsedTime(elapsedTime);
    
            if (elapsedTime <= 0) return;
    
            try {
                const response = await fetch("/api/update-usage", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ elapsedTime }),
                    keepalive: true,
                });
    
                const data = await response.json();
    
                if (!response.ok) {
                    throw new Error(data.error ?? "Unable to update usage");
                }
    
                if (data.limitReached) {
                    console.log("Free demo limit reached!");
                }
    
                console.log("Translation usage saved:", elapsedTime);
    
            } catch (error) {
                console.error("Failed to save translation usage:", error);
            }
        };

    const startTranslation = async () => {
        if (!peerConnectionRef.current) {
            toast.add({ title: "Connect to a peer first", timeout: 5000 });
            return;
        }
        if (!micStatus) {
            toast.add({ title: "Kindly on the Mic", timeout: 5000 })
            return;
        }
        setTranslationStatus(true);
        try {
            if (translationPCRef.current) return;
            const localStream = localMediaStreamRef.current;
            const micTrack = localStream?.getAudioTracks()[0];
            if (!localStream || !micTrack) throw new Error("Microphone not ready");
            const sessionResponse = await fetch(
                "/api/translation/session",
                {
                    method: "POST",
                    body: JSON.stringify({
                        traggetedLang
                    })
                }
            )
            if (!sessionResponse.ok) {
                throw new Error("Could not create translation session");
            }
            const session = await sessionResponse.json();

            if (!sessionResponse.ok) {
                throw new Error(
                    `Session creation failed: ${JSON.stringify(session)}`
                );
            }
            if (!session.value) {
                throw new Error("Temporary OpenAI client secret is missing");
            }

            const pc = new RTCPeerConnection();
            translationPCRef.current = pc;
            pc.addTrack(micTrack, localStream);

            pc.ontrack = async (event) => {
                console.log("OPENAI Track" + event.track.kind);
                if (event.track.kind !== "audio") return;
                try {
                    const translatedTrack = event.track;
                    const el = translatedAudioRef.current;
                    if (el) {
                        el.srcObject = event.streams[0] ?? new MediaStream([translatedTrack]);
                        el.muted = true; // so you don't hear your own translation
                        el.play().catch(() => { });
                    }

                    const voiceauraPC = peerConnectionRef.current;

                    if (!voiceauraPC) {
                        console.error("Voiceaura connection not found");
                        return;
                    }

                    const audioSender = micSenderRef.current;
                    if (!audioSender) {
                        console.error("Voiceaura audio sender not found");
                        console.log("Current senders:", voiceauraPC.getSenders());
                        return;
                    }

                    await audioSender.replaceTrack(translatedTrack)
                } catch (error) {
                    console.error("Track replacement failed:", error);
                }
            }

            const events = pc.createDataChannel("oai-events");
            events.onmessage = (event) => {
                const data = JSON.parse(event.data);
                console.log("OpenAI translation event:", data);
            }

            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            if (pc.iceGatheringState !== "complete") {
                await new Promise<void>((resolve) => {
                    const checkState = () => {
                        if (pc.iceGatheringState === "complete") {
                            pc.removeEventListener("icegatheringstatechange", checkState);
                            resolve();
                        }
                    }
                    pc.addEventListener("icegatheringstatechange", checkState);
                    checkState();
                });
            }

            const sdpResponse = await fetch(
                "https://api.openai.com/v1/realtime/translations/calls",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${session.value}`,
                        "Content-Type": "application/sdp",
                    },
                    body: pc.localDescription?.sdp,
                }
            );

            if (!sdpResponse.ok) {
                throw new Error(
                    `OpenAI connection failed: ${await sdpResponse.text()}`
                );
            }

            // 9. Complete WebRTC connection
            const answerSdp = await sdpResponse.text();

            await pc.setRemoteDescription({
                type: "answer",
                sdp: answerSdp,
            });

            console.log("Translation connection established!");
            const timerStarted = await StartTimer();

            if (!timerStarted) {
                stopTranslation();
                return;
            }
            toast.add({
                title: "Translation started...",
                timeout: 2000
            })
        } catch (error) {
            console.log("Something went wrong -> " + error);
            stopTranslation();
        }
    }

    const stopTranslation = async () => {
        void stopTranslationTimer();
        translationPCRef.current?.close();
        translationPCRef.current = null;

        // give the peer the real mic back (don't stop this track, it belongs to the call)
        const micTrack = localMediaStreamRef.current?.getAudioTracks()[0] ?? null;
        micSenderRef.current?.replaceTrack(micTrack).catch(() => { });

        if (translatedAudioRef.current) {
            translatedAudioRef.current.pause();
            translatedAudioRef.current.srcObject = null;
        }
        setTranslationStatus(false);
    }

    const languages = [
        { label: "English", value: "en" },
        { label: "Hindi", value: "hi" },
        { label: "Spanish", value: "es" },
        { label: "Portuguese", value: "pt" },
        { label: "French", value: "fr" },
        { label: "German", value: "de" },
        { label: "Italian", value: "it" },
        { label: "Russian", value: "ru" },
        { label: "Chinese (Mandarin)", value: "zh" },
        { label: "Japanese", value: "ja" },
        { label: "Korean", value: "ko" },
        { label: "Indonesian", value: "id" },
        { label: "Vietnamese", value: "vi" },
    ]

    const createPeerConnection = async () => {
        try {
            if (peerConnectionRef.current) {
                return peerConnectionRef.current;
            }
            const response = await fetch('/api/turn-credentials', {
                cache: "no-store"
            });
            if (!response.ok) {
                throw new Error("Unable to fetch TURN Creds");
            }
            const { iceServers } = await response.json();

            const lMediaStream = localMediaStreamRef.current;
            if (!lMediaStream) {
                throw new Error("MicroPhone not present")
            }

            console.log("Creating a new peerconnection")
            const pc = new RTCPeerConnection({
                iceServers,
                iceTransportPolicy: "all",
                bundlePolicy: "max-bundle",
                rtcpMuxPolicy: 'require'
            });

            peerConnectionRef.current = pc;
            //adding the media track
            lMediaStream.getTracks().forEach((track) => {
                const sender = pc.addTrack(track, lMediaStream);
                if (track.kind === "audio") micSenderRef.current = sender;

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
                    const pc = await createPeerConnection();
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
                        const pc = await createPeerConnection();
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
                    stopTranslation();
                    const pc = peerConnectionRef.current;
                    if (pc) {
                        pc.onconnectionstatechange = null;
                        pc.close();
                    }
                    peerConnectionRef.current = null;
                    peerIdRef.current = null;
                    pendingCandidatesRef.current = [];
                    micSenderRef.current = null;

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
            stopTranslation();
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
            void stopTranslationTimer();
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
            micSenderRef.current = null;

            if (remoteVideoRef.current) {
                remoteVideoRef.current.pause();
                remoteVideoRef.current.srcObject = null;
            }
            stopTranslation();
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
                <audio ref={translatedAudioRef} autoPlay playsInline muted />

                <section className="relative flex-1 min-h-0 bg-zinc-800">
                    <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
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

                        {
                            translationStatus ? <Button onClick={stopTranslation}>
                                Stop Translation
                            </Button>
                                : <Dialog>
                                    <DialogTrigger> <Button title='Realtime translation' >Start Translation</Button> </DialogTrigger>
                                    <DialogContent>
                                        <DialogTitle><p className='text-center'>Choose the language for your audio translation.</p></DialogTitle>
                                        <DialogDescription><p className='text-center text-cyan-500 animate-pulse text-[12px] '>AI based Translation feature is in beta phase and can make mistakes</p></DialogDescription>
                                        <section>
                                            <Select items={languages} value={traggetedLang} onValueChange={settraggetedLang}>
                                                <SelectTrigger className="w-full"> <SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>Languages</SelectLabel>
                                                        {
                                                            languages.map((lang) => (
                                                                <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                                                            ))
                                                        }
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </section>
                                        <Button onClick={startTranslation}>Start Translation</Button>
                                    </DialogContent>
                                </Dialog>
                        }
                    </div>
                </section>
            </main>
    );
}

export default VideoCallPage;