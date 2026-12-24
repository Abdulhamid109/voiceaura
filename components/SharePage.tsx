"use client"
import React, { useEffect, useRef, useState } from 'react'
import { Button } from './ui/button'
import { Check, Copy, Send, X } from 'lucide-react'
import { toast } from './ui/toast'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from './ui/drawer'
import { FacebookShareButton, FacebookIcon, XShareButton, XIcon, WhatsappShareButton, WhatsappIcon, FacebookMessengerShareButton, FacebookMessengerIcon, ThreadsShareButton, ThreadsIcon, EmailShareButton, EmailIcon } from "react-share";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import QrCreator from 'qr-creator';
import { Socket } from 'socket.io-client'
import { createSocket } from '@/utils/socket'
import {
    Download,
    Upload,
    FileUp,
    File
} from "lucide-react";


const SharePage = ({ room, roomid }: { room: string, roomid: string }) => {
    // const CHUNK_SIZE = 64 * 1024;
    // const LOW_WATER_MARK = 256 * 1024;
    // const HIGH_WATER_MARK = 1024 * 1024;
    const CHUNK_SIZE = 128 * 1024;       // 128 KB
    const LOW_WATER_MARK = 1024 * 1024;  // 1 MB
    const HIGH_WATER_MARK = 4 * 1024 * 1024; // 4 MB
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
    const [transferProgress, setTransferProgress] = useState<number | null>(null);
    const receivedBytesRef = useRef(0);


    const setUpDataChannel = (channel: RTCDataChannel) => {
        dataChannelRef.current = channel;
        channel.binaryType = "arraybuffer";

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
            IncomingData(event);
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
            const URL = `${window.location.origin}/share/${room}/${roomid}`;
            await navigator.clipboard.writeText(URL);
            setCopyStatus(true);
            toast.add({
                title: "Copied!",
                timeout: 5000
            })
        } catch (error) {
            console.log("Something went wrong ->" + error);
            toast.add({
                title: "Something went wrong",
                timeout: 5000
            })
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

    const createPeerConnection = async () => {
        if (peerConnectionRef.current) {
            return peerConnectionRef.current;
        }
        console.log("Creating the new peer connectionn");
        const response = await fetch('/api/turn-credentials', {
            cache: "no-store"
        });
        if (!response.ok) {
            throw new Error("Unable to fetch TURN Creds");
        }
        const { iceServers } = await response.json();
        // const pc = new RTCPeerConnection({
        //     iceServers: [
        //         {
        //             urls: "stun:stun.l.google.com:19302"
        //         }
        //     ]
        // });
        const pc = new RTCPeerConnection({
            iceServers,
            iceTransportPolicy: "all",
            bundlePolicy: "max-bundle",
            rtcpMuxPolicy: 'require'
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

            if (event.candidate.type === "relay") {
                console.log("CLOUDFLARE TURN RELAY STARTED......")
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

    const SendFile = async () => {
        const channel = dataChannelRef.current;

        if (!channel || channel.readyState !== "open" || !file) {
            return;
        }

        try {
            // will wait for receivers acceptance (otherwise race condition will hop-on and filewiter error)
            const accepted = new Promise<void>((resolve) => {
                acceptFileRef.current = resolve;
            })
            channel.send(JSON.stringify({
                type: "file-start",
                name: file.name,
                size: file.size,
                mimeType: file.type,
                chunkSize: CHUNK_SIZE
            }));

            await accepted;

            let offset = 0;
            // setTransferProgress(0); 

            while (offset < file.size) {
                await waitForLowBuffer(channel);

                const chunk = file.slice(
                    offset,
                    offset + CHUNK_SIZE
                );

                const buffer = await chunk.arrayBuffer();

                if (channel.readyState !== "open") {
                    throw new Error("Connection disconnected!");
                }
                channel.send(buffer);
                offset += buffer.byteLength;

                const progress = (offset / file.size) * 100;
                console.log("Progress -> " + progress.toFixed(2) + "%");
                const sent = offset - channel.bufferedAmount;
                setTransferProgress((Math.max(sent, 0) / file.size) * 100);
            }
            // setTransferProgress(100); 
            await waitForLowBuffer(channel);

            channel.send(JSON.stringify({
                type: "file-end"
            }));
            setTransferProgress(null);

        } catch (error) {
            console.error("Something went wrong -> " + error);
            setTransferProgress(null);
        }
    }

    const IncomingData = async (event: MessageEvent) => {
        // const channel = dataChannelRef.current;

        if (typeof event.data === "string") {
            const message = JSON.parse(event.data);

            switch (message.type) {
                case "file-start":
                    incommingRef.current = message;
                    setIncomingFile(message);

                    console.log("Incomming file -> " + message.name);
                    break;

                case "file-accept":
                    acceptFileRef?.current?.();
                    acceptFileRef.current = null;
                    break;

                case "file-end":
                    await finishFile();
                    break;

                case "file-complete":
                    console.log("Receiver confirmed file completion");
                    setTransferProgress(100);
                    setTimeout(() => setTransferProgress(null), 2000);
                    break;
            }
        } else {
            const buffer = event.data as ArrayBuffer;

            writerQueueRef.current = writerQueueRef.current.then(async () => {
                if (!writerRef.current) {
                    throw new Error("File writer not available");
                }

                await writerRef.current.write(buffer);
                receivedBytesRef.current += buffer.byteLength;
                const total = incommingRef.current?.size ?? 0;
                if (total > 0) {
                    setTransferProgress((receivedBytesRef.current / total) * 100);
                }
            })
                .catch((err) => {
                    console.error("Write failed:", err);
                    throw err;
                })
        }
    }

    const finishFile = async () => {
        const channel = dataChannelRef.current;

        try {
            // Wait until all received chunks are written.
            await writerQueueRef.current;

            // Close the file.
            await writerRef.current?.close();
            writerRef.current = null;

            // Clear incoming file information.
            setIncomingFile(null);

            // Update progress.
            setTransferProgress(100);
            setTimeout(() => setTransferProgress(null), 2000);

            // Notify sender.
            channel?.send(JSON.stringify({
                type: "file-complete"
            }));

            console.log("File saved successfully!");

        } catch (error) {
            console.error("File saving failed:", error);

            await writerRef.current?.abort().catch(() => { });
            writerRef.current = null;
        }
    };

    const acceptIncomingFileData = async () => {
        const channel = dataChannelRef.current;
        const metadata = incommingRef.current;

        if (!channel || !metadata) return;
        if (!(window as any).showSaveFilePicker) {
            alert("Your browser does not support direct file saving(Use chrome).");
            return;
        }

        try {
            const handle = await (window as any).showSaveFilePicker({
                suggestedName: metadata.name
            });
            const writable = await handle.createWritable();
            writerRef.current = writable;
            writerQueueRef.current = Promise.resolve();
            receivedBytesRef.current = 0;
            setTransferProgress(0);
            channel.send(JSON.stringify({
                type: "file-accept"
            }));
            setIncomingFile(null);
            toast.add({
                title: "File accepted",
                timeout: 5000
            });
            console.log("Ready to receive file!");
        } catch (error) {
            console.log("File transfer failed " + error);
            toast.add({
                title: "File transfer failed",
                timeout: 5000
            });
        }
    }

    const IncomingFiletranferCancel = () => {
        try {
            setIncomingFile(null);
            console.log("file-transfer terminated");
            // channel.close();
            toast.add({
                title: "File transfer cancelled",
                timeout: 5000
            })
        } catch (error) {
            console.log("something went wrong -> " + error);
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
                        const pc = await createPeerConnection();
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

                socket.on("peer-left", () => {
                    console.log("Other participant disconnected");

                    peerConnectionRef.current?.close();
                    peerConnectionRef.current = null;
                    peerIdRef.current = null;
                    pendingCandidatesRef.current = [];

                    setStatus("Other participant disconnected");
                    setTransferProgress(100);
                    setTimeout(() => setTransferProgress(null), 2000);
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

    }, [roomid]);


    return (
        <main className="min-h-screen w-full bg-zinc-950 text-white overflow-x-hidden">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

                <header className="flex flex-col gap-5 sm:flex-row sm:justify-between sm:items-center mb-8">
                    <div>
                        <p className="text-xs uppercase tracking-[3px] text-blue-400 font-semibold mb-2">
                            Voiceaura / P2P Transfer
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                            Share your files securely.
                        </h1>
                        <p className="text-sm text-zinc-400 mt-2">
                            Transfer files directly between devices.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 sm:flex gap-2">
                        <Dialog>
                            <DialogTrigger>
                                <Button className="bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-white rounded-xl px-3 sm:px-4 h-11">
                                    <span className="hidden sm:inline mr-2">Receiver</span>
                                    QR
                                </Button>
                            </DialogTrigger>

                            <DialogContent className="w-[calc(100%-24px)] max-w-sm rounded-2xl bg-zinc-950 border-zinc-800 text-white">
                                <DialogHeader>
                                    <DialogTitle className="text-center">
                                        Receiver QR Generator
                                    </DialogTitle>
                                </DialogHeader>

                                <section className="flex justify-center items-center p-5">
                                    <div ref={renderQr} className="bg-white p-3 rounded-xl max-w-full overflow-hidden" />
                                </section>
                                <p className="text-xs text-zinc-400 text-center">
                                    Scan this QR code to connect with the receiver.
                                </p>
                            </DialogContent>
                        </Dialog>

                        <Button
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-11 px-3 sm:px-4"
                            title="Convert your file into a shareable link"
                        >
                            <span className="hidden sm:inline">Publish</span>
                            <span className="sm:hidden">Publish</span>
                        </Button>

                        <Drawer swipeDirection="down">
                            <DrawerTrigger>
                                <Button className="bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-white rounded-xl h-11 px-3 sm:px-4">
                                    Share
                                </Button>
                            </DrawerTrigger>

                            <DrawerContent className="bg-zinc-950 border-zinc-800 text-white">
                                <DrawerHeader>
                                    <DrawerTitle className="text-center text-xl">
                                        Share your connection
                                    </DrawerTitle>
                                </DrawerHeader>

                                <div className="px-4 pb-8 flex flex-col items-center gap-6">
                                    <p className="text-sm text-zinc-400 text-center">
                                        Send this link to your peer to establish a sharing connection.
                                    </p>

                                    <div className="flex items-center w-full max-w-lg gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-3">
                                        <p className="text-xs sm:text-sm text-zinc-300 truncate flex-1 min-w-0">
                                            {shareUrl}
                                        </p>
                                        <button
                                            onClick={handleURLCopy}
                                            className="shrink-0 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700"
                                        >
                                            {copyStatus ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
                                        </button>
                                    </div>

                                    <div className="flex flex-wrap justify-center gap-4">
                                        <FacebookShareButton url={shareUrl}>
                                            <FacebookIcon size={38} />
                                        </FacebookShareButton>

                                        <XShareButton url={shareUrl} text="Read this next">
                                            <XIcon size={38} />
                                        </XShareButton>

                                        <WhatsappShareButton url={shareUrl}>
                                            <WhatsappIcon size={38} />
                                        </WhatsappShareButton>

                                        <FacebookMessengerShareButton appId={process.env.FB_APP_ID!} url={shareUrl}>
                                            <FacebookMessengerIcon size={38} />
                                        </FacebookMessengerShareButton>

                                        <ThreadsShareButton url={shareUrl}>
                                            <ThreadsIcon size={38} />
                                        </ThreadsShareButton>

                                        <EmailShareButton url={shareUrl}>
                                            <EmailIcon size={38} />
                                        </EmailShareButton>
                                    </div>
                                </div>
                            </DrawerContent>
                        </Drawer>
                    </div>
                </header>

                <div className="flex items-center gap-3 bg-zinc-900/70 border border-zinc-800 rounded-xl px-4 py-3 mb-6">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${status.toLowerCase().includes("connected")
                            ? "bg-green-500"
                            : "bg-yellow-500 animate-pulse"
                        }`} />

                    <p className="text-xs sm:text-sm text-zinc-300 wrap-break-word">
                        {status}
                    </p>
                </div>

                {incomingFile && (
                    <section className="mb-6 bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 sm:p-5">
                        <div className="flex items-start gap-3 mb-4">
                            <div className="p-3 bg-blue-500/15 text-blue-400 rounded-xl">
                                <Download size={23} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <h2 className="font-semibold">Incoming file request</h2>
                                <p className="text-xs text-zinc-400 mt-1 break-all">
                                    {incomingFile.name}
                                </p>
                                <p className="text-xs text-zinc-500 mt-1">
                                    {(Number(incomingFile.size) / 1024).toFixed(2)} KB
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={acceptIncomingFileData}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl"
                            >
                                Accept
                            </Button>

                            <Button
                                onClick={IncomingFiletranferCancel}
                                className="flex-1 bg-red-500 hover:bg-red-700 rounded-xl"
                            >
                                Cancel
                            </Button>
                        </div>
                    </section>
                )}

                <section className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 sm:p-8">

                    <div className="text-center mb-7">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-500/10 text-blue-400 flex justify-center items-center mb-4">
                            <Upload size={30} />
                        </div>

                        <h2 className="text-xl font-semibold">
                            Send a file
                        </h2>

                        <p className="text-sm text-zinc-400 mt-2">
                            Select a file from your device to start sharing.
                        </p>
                    </div>

                    <label className="flex flex-col justify-center items-center text-center gap-3 p-7 sm:p-10 border-2 border-dashed border-zinc-700 hover:border-blue-500 rounded-2xl cursor-pointer transition-colors bg-zinc-950/60">
                        <FileUp size={32} className="text-zinc-400" />

                        <div>
                            <p className="font-medium text-sm">
                                Choose a file from your device
                            </p>
                            <p className="text-xs text-zinc-500 mt-1">
                                Browse files to upload
                            </p>
                        </div>

                        <input
                            type="file"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </label>

                    {file && (
                        <div className="mt-5 p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                                    <File size={22} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">
                                        {fileName}
                                    </p>
                                    <p className="text-xs text-zinc-500 mt-1">
                                        {(file.size / 1024).toFixed(2)} KB
                                    </p>
                                </div>

                                <button
                                    onClick={() => setFile(null)}
                                    className="p-2 text-zinc-400 hover:text-red-400"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            <Button
                                onClick={SendFile}
                                className="w-full mt-5 h-12 rounded-xl bg-blue-600 hover:bg-blue-700"
                            >
                                <Send size={17} className="mr-2" />
                                Start Sending
                            </Button>
                        </div>
                    )}

                    {transferProgress !== null && (
                        <div className="mt-6">
                            <div className="flex justify-between text-xs mb-2">
                                <span className="text-zinc-400">Transfer progress</span>
                                <span className="text-green-400 font-semibold">
                                    {transferProgress.toFixed(2)}%
                                </span>
                            </div>

                            <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                                <div
                                    className="h-full bg-green-500 rounded-full transition-[width] duration-100"
                                    style={{ width: `${transferProgress}%` }}
                                />
                            </div>
                        </div>
                    )}
                </section>

                <section className="mt-8">
                    <div className="text-center mb-5">
                        <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold">
                            Or connect manually
                        </p>
                        <h3 className="text-lg font-semibold mt-2">
                            Share your connection link
                        </h3>
                        <p className="text-xs text-zinc-500 mt-2">
                            Copy and send this link to your receiver.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-2">
                        <p className="text-xs sm:text-sm text-zinc-400 truncate flex-1 min-w-0 px-2">
                            {shareUrl}
                        </p>

                        <Button
                            onClick={handleURLCopy}
                            className="shrink-0 rounded-lg bg-blue-600 hover:bg-blue-700"
                            size="sm"
                        >
                            {copyStatus ? <Check size={17} /> : <Copy size={17} />}
                            <span className="ml-2 hidden sm:inline">
                                {copyStatus ? "Copied" : "Copy"}
                            </span>
                        </Button>
                    </div>
                </section>

                <footer className="mt-12 text-center text-xs text-zinc-600">
                    Voiceaura · Peer-to-peer file sharing
                </footer>
            </div>
        </main>
    )

}

export default SharePage