import SharePage from "@/components/SharePage";


export default async function Page({params}:{params:Promise<{room:string,roomid:string[]}>}){
    const {room,roomid} = await params;
    return <SharePage room={room} roomid={roomid[0]} />
}