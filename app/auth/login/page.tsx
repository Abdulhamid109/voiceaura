"use client"
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useRouter } from 'next/navigation';
import { toast } from '@/components/ui/toast';
import { Spinner } from '@/components/ui/spinner';

interface Data{
    email:string;
    password:string;
}

const Page = () => {
    const [data,setData] = useState<Data>({
        email:"",
        password:""
    });


    const [error,setError] = useState<string>("");
    const [button,setbuttonStatus] = useState<boolean>(false);
    const [loader,setLoader] = useState<boolean>(false);
    const router = useRouter();
    const onLogin = async(e:React.SubmitEvent)=>{
        e.preventDefault();
        setLoader(true);
        try {
            if(!data.email || !data.password){
                setError("Kindly enter the full data");
                // setbuttonStatus(false);
                return;
            }
            const response = await fetch("/api/auth/login",{
                headers:{
                    'Content-Type':'application/json'
                },
                body:JSON.stringify({
                    "email":data.email.toLowerCase(),
                    "password":data.password
                }),
                method:"POST"
            });

            const resbody = await response.json();
            if(response.status!==200){
                setError(resbody.error || "Something went wrong.. try again later")
                return;
            }

            if(response.status==200){
                setData({
                    email:"",
                    password:""
                })
                router.push(`/dashboard`);
            }
        } catch (error) {
            console.log("failed to perform the login functionality -> "+error);
            toast.add({
                title:"Something went wrong! try again later",
                timeout:5000
            })
        } finally{
            setLoader(false);
        }
    }
    const [passwordVisibilyt, setpasswordVisibilyt] = useState<boolean>(false);
    return (
        <div className='flex flex-col justify-center items-center max-w-full mt-20 md:p-10'>
            <section className='max-w-full flex flex-col justify-center items-center gap-3'>
                <h1 className='text-5xl w-full text-center font-bold p-2 bg-linear-to-br from-blue-500 to-red-900 text-transparent bg-clip-text'>VoiceAura</h1>
                <h3 className='text-xl'>Login with your Account</h3>
            </section>

            <form onSubmit={onLogin} className='max-w-full flex flex-col min-w-[40ch] field-sizing-content justify-center items-center mt-15'>
                <input 
                type="text" 
                required
                title='Enter Your Registered email'
                onChange={(e)=>{
                    setData({...data,email:e.target.value})
                    if(data.password && e.target.value){
                            setbuttonStatus(true);
                        }else{
                            setbuttonStatus(false);
                        }
                }}
                className='p-4 w-full rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900' placeholder='Enter Your email' />
                <div className='relative w-full'>
                    <input
                    required
                    title='Enter Your Password'
                    onChange={(e)=>{
                        setData({...data,password:e.target.value})
                        if(data.email && e.target.value){
                            setbuttonStatus(true);
                        }else{
                            setbuttonStatus(false);
                        }
                }}
                    type={passwordVisibilyt ? 'text' : 'password'} className='p-4 w-full rounded-2xl focus:outline mt-4 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900' placeholder='Enter Your Password' />
                    <button type='button' onClick={() => setpasswordVisibilyt((s) => !s)} className="absolute right-3 top-11.25 -translate-y-1/2 text-zinc-400 hover:text-white"
                        aria-label={passwordVisibilyt ? "hide password" : "Show password"}>{passwordVisibilyt ? <Eye /> : <EyeOff />}</button>

                </div>
                <Link className='text-end w-full text-[14px] mt-1 text-red-600' onClick={()=>{setData({email:"",password:""})}} href={"/auth/forget-password"}>forget Password?</Link>
                <label>{error}</label>
                {
                    loader ?
                <button disabled aria-disabled title='disabled'  className='w-full flex justify-center items-center rounded-full p-2 hover:bg-linear-to-t hover:from-blue-700 hover:to-blue-900 hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-blue-900 to-blue-500'>{<Spinner/>}</button>
                    :
                <button type='submit' className='w-full flex justify-center items-center rounded-full p-2 hover:bg-linear-to-t hover:from-gray-700 hover:to-gray-900 hover:transition hover:duration-500 bg-linear-to-t from-blue-900 to-blue-500'>Login</button>

                }
                <div className='m-3'>
                    or
                </div>
                <p>Don&apos;t have an account? <Link className='text-blue-600' href={"/auth/signup"}>SignUp</Link></p>
            </form>
        </div>
    )
}

export default Page;