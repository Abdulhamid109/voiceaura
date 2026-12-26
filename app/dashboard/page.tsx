
"use client"
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/toast';
import { Phone, Send, Video } from 'lucide-react';
import { useRouter } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react';

const Page = () => {
    const [uidCheck, setuidCheck] = useState<boolean>(true);
    const [email, setEmail] = useState<string>("");
    const [name, setName] = useState<string>("");
    const [videoName, setVideoName] = useState<string>("");
    const [roomName, setRoomName] = useState<string>("");
    const [meetingURL,setMeetingURL] = useState<string>("");
    const [videoRoomName, setVideoRoomName] = useState<string>("");
    const [recipientEmail,setRecipientEmail] = useState<string>("");
    const [audioRecipientEmail,setAudioRecipientEmail] = useState<string>("");
    const [vloader,setVLoader] = useState<boolean>(false);
    const [vOpen,setVOpen] = useState<boolean>(false);
    const [aloader,setALoader] = useState<boolean>(false);
    const [aOpen,setAOpen] = useState<boolean>(false);
    // const [audioRoomLoader,setAudioRoomLoader] = useState<boolean>(false);
    // const [videoRoomLoader,setVideoRoomLoader] = useState<boolean>(false);
    const router = useRouter();


    //this is till the time of proxy implementation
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
                setVideoName(resbody.data.fName);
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

    const videoMeetingCall = async(e:React.SubmitEvent) =>{
        e.preventDefault();
        setVLoader(true);
        try {
            const roomid = crypto.randomUUID();
            const response = await fetch(
                '/api/invite-email',
                {
                    method:"POST",
                    body:JSON.stringify(
                        {
                            "fName":name,
                            "inviteLink":`https://voiceaura.co.in/videocall/${encodeURIComponent(videoRoomName.trim())}/${roomid}`,
                            "recipient":recipientEmail
                        }
                    ),
                    headers:{
                        "Content-Type":'application/json'
                    }
                }
            );

            if(!response.ok){
                toast.add({title:"Something went wrong try again later",timeout:5000});
                setVLoader(false);
                return;
            }
            if(response.status===200){
                router.push(`/videocall/${encodeURIComponent(videoRoomName.trim())}/${roomid}`);
                setVOpen(false);
            }
                                            
        } catch (error) {
            console.log("Something went wrong"+error);
            toast.add({
                title:"Something went wrong",
                timeout:5000
            });
            setVLoader(false);
        } finally{
            setVLoader(false);
        }
    }

    const audioMeetingCall = async(e:React.SubmitEvent) =>{
        e.preventDefault();
        setALoader(true);
        try {
            const roomid = crypto.randomUUID();
            const response = await fetch(
                '/api/invite-email',
                {
                    method:"POST",
                    body:JSON.stringify(
                        {
                            "fName":name,
                            "inviteLink":`https://voiceaura.co.in/call/${encodeURIComponent(roomName.trim())}/${roomid}`,
                            "recipient":audioRecipientEmail
                        }
                    ),
                    headers:{
                        "Content-Type":'application/json'
                    }
                }
            );

            if(!response.ok){
                toast.add({title:"Something went wrong try again later",timeout:5000});
                setALoader(false);
                return;
            }
            if(response.status===200){
                router.push(`/call/${encodeURIComponent(roomName.trim())}/${roomid}`);
                setAOpen(false);
            }
                                            
        } catch (error) {
            console.log("Something went wrong"+error);
            toast.add({
                title:"Something went wrong",
                timeout:5000
            });
            setALoader(false);
        } finally{
            setALoader(false);
        }
    }

    
return (
        <Suspense>
            <main className="min-h-screen w-full text-white overflow-x-hidden">
                <Navbar />

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">

                    <header className="mb-9 sm:mb-12 text-center sm:text-left">
                        <p className="text-xs sm:text-sm text-blue-400 font-medium tracking-widest uppercase mb-2">
                            Communication workspace
                        </p>
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
                            What would you like to do?
                        </h1>
                        <p className="text-sm sm:text-base text-zinc-400 mt-2">
                            Connect, communicate and share files securely.
                        </p>
                    </header>

                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">

                        <Dialog open={aOpen} onOpenChange={setAOpen}>
                            <DialogTrigger>
                                <button className="group w-full min-h-37.5 sm:min-h-47.5 p-5 sm:p-7 rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-800 to-zinc-900 hover:border-blue-500/60 hover:bg-zinc-800 transition-all duration-300 text-left">
                                    <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                                        <Phone size={23} />
                                    </div>
                                    <h2 className="font-semibold text-lg">
                                        Audio Call
                                    </h2>
                                    <p className="text-sm text-zinc-400 mt-1">
                                        Start a voice communication session.
                                    </p>
                                </button>
                            </DialogTrigger>

                            <DialogContent className="w-[calc(100%-24px)] max-w-md rounded-2xl bg-zinc-950 border border-zinc-800 text-white p-5 sm:p-6">
                                <DialogTitle className="text-xl font-semibold text-center mb-3">
                                    Start an Audio Call
                                </DialogTitle>
                                <DialogDescription><p className='text-center font-bold animate-pulse text-blue-500'>Your Audio will be off by default!</p></DialogDescription>

                                <div className="flex flex-col gap-3">
                                    <form onSubmit={audioMeetingCall}>
                                        <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Your name
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Name"
                                            value={name}
                                            onChange={(e)=>setName(e.target.value)}
                                            required
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 outline-none text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Your email
                                        </label>
                                        <input
                                            type="email"
                                            disabled
                                            value={email}
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Room name
                                        </label>
                                        <input
                                            type="text"
                                            value={roomName}
                                            onChange={(e) => setRoomName(e.target.value)}
                                            placeholder="Enter room name"
                                            required
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-blue-500 outline-none text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Recipient email
                                        </label>
                                        <input
                                            type="email"
                                            placeholder="example@gmail.com"
                                            value={audioRecipientEmail}
                                            onChange={(e)=>setAudioRecipientEmail(e.target.value)}
                                            required
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-blue-500 outline-none text-sm"
                                        />
                                    </div>

                                    
                                        {
                                            aloader?
                                            <button
                                            disabled
                                            className="w-full flex justify-center items-center h-12 rounded-xl mt-2 bg-blue-900 text-white hover:bg-blue-700"
                                        >
                                            <Spinner/>
                                        </button>
                                        :<button
                                            disabled={!roomName.trim() || aloader}
                                            className="w-full h-12 rounded-xl mt-2 bg-blue-900 text-white hover:bg-blue-700"
                                        >
                                            Start Meeting
                                        </button>
                                        }
                                    
                                    </form>
                                </div>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={vOpen} onOpenChange={setVOpen}>
                            <DialogTrigger>
                                <button className="group w-full min-h-37.5 sm:min-h-47.5 p-5 sm:p-7 rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-800 to-zinc-900 hover:border-purple-500/60 transition-all duration-300 text-left">
                            <div className="w-12 h-12 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                                <Video size={23} />
                            </div>
                            <h2 className="font-semibold text-lg">
                                Video Call
                            </h2>
                            <p className="text-sm text-zinc-400 mt-1">
                                Connect face-to-face with others.
                            </p>
                        </button>
                            </DialogTrigger>
                            <DialogContent  className="w-[calc(100%-24px)] max-w-md rounded-2xl bg-zinc-950 border border-zinc-800 text-white p-5 sm:p-6">
                                <DialogTitle className="text-xl font-semibold text-center mb-3">
                                    Start an Video Call
                                </DialogTitle>
                                <DialogDescription><p className='text-center font-bold animate-pulse text-blue-500'>Your Camera and Audio will be off by default!</p></DialogDescription>

                                <div className="flex flex-col gap-3">
                                    <form onSubmit={videoMeetingCall} className="flex flex-col gap-3">
                                        <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Your name
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Name"
                                            value={videoName}
                                            onChange={(e)=>setVideoName(e.target.value)}
                                            required
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 outline-none text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Your email
                                        </label>
                                        <input
                                            type="email"
                                            disabled
                                            value={email}
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Room name
                                        </label>
                                        <input
                                            type="text"
                                            value={videoRoomName}
                                            onChange={(e) => setVideoRoomName(e.target.value)}
                                            placeholder="Enter room name"
                                            required
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-blue-500 outline-none text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-400 mb-1.5 block">
                                            Recipient email
                                        </label>
                                        <input
                                            type="email"
                                            placeholder="example@gmail.com"
                                            value={recipientEmail}
                                            onChange={(e)=>setRecipientEmail(e.target.value)}
                                            required
                                            className="w-full min-w-0 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-blue-500 outline-none text-sm"
                                        />
                                    </div>

                                        {
                                            vloader?<button
                                            disabled
                                            className="w-full flex justify-center items-center h-12 rounded-xl mt-2 bg-blue-600 text-white hover:bg-blue-700"
                                        >
                                            <Spinner/>
                                        </button>:
                                        <button
                                            type='submit'
                                            disabled={!videoRoomName.trim() || vloader}
                                            className="w-full h-12 rounded-xl mt-2 bg-blue-600 text-white hover:bg-blue-700"
                                        >
                                            Start Meeting
                                        </button>
                                        }
                                    
                                    </form>
                                </div>
                            </DialogContent>
                        </Dialog>

                        <button
                            onClick={() => {
                                const roomid = crypto.randomUUID();
                                router.push(`/share/fileShare/${roomid}`);
                            }}
                            className="group w-full min-h-37.5 sm:min-h-47.5 p-5 sm:p-7 rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-800 to-zinc-900 hover:border-emerald-500/60 transition-all duration-300 text-left sm:col-span-2 lg:col-span-1"
                        >
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                                <Send size={23} />
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="font-semibold text-lg">
                                    File Sharing
                                </h2>
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-1 rounded-full">
                                    Beta
                                </span>
                            </div>
                            <p className="text-sm text-zinc-400 mt-1">
                                Transfer files directly between devices.
                            </p>
                        </button>
                    </section>

                    <div className="flex items-center gap-4 my-9 sm:my-12">
                        <div className="h-px bg-zinc-800 flex-1" />
                        <span className="text-xs text-zinc-500 uppercase tracking-widest">
                            Or join an existing session
                        </span>
                        <div className="h-px bg-zinc-800 flex-1" />
                    </div>

                    <section className="max-w-2xl mx-auto">
                        <div className="p-4 sm:p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60">
                            <h3 className="font-semibold text-base sm:text-lg mb-2">
                                Join a meeting
                            </h3>
                            <p className="text-sm text-zinc-400 mb-4">
                                Paste a meeting invitation link to join an existing session.
                            </p>

                            <div >
                                <form className="flex flex-col sm:flex-row gap-3">
                                    <input
                                    type="url"
                                    onChange={(e)=>setMeetingURL(e.target.value)}
                                    placeholder="Paste your meeting link"
                                    required
                                    title='Kindly paste your meeting link'
                                    className="flex-1 min-w-0 w-full p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-blue-500 outline-none text-sm"
                                />

                                <Button
                                type='submit'
                                onClick={()=>{router.push(meetingURL)}}
                                className="h-12 w-full text-white sm:w-auto px-7 rounded-xl bg-blue-600 hover:bg-blue-700 whitespace-nowrap">
                                    Join Meeting
                                </Button>
                                </form>
                            </div>
                        </div>
                    </section>

                    <footer className="text-center mt-10 text-xs text-zinc-600">
                        Secure communication • Voiceaura
                    </footer>
                </div>
            </main>
        </Suspense>
)

}

export default Page