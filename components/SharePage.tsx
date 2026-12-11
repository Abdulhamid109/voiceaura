"use client"
import React, { useEffect, useRef, useState } from 'react'
import { Button } from './ui/button'
import { Check, Copy, X } from 'lucide-react'
import { toast } from './ui/toast'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from './ui/drawer'
import { FacebookShareButton, FacebookIcon, XShareButton, XIcon, WhatsappShareButton, WhatsappIcon, FacebookMessengerShareButton, FacebookMessengerIcon, ThreadsShareButton, ThreadsIcon, EmailShareButton, EmailIcon } from "react-share";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import QrCreator from 'qr-creator';
import { Socket } from 'socket.io-client'
import { createSocket } from '@/utils/socket'



const SharePage = ({ room, roomid }: { room: string, roomid: string }) => {
    const CHUNK_SIZE = 64 * 1024;
    const LOW_WATER_MARK = 256 * 1024;
    const HIGH_WATER_MARK = 1024 * 1024;
    const shareUrl = `${window.location.origin}/share/${room}/${roomid}`;
    // const shareUrl = `$10.182.11.15/share/${room}/${roomid}`;
    const [fileName, setFileName] = useState<string>('');
    const [file, setFile] = useState<File | null>(null);
    const [copyStatus, setCopyStatus] = useState<boolean>(false);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const socketRef = useRef<Socket | null>(null);
    const peerIdRef = useRef<string | null>(null);
    const [status, setStatus] = useState<string>('');
    // ICE candidates may arrive before the remote description.
    const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
    const dataChannelRef = useRef<RTCDataChannel | null>(null);

    const writerRef = useRef<FileSystemWritableFileStream | null>(null);
    const incommingRef = useRef(null);
    const writerQueueRef = useRef<Promise<void>>(Promise.resolve());
    const acceptFileRef = useRef<() => void | null>(null);
    const [incomingFile, setIncomingFile] = useState(null);
    const [transferProgress, setTransferProgress] = useState(0);

    const setUpDataChannel = (channel: RTCDataChannel) => {
        dataChannelRef.current = channel;

        channel.onopen = () => {
            console.log("DataChannel Open !")
            setStatus("Ready to share/receive files")
        }
        channel.onclose = () => {
            console.log("DataChannel CLOSED");
            setStatus("DataChannel disconnected");
        };

        channel.onerror = (error) => {
            console.error("DataChannel error:", error);
        };

        channel.onmessage = (event) => {
            console.log("Message received:", event.data);
        };
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFileName(selectedFile.name);
            setFile(selectedFile);
        }
    }

    const handleURLCopy = async () => {
        try {
            const URL = `localhost:3000/share/${room}/${roomid}`;
            await navigator.clipboard.writeText(URL);
            setCopyStatus(true);
            toast.add({
                title: "Copied!",
                timeout: 5000
            })
        } catch (error) {
            console.log("Something went wrong ->" + error);
        }
    }

    useEffect(() => {
        const timeout = setTimeout(() => {
            setCopyStatus(false);
        }, 5000);

        return () => clearTimeout(timeout);
    }, [copyStatus]);

    const renderQr = (node: HTMLDivElement | null) => {
        if (!node) return;
        node.innerHTML = '';
        QrCreator.render({
            text: shareUrl,
            radius: 0.5,
            ecLevel: "H",
            fill: "#000000",
            background: "#ffffff",
            size: 200,
        }, node);
    };

    const createPeerConnection = () => {
        if (peerConnectionRef.current) {
            return peerConnectionRef.current;
        }
        console.log("Creating the new peer connectionn");
        const pc = new RTCPeerConnection({
            iceServers: [
                {
                    urls: "stun:stun.l.google.com:19302"
                }
            ]
        });
        console.log("Creating the new peer connectionn2");

        peerConnectionRef.current = pc;
        pc.ondatachannel = (event) => {
            console.log("Incomming data channel received");
            const channel = event.channel;
            setUpDataChannel(channel);
        }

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

        pc.onconnectionstatechange = () => {
            console.log("Connection status -> ", pc.connectionState);
            setStatus(pc.connectionState);
        }

        pc.oniceconnectionstatechange = () => {
            console.log("ICE state:", pc.iceConnectionState);
        }

        return pc;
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

    //backpressure handling methos
    const waitForLowBuffer = (channel: RTCDataChannel): Promise<void> => {
        channel.bufferedAmountLowThreshold = LOW_WATER_MARK;

        if (channel.bufferedAmount <= HIGH_WATER_MARK) {
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {
            const cleanup = () => {
                channel.removeEventListener("bufferedamountlow", handleLow);
                channel.removeEventListener("close", handleClose);
            };

            const handleLow = () => {
                cleanup();
                resolve();
            };

            const handleClose = () => {
                cleanup();
                reject(new Error("Connection closed"));
            };

            channel.addEventListener("bufferedamountlow", handleLow);
            channel.addEventListener("close", handleClose);

            if (channel.bufferedAmount <= LOW_WATER_MARK) {
                handleLow();
            }
        })
    }

    const SendFile = () =>{
        const channel = dataChannelRef.current;

        if(!channel || channel.readyState !== "open" || !file){
            return;
        }

        try {
            
        } catch (error) {
            console.error("Something went wrong -> "+error);
        }
    }

    useEffect(() => {

        const initalizeSharing = () => {
            try {
                setStatus("Sharing initiated waiting for Peer");
                const socket = createSocket();
                socketRef.current = socket;

                socket.on("connect", () => {
                    console.log("Connected:", socket?.id);

                    socket?.emit("join-room", {
                        roomID: roomid,
                    });
                });

                socket.on("room-joined", (data) => {
                    console.log("Joined room:", data);
                    // setRoomID(data.roomID);
                });

                socket.on("notify-peers", async ({ peerId }) => {
                    try {
                        console.log("Peer joined:", peerId);
                        peerIdRef.current = peerId;
                        const pc = createPeerConnection();
                        const channel = pc.createDataChannel("file-transfer");
                        setUpDataChannel(channel);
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


                    setStatus("Other participant disconnected");
                });

                socket.on("error-message", (message) => {
                    console.error("Server:", message);
                });

                // STEP 4: Connect only after microphone and listeners are ready
                socket.connect();

            } catch (error) {
                console.error("Share initialization failed:", error);
                setStatus("Unable to initialize Sharing");
            }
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

            peerIdRef.current = null;
            pendingCandidatesRef.current = [];
            dataChannelRef.current?.close();
            dataChannelRef.current = null;

            setStatus("Sharing ended");
        };

        const handlePageHide = () => endCall();
        window.addEventListener("pagehide", handlePageHide);

        initalizeSharing();
        return () => {
            window.removeEventListener("pagehide", handlePageHide);
            endCall();
        };

    }, [roomid,]);


    //dummy for testing the message bidirecctional message sending
    const sendTestMessage = () => {
        const channel = dataChannelRef.current;

        if (channel?.readyState !== "open") {
            console.log("DataChannel is not ready");
            return;
        }

        channel.send(JSON.stringify({
            type: "share-request",

        }));

    };

    



    return (
        <div className='flex flex-col'>
            {/* <Navbar/> */}
            <main className='p-10 flex flex-col justify-center gap-10'>
                <section className='flex justify-around items-center '>
                    <p className='text-3xl'>Share Your files securly!</p>
                    <div className='flex justify-center items-center gap-2'>
                        <Dialog>
                            <DialogTrigger >
                                <Button className="bg-green-600 text-white hover:bg-green-800">
                                    Receiver QR
                                </Button>
                            </DialogTrigger>

                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle className="text-center">
                                        Receiver QR Generator
                                    </DialogTitle>
                                </DialogHeader>

                                <section className="flex justify-center items-center">
                                    <div ref={renderQr}></div>
                                </section>
                            </DialogContent>
                        </Dialog>
                        <Button className='bg-blue-600 text-white hover:bg-blue-800' title='Convert Your file into the shareble link'>Publish Your File</Button>

                        <Drawer
                            swipeDirection={"down"}
                        >
                            <DrawerTrigger><Button className='bg-blue-600 text-white hover:bg-blue-800' title='Share Your link to your peers via 3rd party apps'>share Link</Button>
                            </DrawerTrigger>
                            <DrawerContent>
                                <DrawerHeader>
                                    <DrawerTitle >Share Your link to Your Peers</DrawerTitle>
                                    {/* <DrawerDescription>fdjf</DrawerDescription> */}
                                </DrawerHeader>
                                <div className='flex flex-col justify-center items-center gap-2 m-10'>
                                    <section className='flex justify-center items-center '>
                                        <div className='flex justify-center items-center gap-2 bg-zinc-500 p-4 rounded-full'>
                                            <p>{`localhost:3000/share/${room}/${roomid}`}</p>
                                            {
                                                copyStatus ? <Check size={18} /> : <Copy onClick={handleURLCopy} size={18} />
                                            }
                                        </div>
                                    </section>
                                    <div className='flex justify-center items-center gap-2 m-5'>
                                        <FacebookShareButton url={shareUrl} aria-label="Share this page on Facebook">
                                            <FacebookIcon size={32} />
                                        </FacebookShareButton>

                                        <XShareButton url={shareUrl} text="Read this next" aria-label="Share on X">
                                            <XIcon size={32} />
                                        </XShareButton>

                                        <WhatsappShareButton url={shareUrl} aria-label='Share this page on whatsapp'>
                                            <WhatsappIcon size={32} />
                                        </WhatsappShareButton>

                                        <FacebookMessengerShareButton appId={process.env.FB_APP_ID!} url={shareUrl} aria-label='share on fb messenger'>
                                            <FacebookMessengerIcon size={32} />
                                        </FacebookMessengerShareButton>

                                        <ThreadsShareButton url={shareUrl}>
                                            <ThreadsIcon size={32} />
                                        </ThreadsShareButton>

                                        <EmailShareButton url={shareUrl}>
                                            <EmailIcon size={32} />
                                        </EmailShareButton>
                                    </div>
                                </div>
                            </DrawerContent>
                        </Drawer>

                    </div>
                </section>
                <p className='text-center text-[12px] animate-pulse'>{status}</p>
                <section className='flex justify-center items-center flex-col mt-10'>
                    <input
                        onChange={handleFileChange}
                        className='p-5 bg-zinc-900 rounded-md' type="file" title='Upload your files' />
                    {file && (
                        <div className="w-full max-w-md gap-2 flex flex-col items-center justify-center p-3 mt-3 rounded-md bg-white/10 backdrop-blur-2xl shadow-xl shadow-black text-white/90 transition-all duration-200 relative">
                            <div className="flex flex-col items-center">
                                <p className="text-xs md:text-sm font-thin break-all text-center">{fileName}</p>
                                <p className="text-[10px] opacity-70">{(file.size / 1024).toFixed(2)} KB</p>
                            </div>
                            <button
                                onClick={() => setFile(null)}
                                className="absolute top-0 right-0 p-1 text-white/70 hover:text-red-400 transition-all"
                            >
                                <X size={18} />
                            </button>

                            {/* <p className="text-xs mt-2">{''}</p> */}
                            <Button onClick={sendTestMessage}
                            // className={`w-full p-2 font-sans font-thin text-sm md:text-[15px] backdrop-blur-2xl shadow-2xl shadow-black border rounded-md mt-2 ${disabled ? 'bg-black/20 cursor-not-allowed' : 'bg-black/10 hover:bg-black/40 hover:scale-105 hover:transition-all hover:duration-200'}`}
                            >Start Sending
                            </Button>
                        </div>
                    )}
                </section>
                <p className='text-center text-xl'>or</p>
                <p className='text-center text-xl p-2'>Copy and Send to link to the receiver for establishing the Sharing Connection</p>
                <section className='flex justify-center items-center'>
                    <div className='flex justify-center items-center gap-2 bg-zinc-900 p-4 rounded-full'>
                        <p>{`localhost:3000/share/${room}/${roomid}`}</p>
                        {
                            copyStatus ? <Check size={18} /> : <Copy onClick={handleURLCopy} size={18} />
                        }
                    </div>
                </section>
            </main>
        </div>
    )
}

export default SharePage