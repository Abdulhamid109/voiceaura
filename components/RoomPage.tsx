"use client"
import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from "framer-motion";
import { Button } from './ui/button';
import { Languages, Mic, MicOff, PhoneIcon, Share } from 'lucide-react';
import { createSocket } from '@/utils/socket';
import { Socket } from 'socket.io-client';
import { useRouter } from 'next/navigation';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from './ui/toast';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from './ui/select';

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
    const [traggetedLang, settraggetedLang] = useState<string>('en');
    const [translationStatus, setTranslationStatus] = useState<boolean>(false);
    const micSenderRef = useRef<RTCRtpSender | null>(null);



    const router = useRouter();

    // ICE candidates may arrive before the remote description.
    const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

    //translation stuff
    const translatedAudioRef = useRef<HTMLAudioElement | null>(null);
    const translationPCRef = useRef<RTCPeerConnection | null>(null);
    const translationMicRef = useRef<MediaStream | null>(null);


    const [elapsedTime, setElapsedTime] = useState(0);

    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = useRef<number | null>(null);
    const remainingTimeRef = useRef(0);
    const getNow = () => Date.now();
    const StartTimer = async (): Promise<boolean> => {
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

            if (translationPCRef.current) return
            const localStream = localMediaStreamRef.current;
            const micTrack = localStream?.getAudioTracks()[0];
            if (!localStream || !micTrack) throw new Error("Microphone not ready");

            // setting up the temporay openai credentilas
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
            console.log("Full session response:", JSON.stringify(session, null, 2));

            if (!sessionResponse.ok) {
                throw new Error(
                    `Session creation failed: ${JSON.stringify(session)}`
                );
            }

            if (!session.value) {
                throw new Error("Temporary OpenAI client secret is missing");
            }
            //seprate webrtc connection for openai
            const pc = new RTCPeerConnection();
            translationPCRef.current = pc;
            pc.addTrack(micTrack, localStream);
            // localStream.getAudioTracks().forEach((track) => {
            // });
            //translated audio
            // pc.ontrack = async (event) => {
            //     const voicePC = peerConnectionRef.current;

            //     const audioElement = translatedAudioRef.current;
            //     const translatedTrack = event.track;
            //     const translatedAudioStream = event.streams[0] ?? new MediaStream([event.track]); 
            //     audioElement.srcObject = translatedAudioStream;
            //     const sender = voicePC.getSenders().find((s) => s.track?.kind === "audio");
            // if (!sender) throw new Error("No video sender");
            // sender.replaceTrack(translatedTrack);
            // }
            pc.ontrack = async (event) => {

                console.log("OpenAI returned track:", event.track.kind);

                if (event.track.kind !== "audio") return;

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
                // const audioSender = voiceauraPC
                //     .getSenders()
                //     .find(sender => sender.track?.kind === "audio");

                if (!audioSender) {
                    console.error("Voiceaura audio sender not found");
                    console.log("Current senders:", voiceauraPC.getSenders());
                    return;
                }

                try {
                    await audioSender.replaceTrack(translatedTrack);

                    console.log("SUCCESS: Translated audio is being sent to remote peer");
                    console.log("Track state:", translatedTrack.readyState);
                    console.log("Track enabled:", translatedTrack.enabled);

                } catch (error) {
                    console.error("Track replacement failed:", error);
                }
            };

            //received translation events
            const events = pc.createDataChannel("oai-events");
            events.onmessage = (event) => {
                const data = JSON.parse(event.data);
                console.log("OpenAI translation event:", data);
            }

            // offer negotiaiton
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

            //sdp to openai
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
            });




        } catch (error) {
            console.log("Something went wrong -> " + error);
            stopTranslation();
        }
    }

    const stopTranslation = () => {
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
    };
    // const stopTranslation = () => {
    //     translationPCRef.current?.close();
    //     translationPCRef.current = null;

    //     translationMicRef.current?.getTracks().forEach((track) => {
    //         track.stop();
    //     });
    //     translationMicRef.current = null;

    //     if (translatedAudioRef.current) {
    //         translatedAudioRef.current.pause();
    //         translatedAudioRef.current.srcObject = null;
    //     }
    // };


    const createPeerConnection = async () => {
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

        const localStream = localMediaStreamRef.current;
        if (!localStream) {
            throw new Error("Microphone not found!")
        }

        console.log("Creating the new peer connection");

        const pc = new RTCPeerConnection({
            iceServers,
            iceTransportPolicy: "all",
            bundlePolicy: "max-bundle",
            rtcpMuxPolicy: 'require'
        });

        peerConnectionRef.current = pc;

        // addig the audio(Media) stream


        localStream.getTracks().forEach((track) => {
            const sender = pc.addTrack(track, localStream)
            if (track.kind === "audio") micSenderRef.current = sender;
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
                    timeout: 5000
                })
            }
        } catch (error) {
            console.log("Failed to share the screen -> " + error);
            toast.add({
                title: "Peer not connected",
                timeout: 5000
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
                        const pc = await createPeerConnection();

                        const offer = await pc.createOffer();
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
                        const pc = await createPeerConnection();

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

    }, [userid]);

    const toggleMicrophone = () => {
        const audioTrack = localMediaStreamRef.current?.getAudioTracks()[0];
        if (!audioTrack) return;
        audioTrack.enabled = !audioTrack.enabled;
        setMicStatus(audioTrack.enabled);
    };

    const endCall = () => {
        // Notify the other peer
        void stopTranslationTimer();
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
        micSenderRef.current = null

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
        stopTranslation();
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
                <audio ref={translatedAudioRef} autoPlay playsInline muted />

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
                                    Participant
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
                        <Share />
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



                </section>

            </main>
    );

}

export default RoomPage;