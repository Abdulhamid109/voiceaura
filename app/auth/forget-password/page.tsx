"use client"

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'

const Page = () => {
    const [email, setEmail] = useState<string>("");
    const [loader, setLoader] = useState<boolean>(false);
    const [oLoader, setOLoader] = useState<boolean>(false);
    const [open, setOpen] = useState<boolean>(false);
    const [OTP, setOTP] = useState<string>('')
    const router = useRouter();

    const findAccount = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoader(true);
        setOpen(false);
        try {
            const response = await fetch('/api/auth/preAuthVal', {
                method: "POST",
                body: JSON.stringify({
                    email
                }),
                headers: { 'Content-Type': 'application/json' }
            });

            const resbody = await response.json();
            if (!response.ok) {
                toast.add({ title: resbody.error || "Something went wrong", timeout: 2000 });
                console.log("Something went wrong");
                return;
            }

            if (response.status === 200) {
                toast.add({ title: "OTP Sent", timeout: 2000 });
                setOpen(true);
                setOTP("")
            }
        } catch (error) {
            console.log("Error -> " + error);
            toast.add({ title: "Something went wrong", timeout: 2000 })
            setLoader(false);
            setOpen(false);
        } finally {
            setLoader(false);
        }
    }

    const OTPValidation = async () => {
        setOLoader(true);
        setOpen(true);
        try {
            const response = await fetch('/api/auth/OTPVal', {
                method: "POST",
                body: JSON.stringify({
                    OTP,
                    email
                }),
                headers: {
                    "Content-Type": 'application/json'
                }
            });

            const resbody = await response.json();
            if (!response.ok) {
                toast.add({ timeout: 2000, title: resbody.error || "Something went wrong" });
                return;
            }
            if (response.status === 200) {
                setOpen(false);
                localStorage.setItem('email', email);
                router.push("/auth/update-password");
            }
        } catch (error) {
            console.log("Error -> " + error);
            toast.add({ title: "Something went wrong", timeout: 2000 })
            setOLoader(false);
            setOpen(false);
        } finally {
            setOLoader(false);
        }
    }



    return (
        <section className="flex min-h-screen flex-col items-center justify-center px-5 bg-[#08090d]">
            <div className="w-full max-w-sm flex flex-col gap-5">

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Find your account
                    </h1>
                    <p className="text-sm text-zinc-400">
                        Enter your registered email address.
                    </p>
                </div>

                <div className="flex flex-col gap-4">
                    <form onSubmit={findAccount} className='flex flex-col gap-4'>
                        <input
                            type="text"
                            placeholder="emailAddress@example.eg"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-4 text-xl font-semibold text-white placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition"
                        />

                        <button
                            disabled={loader}
                            className="w-full flex justify-center items-center rounded-xl bg-linear-to-r from-blue-700 to-blue-500 py-3 font-medium text-white transition duration-300 hover:from-blue-600 hover:to-blue-400"
                        >
                            {loader ? <Spinner /> : "Continue"}
                        </button>
                    </form>
                    <Dialog open={open} onOpenChange={(nextOpen) => {
                        if (!nextOpen) return;
                        setOpen(true);
                    }}>
                        <DialogContent className="border border-zinc-800 bg-[#08090d] text-white">
                            <DialogTitle>
                                <h1 className="text-xl font-semibold">Verify Your Email Address</h1>
                            </DialogTitle>

                            <section className="flex flex-col gap-4">
                                <p className="text-sm text-zinc-400">
                                    Enter the 6-digit OTP sent to {email}
                                </p>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    placeholder="000000"
                                    value={OTP}
                                    onChange={(e) =>
                                        setOTP(e.target.value.replace(/\D/g, "").slice(0, 6))
                                    }
                                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-4 text-center text-xl font-semibold tracking-[0.5em] text-white placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none"
                                />

                                <button
                                    onClick={OTPValidation}
                                    disabled={OTP.length !== 6 || oLoader}
                                    className="w-full rounded-xl bg-linear-to-r flex justify-center items-center from-blue-700 to-blue-500 py-3 font-medium text-white transition hover:from-blue-600 hover:to-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {oLoader ? <Spinner /> : "Verify OTP"}
                                </button>
                            </section>
                        </DialogContent>
                    </Dialog>

                </div>

                <p className="text-center text-sm text-zinc-500">
                    Have trouble finding the account?{" "}
                    <a href='mailto:help&support@voiceaura.co.in' className="font-medium text-blue-400 hover:text-blue-300 transition">
                        Contact us
                    </a>
                </p>

            </div>
        </section>
    )
}

export default Page