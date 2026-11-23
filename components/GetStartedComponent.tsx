import React from 'react'
import Navbar from './Navbar'
import Link from 'next/link'

const GetStartedComponent = () => {
  return (
    <div className='flex flex-col'>
        <Navbar/>
        <main className='max-w-full flex flex-col justify-center items-center gap-6'>
            <section className='w-full flex justify-center items-center'>
            <div className='flex tracking-wide m-1 bg-linear-to-l from-blue-500 to-red-900 text-white text-[15px]  justify-center items-center p-1 rounded-full backdrop-blur-xl shadow-2xl shadow-cyan-500 w-fit'>Intellegent Communication Platform</div>
        </section>
        <section className='max-w-full flex flex-col gap-6 justify-center items-center mt-10'>
            <h1 className='text-6xl w-full text-center font-bold p-2 animate-pulse bg-linear-to-br from-blue-500 to-red-900 text-transparent bg-clip-text'>VoiceAura</h1>
            <h2 className='text-3xl w-full text-center'>One World. One Conversation</h2>
            <h2 className='w-full text-center'>An Intellgent Communication platform everyone</h2>
        </section>
        <section className='max-w-full flex justify-center items-center mt-10'>
            <Link href={"/auth/login"} className='rounded-full p-2 hover:bg-linear-to-t hover:from-blue-700 hover:to-blue-900 hover:transition hover:duration-500 hover:scale-105 bg-linear-to-t from-blue-900 to-blue-500'>Get started with VoiceAura</Link>
        </section>
        </main>
    </div>
  )
}

export default GetStartedComponent