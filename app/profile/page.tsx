"use client"
import Navbar from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { PersonStanding } from 'lucide-react'
import { useEffect, useState } from 'react'



const Page = () => {
    const [FullName,setFullName] = useState<string>('');
    const [email,setEmail] = useState<string>('');
    const [error,setError] = useState<string>('');
    const [loading,setLoading] = useState<boolean>(false);
    

    useEffect(()=>{
        const getProfileData = async() =>{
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
            console.log("Something went wrong -> "+error);
            setError("Something went wrong -> "+error);
        } finally{
            setLoading(false);
        }
    }

    getProfileData();
    },[])
    return (
        <div className='min-h-screen max-w-full'>
            <Navbar />
            {
                loading?
                <div className='flex justify-center items-center animate-pulse'>Fetching the profile details</div>
                :<section className='flex items-center gap-1 flex-col '>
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

                    <section className="mt-2 flex w-full gap-2 justify-around items-center">
                        <Button className="flex-1">Edit</Button>
                        <Button className="flex-1">Change Password</Button>
                    </section>
                </section>
            </section>
            }
        </div>
    )
}

export default Page