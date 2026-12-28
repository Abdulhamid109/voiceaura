"use client"

import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";


export default function Page() {
    const [OTP, setOTP] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const router = useRouter();
    const [loader, setLoader] = useState<boolean>(false);
    const [rLoader, setRLoader] = useState<boolean>(false);



    useEffect(() => {
        //before verifying here we need to check the localstorage+email token is available or not(if user has cleared the site data) then navigate to "/"page
        const checkAuthToken = async () => {
            try {
                const localStorageData = localStorage.getItem('email');
                if (!localStorageData) {
                    router.push("/");
                    return;
                }
                setEmail(localStorageData);

            } catch (error) {
                console.log("Something went wrong while fetching the auth token!" + error);
            }
        }
        checkAuthToken();
    }, [router]);

    // const validateOTP = async () => {
    //     setLoader(true);
    //     try {
    //         const response = await fetch('/api/auth/OTPVal', {
    //             method: "POST",
    //             body: JSON.stringify({
    //                 OTP,
    //                 email
    //             })
    //         });

    //         const responseData = await response.json();
    //         if (!response.ok) {
    //             toast.add({
    //                 title: responseData.error || "Failed to validate OTP",
    //                 timeout: 2000
    //             });
    //             setLoader(false);
    //             return;
    //         }
    //         toast.add({ title: "OTP Validation completed successfully" });
    //         signupaccountcreation();
    //     } catch (error) {
    //         console.log("Something went wrong while validating the OTP -> " + error);
    //         setLoader(false);
    //     }
    // }

    const signupaccountcreation = async () => {
        setLoader(true);
        try {
            const response = await fetch('/api/auth/signup', {
                method: "POST",
                body: JSON.stringify({
                    OTP,
                    email
                }),
                headers:{
                    'Content-Type':'application/json'
                }
            });
            const responseData = await response.json();
            if (!response.ok) {
                toast.add({
                    title: responseData.error || "Failed to validate OTP",
                    timeout: 2000
                });
                setLoader(false);
                return;
            }
            toast.add({ title: "Account created successfully" });
            localStorage.removeItem('email');
            router.push("/auth/login");
        } catch (error) {
            console.log("Something went wrong while creating the account -> " + error);
            setLoader(false);
        } finally {
            setLoader(false);
        }
    }

    const resendOTP = async () =>{
        setRLoader(true);
        try {
            const storedEmail = localStorage.getItem('email')
            const response = await fetch("/api/auth/resend-email",{
                method:"POST",
                body:JSON.stringify({
                    email:storedEmail,
                    reason:"password"
                }),
                headers:{
                    "Content-Type":'application/json'
                }
            });
            const resbody = await response.json();
            if(!response.ok){
                toast.add({title:resbody.error||"Something went wrong",timeout:2000});
                setRLoader(false);
                return;
            }
            if(response.status===200){
                setOTP("");
                toast.add({title:"OTP Sent successfully",timeout:2000})
            }
        } catch (error) {
            console.log("Something went wrong"+error);
            setRLoader(false);
        } finally{
            setRLoader(false);
        }
    }
    return (
        <section className="flex min-h-screen flex-col items-center justify-center px-5 bg-[#08090d]">
            <div className="w-full max-w-sm flex flex-col gap-5">

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Confirm Your Email
                    </h1>
                    <p className="text-sm text-zinc-400">
                        Enter the 6-digit code sent to your email address.
                    </p>
                </div>

                <div className="flex flex-col gap-4">
                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="000000"
                        onChange={(e) => setOTP(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        value={OTP}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-4 text-center text-xl font-semibold tracking-[0.5em] text-white placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition"
                    />

                    {
                        loader?<button
                        disabled
                        className="w-full flex justify-center items-center rounded-xl bg-linear-to-r from-gray-700 to-gray-500 py-3 font-medium text-white transition duration-300 hover:from-gray-600 hover:to-gray-400"
                    >
                        <Spinner/>
                    </button>:
                        <button
                        onClick={signupaccountcreation}
                        className="w-full rounded-xl bg-linear-to-r from-blue-700 to-blue-500 py-3 font-medium text-white transition duration-300 hover:from-blue-600 hover:to-blue-400"
                    >
                        Verify Email
                    </button>
                    }
                </div>

                <p className="text-center text-sm text-zinc-500">
                    Didn't receive the code?{" "}
                    <button disabled={rLoader} onClick={resendOTP} className="font-medium text-blue-400 hover:text-blue-300 transition">
                        {rLoader?<Spinner/>:"Resend OTP"}
                    </button>
                </p>

            </div>
        </section>
    );
}
