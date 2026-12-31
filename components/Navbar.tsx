
"use client"

import { useGetCookie } from 'cookies-next'
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'

const Navbar = () => {
    const getCookieData = useGetCookie();
    const [cookieStatus, setCookieStatus] = useState<boolean>(false);
    const [menuOpen, setMenuOpen] = useState(false);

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

    const logoutFunction = async () => {
        try {
            const response = await fetch("/api/auth/logout", {
                headers: { "Content-Type": 'application/json' },
                method: 'GET'
            });

            if (response.status !== 200) {
                console.log("Something went wrong -> ")
            }

            if (response.status === 200) {
                setMenuOpen(false);
                router.push("/");
            }
        } catch (error) {
            console.log("Failed to perform the logout functionality -> " + error)
        }
    }

    return (
        <section className="relative z-50">
            <nav className='relative z-50 flex justify-between items-center gap-2 p-5 mx-3 my-5 sm:m-10 rounded-full bg-white/10 backdrop-blur-2xl border-white/10 shadow-2xl shadow-black/20'>

                <Link
                    href={cookieStatus?"/dashboard":"/"}
                    className='bg-linear-to-br from-blue-500 flex justify-center items-center gap-1 to-red-900 text-transparent bg-clip-text text-xl font-bold shrink-0'
                    onClick={() => setMenuOpen(false)}
                >
                    <Image src={'/voiceaura-logo.png'} alt='Realtime voice translation and communication' height={60} width={60}/>
                    <h1>VoiceAura</h1>
                </Link>

                <div className='hidden md:flex justify-center items-center list-none gap-4'>
                    {
                        cookieStatus ? <Link href={"/profile"}>Profile</Link> : ""
                    }

                    <Link href={"/about"}>About</Link>
                    <Link href={"/privacy"}>Privacy</Link>
                    <Link href={"/services"}>Services</Link>

                    {
                        cookieStatus
                            ? <button onClick={logoutFunction}>Logout</button>
                            : <Link href={"/auth/login"}>Login</Link>
                    }
                </div>

                <button
                    className="md:hidden flex flex-col justify-center gap-1.5 p-2"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                    aria-expanded={menuOpen}
                >
                    <span className={`w-6 h-0.5 bg-current transition-all duration-200 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />

                    <span className={`w-6 h-0.5 bg-current transition-all duration-200 ${menuOpen ? "opacity-0" : ""}`} />

                    <span className={`w-6 h-0.5 bg-current transition-all duration-200 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
                </button>

                {menuOpen && (
                    <div className="absolute top-full left-0 right-0 mt-3 md:hidden flex flex-col items-start gap-4 p-5 rounded-2xl bg-slate-950/95 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-black/40 z-200">

                        {
                            cookieStatus &&
                            <Link
                                href={"/profile"}
                                onClick={() => setMenuOpen(false)}
                            >
                                Profile
                            </Link>
                        }

                        <Link href={"/about"} className="list-none">About</Link>
                        <Link href={"/privacy"} className="list-none">Privacy</Link>
                        <Link href={"/services"} className="list-none">Services</Link>
                        

                        <div className="w-full h-px bg-white/10" />

                        {
                            cookieStatus
                                ? <button onClick={logoutFunction}>Logout</button>
                                : <Link
                                    href={"/auth/login"}
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Login
                                </Link>
                        }
                    </div>
                )}

            </nav>
        </section>
    )
}

export default Navbar
