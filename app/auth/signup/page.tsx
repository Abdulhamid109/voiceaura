"use client"
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/toast';
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'


interface Data{
    fName:string;
    email:string;
    password:string;
}
const Page = () => {
    const [data,setData] = useState<Data>({
        fName:"",
        email:"",
        password:""
    });

    const [loader,setLoader] = useState<boolean>(false);

    const [error,setError] = useState<string>("");
    const [bottonStatus,setbottonStatus] = useState<boolean>(false);
    const router = useRouter();

    const onSignupSubmit = async(e:React.SubmitEvent<HTMLFormElement>) =>{
        e.preventDefault();
        setLoader(true);
        try {
            const response = await fetch(
                 "/api/auth/pre-signup",
                 {
                    method:"POST",
                    body:JSON.stringify({
                        "name":data.fName,
                        "email":data.email.toLowerCase().trim(),
                        "password":data.password
                    })
                 }
            );

            if(response.status!=200){
                const resbody = await response.json()
                setError(resbody.error || "Failed to signup try again later");
                return ;
            }
            if(response.status===200){
                const localEmailStorage = localStorage.setItem('email',data.email.trim().toLowerCase());
                setData({
                    email:"",
                    password:"",
                    fName:""
                })
                router.push("/auth/confirmEmail");
            }
        } catch (error) {
            console.log("Error -> "+error);
            toast.add({
                title:"Something went wrong",
                timeout:5000
            })
        } finally{
            setLoader(false);
        }
    }
    return (
    <div className='flex flex-col justify-center items-center max-w-full m-15 md:p-10'>
        <section className='max-w-full flex flex-col justify-center items-center gap-3'>
            <h1 className='text-5xl w-full text-center font-bold p-2 bg-linear-to-br from-blue-500 to-red-900 text-transparent bg-clip-text'>VoiceAura</h1>
            <h3 className='text-xl'>Create your new Account</h3>
        </section>
        <form onSubmit={onSignupSubmit} className='max-w-full flex flex-col min-w-[40ch] field-sizing-content justify-center items-center gap-1 mt-15'>
            <input 
            type="text" 
            onChange={(e)=>setData({...data,fName:e.target.value})}
            required
            className='p-4 w-full rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900' placeholder='Enter Your Name'/>
            <input 
            type="text" 
            onChange={(e)=>setData({...data,email:e.target.value})}
            required
            className='p-4 w-full rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900' placeholder='Enter Your email'/>
            <input 
            type="text" 
            onChange={(e)=>setData({...data,password:e.target.value})}
            required
            className='p-4 w-full rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900' placeholder='Enter Your Password'/>
            <input 
            type="text" 
            required
            onChange={(e)=>{
                console.log("data -> "+e.target.value)
                if(data.password != e.target.value){
                    setError("Password does not match");
                    setbottonStatus(false)
                }else{
                    setError("");
                    setbottonStatus(true);
                }
            }}
            className='p-4 w-full rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900' placeholder='Re-enter Your Password'/>
            <label className='text-red-500'>{error}</label>
            {/* <Link className='text-end w-full text-[14px] mt-1 text-red-600' href={"#"}>forget Password</Link> */}
            {
                loader?
                <button disabled aria-disabled title='disable'  className='w-full mt-1 rounded-full p-2 hover:bg-linear-to-t hover:from-blue-700 hover:to-blue-900 hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-blue-900 to-blue-500 flex justify-center items-center'>{<Spinner/>}</button>
                :
                <button type='submit' className='w-full  rounded-full p-2 hover:bg-linear-to-t hover:from-gray-700 hover:to-gray-900 hover:transition hover:duration-500 bg-linear-to-t from-blue-900 to-blue-500'>Signup</button>
            
            }
            <div className='m-3'>
                or
            </div>
            <p>Already have an account? <Link className='text-blue-600' href={"/auth/login"}>Login</Link></p>
        </form>
    </div>
  )
}

export default Page;