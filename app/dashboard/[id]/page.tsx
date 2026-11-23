
"use client"
import Navbar from '@/components/Navbar';
import { Phone, Send, Video } from 'lucide-react';
import { useParams } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react'

const Page = () => {
    const {id} = useParams();


    const [uidCheck,setuidCheck] = useState<boolean>(true);
    const UIDValidation = async()=>{
        try {
            const response = await fetch(`/api/profile?id=${id}`,{
                headers:{"Content-Type":"application/json"},
                method:"GET"
            });

            const resbody = await response.json();
            if(response.status!==200){
                setuidCheck(false);
            }
            if(response.status===200){
                setuidCheck(true);
            }
        } catch (error) {
            console.log("Failed to perfomr the functionality -> "+error);
        }
    }

    useEffect(()=>{
        const uidcheck =()=>{
            UIDValidation();
        }
        uidcheck();
    },[])
  return (
    uidCheck?(
        <Suspense>
            <div>
        <Navbar/>
        <section className='flex justify-center items-center max-w-full gap-8 mt-15 flex-wrap'>
            <div className='hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-gray-500 to-gray-800 flex flex-col justify-center items-center gap-4 p-10 rounded-xl backdrop-blur-2xl shadow-2xl shadow-black/15'>
                <Phone/>
                <h5 className='font-semibold'>Initiate voice Call</h5>
            </div>
            <div className='hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-gray-500 to-gray-800 flex flex-col justify-center items-center gap-4 p-10 rounded-xl backdrop-blur-2xl shadow-2xl shadow-black/15'>
                <Video/>
                <h5 className='font-semibold'>Initiate voice Call</h5>
            </div>
             <div className='hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-gray-500 to-gray-800 flex flex-col justify-center items-center gap-4 p-10 rounded-xl backdrop-blur-2xl shadow-2xl shadow-black/15'>
                <Send/>
                <h5 className='font-semibold'>Initiate File sharing <span className='font-thin text-[13px] text-red-800'>(beta)</span></h5>
            </div>
        </section>
        <div className='flex justify-center items-center mt-15'>
            or
        </div>
        <section className='max-w-full flex justify-center items-center mt-10'>
            <input type="url" placeholder='Paste Your meeting Link' className='p-4 min-w-[40ch] rounded-2xl focus:outline mt-2 focus:border focus:border-blue-900 tracking-wider  bg-zinc-900'/>
        </section>
        <section className='max-w-full flex justify-center items-center mt-10'>
            <button className='rounded-full p-2 hover:bg-linear-to-t hover:from-blue-700 hover:to-blue-900 hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-blue-900 to-blue-500'>Start new communication</button>
                
        </section>
    </div>
        </Suspense>
    ):(
        <div className='flex justify-center items-center max-w-full relative top-[10vh] text-xl text-center font-bold'>No Data found with this associated id - {id}</div>
    )
  )
}

export default Page