"use client"

import { Spinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'

const Page = () => {
    const [loader,setLoader] = useState<boolean>(false);
    const [password,setPassword] = useState<string>("");
    const [email,setEmail] = useState<string>("");
    const [error,setError] = useState<string>("");
    const router = useRouter();


    //before verifying here we need to check the localstorage+email token is available or not(if user has cleared the site data) then navigate to "/"page
    useEffect(() => {
            const checkAuthToken = async () => {
                try {
                    const localStorageData = localStorage.getItem('email');
                    if (!localStorageData) {
                        router.replace("/auth/forgot-password");
                        return;
                    }
                    setEmail(localStorageData);
    
                } catch (error) {
                    console.log("Something went wrong while fetching the auth token!" + error);
                }
            }
            checkAuthToken();
        }, [router]);

    const confirmAndUpdatePassword =async()=>{
        setLoader(true);
        try {
            const response = await fetch('/api/auth/updatePassword',{
                method:"POST",
                body:JSON.stringify(
                    {
                        password,
                        email
                    }
                )
            });

            const resbody = await response.json();
            if(!response.ok){
                toast.add({title:resbody.error||"Something went wrong",timeout:2000});
                return;
            }

            if(response.status===200){
                toast.add({title:"Password Updated successfully",timeout:2000});
                router.push("/auth/login");
                localStorage.removeItem('email');
            }
        } catch (error) {
            console.log("Error -> "+error);
            toast.add({title:"Something went wrong ",timeout:2000});
            setLoader(false);
        } finally{
            setLoader(false);
        }
    }
  return (
    <section className="flex min-h-screen flex-col items-center justify-center px-5 bg-[#08090d]">
            <div className="w-full max-w-sm flex flex-col gap-5">

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Update Your Password
                    </h1>
                    
                </div>

                <div className="flex flex-col gap-4">
                    <input
                        type="text"
                        onChange={(e)=>setPassword(e.target.value)}
                        placeholder="New Password"
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-4 text-xl font-semibold text-white placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition"
                    />
                    <input
                        type="text"
                        onChange={(e)=>{
                            if(password!==e.target.value){
                                setError("Passwords do not match");
                            }else{
                                setError("")
                            }
                        }}
                        placeholder="Confirm Password"
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-4 text-xl font-semibold text-white placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition"
                    />

                    {
                        loader?<button
                        disabled
                        className="w-full flex justify-center items-center rounded-xl bg-linear-to-r from-gray-700 to-gray-500 py-3 font-medium text-white transition duration-300 hover:from-gray-600 hover:to-gray-400"
                    >
                        <Spinner/>
                    </button>:
                        <button
                        onClick={confirmAndUpdatePassword}
                        className="w-full rounded-xl bg-linear-to-r from-blue-700 to-blue-500 py-3 font-medium text-white transition duration-300 hover:from-blue-600 hover:to-blue-400"
                    >
                        Update
                    </button>
                    }
                    <label className='text-center p-1 text-red-500'>{error}</label>
                </div>

                <p className="text-center text-sm text-zinc-500">
                    Didn't receive the code?{" "}
                    <button className="font-medium text-blue-400 hover:text-blue-300 transition">
                        Resend OTP
                    </button>
                </p>

            </div>
        </section>
  )
}

export default Page