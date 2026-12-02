"use client"
import { useGetCookie } from 'cookies-next'
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'

const Navbar = () => {
    const getCookieData = useGetCookie();
    const [cookieStatus, setCookieStatus] = useState<boolean>(false);

    useEffect(() => {
        const CookieStat = () => {
            if (!getCookieData('token')) {
                setCookieStatus(false);
            } else {
                setCookieStatus(true);
            }
        }

        CookieStat();
    }, [getCookieData])

    const router = useRouter();

    const logoutFunction = async()=>{
        try {
            const response = await fetch("/api/auth/logout",{
                headers:{"Content-Type":'application/json'},
                method:'GET'
            });
            if(response.status!==200){
                console.log("Something went wrong -> ")
            }
            if(response.status===200){
                router.push("/");
            }
        } catch (error) {
            console.log("Failed to perform the logout functionality -> "+error)
        }
    }
    return (
        <section>
            <nav className='flex justify-between items-center gap-2 p-5 m-10 rounded-full bg-white/10 backdrop-blur-2xl border-white/10 shadow-2xl shadow-black/20'>
                <Link href={"/dashboard"} className='bg-linear-to-br from-blue-500 to-red-900 text-transparent bg-clip-text text-xl font-bold'>VoiceAura</Link>
                <div className='flex justify-center items-center list-none gap-4'>
                    {
                        cookieStatus?<Link href={"/profile"}>Profile</Link>:""
                    }
                    <li>About</li>
                    <li>Privacy</li>
                    <li>Services</li>
                    {
                        cookieStatus?<button onClick={logoutFunction} >Logout</button>:<Link href={"/auth/login"}>Login</Link>
                    }
                </div>
            </nav>
        </section>
    )
}

export default Navbar