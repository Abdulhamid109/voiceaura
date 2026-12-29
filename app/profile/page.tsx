"use client"
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'
import { DialogDescription } from '@base-ui/react'
import { PersonStanding } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'



const Page = () => {
    const [FullName, setFullName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [editProfileLoader, setEditProfileLoader] = useState<boolean>(false);
    const [draftName, setDraftName] = useState<string>('');
    const [open, setOpen] = useState<boolean>(false);
    const [deleteLoader, setDeleteLoader] = useState<boolean>(false);
    const [dOpen, setDOpen] = useState<boolean>(false);
    const router = useRouter();

    const [timeSpend, setTimeSpend] = useState(0);
    const [totalLimit] = useState(150);
    const [usageLoading, setUsageLoading] = useState(false);

    const remainingTime = Math.max(0, totalLimit - timeSpend);
    const usagePercentage = Math.min(
        100,
        (timeSpend / totalLimit) * 100
    );

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return `${minutes}:${String(secs).padStart(2, "0")}`;
    };

    const getTranslationUsage = async () => {
        setUsageLoading(true);

        try {
            const response = await fetch("/api/t-usage", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const result = await response.json();
            console.log("Data => "+JSON.stringify(result));
            if (!response.ok) {
                throw new Error(result.error || "Unable to fetch usage");
            }

            setTimeSpend(result.data.timeSpend ?? 0);

        } catch (error) {
            console.error("Usage fetch error:", error);
        } finally {
            setUsageLoading(false);
        }
    };

    useEffect(() => {
        const data = async() =>{await getTranslationUsage()}
        data();
    }, []);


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

    const deleteUserData = async () => {
        setDeleteLoader(true);
        setDOpen(true);
        try {
            const response = await fetch('/api/auth/delete-account', {
                method: "DELETE",
                headers: { "Content-Type": 'application/json' }
            });
            const resbody = await response.json();
            if (!response.ok) {
                toast.add({ title: resbody.error || "Something went wrong" });
                setDeleteLoader(false);
                setDOpen(true);
                return;
            }

            if (response.status === 200) {
                setDOpen(false);
                router.push("/")
            }

        } catch (error) {
            console.log(error);
            toast.add({ title: "Something went wrong", timeout: 2000 });
            setDeleteLoader(false);
        } finally {
            setDeleteLoader(false);
        }
    }

    return (
        <main className="min-h-screen w-full bg-zinc-950 text-white overflow-x-hidden">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
                <header className="mb-8">
                    <p className="text-xs uppercase tracking-[3px] text-blue-400 font-semibold mb-2">
                        Account settings
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold">
                        Your Profile
                    </h1>
                    <p className="text-sm text-zinc-400 mt-2">
                        Manage your personal information and account preferences.
                    </p>
                </header>

                {loading ? (
                    <div className="min-h-75 flex flex-col justify-center items-center gap-3">
                        <div className="w-10 h-10 rounded-full border-2 border-zinc-700 border-t-blue-500 animate-spin" />
                        <p className="text-sm text-zinc-400 animate-pulse">
                            Fetching your profile details...
                        </p>
                    </div>
                ) : (
                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl overflow-hidden">

                        <section className="p-5 sm:p-8 border-b border-zinc-800">
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">

                                <div className="relative shrink-0">
                                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-linear-to-br from-zinc-700 to-zinc-950 border border-zinc-700 flex justify-center items-center overflow-hidden">
                                        <PersonStanding size={55} className="text-zinc-300" />
                                    </div>
                                </div>

                                <div className="flex flex-col items-center sm:items-start text-center sm:text-left flex-1">
                                    <h2 className="text-xl font-semibold">
                                        {FullName}
                                    </h2>
                                    <p className="text-sm text-zinc-400 mt-1 break-all">
                                        {email}
                                    </p>

                                    <div className="mt-4">
                                        <Button
                                            variant="outline"
                                            className="rounded-xl border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-white"
                                        >
                                            Upload Your Picture
                                        </Button>
                                    </div>

                                    <p className="text-[11px] text-zinc-500 mt-3 max-w-xs">
                                        Your photo will be shown to others when your camera is turned off.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section className="p-5 sm:p-8">
                            <div className="mb-6">
                                <h3 className="font-semibold text-lg">
                                    Personal Information
                                </h3>
                                <p className="text-xs text-zinc-500 mt-1">
                                    Your registered account details.
                                </p>
                            </div>

                            <div className="flex flex-col gap-5">

                                <div>
                                    <label className="text-xs text-zinc-400 mb-2 block">
                                        Full Name
                                    </label>
                                    <div className="w-full p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 wrap-break-word">
                                        {FullName}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs text-zinc-400 mb-2 block">
                                        Email Address
                                    </label>
                                    <div className="w-full p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-400 break-all">
                                        {email}
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 p-4 rounded-xl bg-zinc-900 border border-zinc-800">

                                                <div className="flex justify-between items-center mb-4">
                                                    <div>
                                                        <h3 className="font-semibold text-sm">
                                                            Translation Usage
                                                        </h3>
                                                        <p className="text-xs text-zinc-500 mt-1">
                                                            Your free demo allowance
                                                        </p>
                                                    </div>

                                                    <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400">
                                                        Free Plan
                                                    </span>
                                                </div>

                                                {usageLoading ? (
                                                    <p className="text-sm text-zinc-400">
                                                        Loading usage...
                                                    </p>
                                                ) : (
                                                    <>
                                                        <div className="flex justify-between items-end mb-2">
                                                            <div>
                                                                <p className="text-2xl font-bold">
                                                                    {formatTime(timeSpend)}
                                                                </p>
                                                                <p className="text-xs text-zinc-500">
                                                                    Time utilized
                                                                </p>
                                                            </div>

                                                            <div className="text-right">
                                                                <p className="text-sm font-medium text-zinc-300">
                                                                    {formatTime(remainingTime)}
                                                                </p>
                                                                <p className="text-xs text-zinc-500">
                                                                    Remaining
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                                                            <div
                                                                className="h-full rounded-full bg-blue-500 transition-all duration-500"
                                                                style={{ width: `${usagePercentage}%` }}
                                                            />
                                                        </div>

                                                        <div className="flex justify-between mt-2">
                                                            <span className="text-xs text-zinc-500">
                                                                {Math.round(usagePercentage)}% used
                                                            </span>
                                                            <span className="text-xs text-zinc-500">
                                                                2:30 total allowance
                                                            </span>
                                                        </div>

                                                        {remainingTime === 0 && (
                                                            <p className="text-xs text-red-400 mt-3">
                                                                Your free translation allowance has been exhausted.
                                                            </p>
                                                        )}
                                                    </>
                                                )}
                                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">
                                <Dialog open={open} onOpenChange={handleOpenChange}>
                                    <DialogTrigger>
                                        <Button className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700">
                                            Edit Profile
                                        </Button>
                                    </DialogTrigger>

                                    <DialogContent className="w-[calc(100%-24px)] max-w-md rounded-2xl bg-zinc-950 border-zinc-800 text-white">
                                        <DialogTitle className="text-xl font-semibold">
                                            Update Your Profile
                                        </DialogTitle>

                                        <section className="flex flex-col gap-4 mt-3">

                                            <div>
                                                <label className="text-xs text-zinc-400 mb-2 block">
                                                    Full Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={draftName}
                                                    onChange={(e) => setDraftName(e.target.value)}
                                                    placeholder="Enter your name"
                                                    className="p-3.5 w-full rounded-xl border border-zinc-800 focus:border-blue-500 outline-none bg-zinc-900 text-sm"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-xs text-zinc-400 mb-2 block">
                                                    Email Address
                                                </label>
                                                <input
                                                    type="email"
                                                    value={email}
                                                    disabled
                                                    title="Registered email cannot be changed"
                                                    className="p-3.5 w-full rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-500 text-sm"
                                                />
                                            </div>

                                            

                                            <div className="grid grid-cols-2 gap-3 mt-2">
                                                <Button
                                                    onClick={() => editProfileData()}
                                                    className="w-full rounded-xl bg-blue-600 hover:bg-blue-700"
                                                >
                                                    Update
                                                </Button>

                                                <DialogClose>
                                                    <Button
                                                        variant="outline"
                                                        className="w-full rounded-xl border-zinc-700"
                                                    >
                                                        Cancel
                                                    </Button>
                                                </DialogClose>
                                            </div>
                                        </section>
                                    </DialogContent>
                                </Dialog>

                                <Dialog>
                                    <DialogTrigger><Button
                                        variant="outline"
                                        className="w-full h-12 rounded-xl border-red-700 bg-red-800 hover:bg-red-700 text-white"
                                    >
                                        Delete Account
                                    </Button></DialogTrigger>
                                    <DialogContent>
                                        <DialogTitle><h1 className='text-center'>Are You sure you want delete?</h1></DialogTitle>
                                        <section className='flex flex-col justify-center items-center'>
                                            <h3 className='text-start text-red-500 p-3'><span className='font-bold'>Note:</span> Once confirmed all your data assocaited to this account will be terminated immediately</h3>
                                            <div className='flex justify-between items-center w-full gap-2'>
                                                <DialogClose className="w-1/2"><Button className="w-full">Cancel</Button></DialogClose>
                                                {
                                                    deleteLoader ? <Button disabled className="w-1/2 disabled:cursor-not-allowed flex justify-center items-center">
                                                        <Spinner />
                                                    </Button> : <Button onClick={deleteUserData} className="w-1/2 bg-red-500 text-white">Delete</Button>
                                                }
                                            </div>
                                        </section>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </section>
                    </div>
                )}

                {/* Footer */}
                <footer className="text-center mt-8 text-xs text-zinc-600">
                    Voiceaura · Account Management
                </footer>
            </div>
        </main>
    )

}

export default Page