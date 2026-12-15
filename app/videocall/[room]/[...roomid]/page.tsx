import VideoCallPage from '@/components/videoCallPage';
import React, { Suspense } from 'react';


type Params = Promise<{ room: string; roomid: string[] }>;
export default function Page ({params}:{params:Params}){
  return (
    <Suspense fallback={<div>Loading...</div>}>
        <VideoPageLoader params={params} />
    </Suspense>
  )
}


async function VideoPageLoader ({params}:{params:Params}){
    const {room,roomid} = await params;
    return <VideoCallPage room={room} roomid={roomid[0]} />
}
