import SharePage from "@/components/SharePage";
import { Suspense } from "react";


export default async function Page({params}:{params:Promise<{room:string,roomid:string[]}>}){
    const {room,roomid} = await params;
    return (
    <Suspense fallback={<div>Loading...</div>}>
        <SharePage room={room} roomid={roomid[0]} />
    </Suspense>
    );
}