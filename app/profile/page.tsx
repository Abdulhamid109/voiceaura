"use client"
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PersonStanding } from 'lucide-react'
import { useEffect, useState } from 'react'



const Page = () => {
    const [FullName, setFullName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [editProfileLoader, setEditProfileLoader] = useState<boolean>(false);
    const [draftName,setDraftName] = useState<string>('');
const [open, setOpen] = useState(false);


    useEffect(() => {
        const getProfileData = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/profile`, {
                    headers: { "Content-Type": "application/json" },
                    method: "GET"
                });

                if (response.status !== 200) {
                    setError("Couldn't fetch the Profile Details");
                }
                if (response.status === 200) {
                    const resbody = await response.json();
                    console.log("Email -> " + resbody.data.email)
                    setEmail(resbody.data.email);
                    setFullName(resbody.data.fName);

                }
            } catch (error) {
                console.log("Something went wrong -> " + error);
                setError("Something went wrong -> " + error);
            } finally {
                setLoading(false);
            }
        }

        getProfileData();
    }, []);

    const editProfileData = async () => {
        // e.preventDefault();
        setEditProfileLoader(true);
        try {
            const response = await fetch('/api/editprofile', {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    "name": draftName,
                    "email": email
                }),
                method: "POST"
            });

            if (response.status !== 200) {
                setError("Something went wrong");
            }
            if (response.status === 200) {
                const resbody = await response.json();
                // console.log("Email -> " + resbody.data.email)
                // setEmail(resbody.data.email);
                setFullName(resbody.data.fName);
                setOpen(false);
            }
        } catch (error) {
            console.log("Something went wrong -> " + error);
            setError("Something went wrong -> " + error);
        } finally {
            setEditProfileLoader(false);
        }
    }

    const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
        // start the form from the current saved values
        setDraftName(FullName);
        // setDraftEmail(email);
        // setUpdateError('');
    }
};
    return (
        <div className='min-h-screen max-w-full'>
            <Navbar />
            {
                loading ?
                    <div className='flex justify-center items-center animate-pulse'>Fetching the profile details</div>
                    : <section className='flex items-center gap-1 flex-col '>
                        <div className='flex justify-center items-center gap-2 mt-15'>
                            <div className='p-10 bg-linear-to-t from-gray-600 to-gray-900 rounded-md '>
                                <PersonStanding size={50} />
                            </div>
                            <div className='flex flex-col'>
                                <Button>Upload Your Picture</Button>
                                <label className='w-40 text-center text-[12px] p-2 text-blue-400 font-thin'> <span className='font-bold'>Note : </span>Your photo will be shown to others when your camera is off.</label>
                            </div>
                        </div>

                        <section className='max-w-full flex flex-col min-w-[40ch] field-sizing-content justify-center items-start mt-8'>
                            <div className='p-4 w-full rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900'>{FullName}</div>
                            <div className='p-4 w-full rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900'>{email}</div>

                            <section className="mt-2 grid w-full grid-cols-2 gap-2">
                                <Dialog open={open} onOpenChange={handleOpenChange}>
                                    <DialogTrigger>
                                        <Button className="w-full">Edit</Button>
                                    </DialogTrigger>

                                    <DialogContent>
                                        <DialogTitle>Update Your Data</DialogTitle>

                                        <section className="flex flex-col items-center gap-2">
                                            <input
                                                type="text"
                                                value={draftName}
                                                onChange={(e) => setDraftName(e.target.value)}
                                                className="p-4 w-full rounded-2xl mt-2 border border-blue-900 tracking-wider bg-zinc-800"
                                            />

                                            <input
                                                type="email"
                                                value={email}
                                                disabled
                                                title='Registered email cannot be changed'
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="p-4 cursor-none w-full rounded-2xl mt-2 border border-blue-900 tracking-wider bg-zinc-800"
                                            />

                                            <div className="mt-2 grid w-full grid-cols-2 gap-2">
                                                <Button onClick={()=>{editProfileData()}} className="w-full">Update</Button>

                                                <DialogClose>
                                                    <Button variant="outline" className="w-full">
                                                        Close
                                                    </Button>
                                                </DialogClose>
                                            </div>
                                        </section>
                                    </DialogContent>
                                </Dialog>

                                <Button className="w-full">Change Password</Button>
                            </section>
                        </section>
                    </section>
            }
        </div>
    )
}

export default Page