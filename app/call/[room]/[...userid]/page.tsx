import RoomPage from '@/components/RoomPage';

export default async  function Page ({params}:{params:Promise<{room:string,userid:string[]}>}){
  const {room, userid} = await params;
  return <RoomPage room={room} userid={userid[0]} id= {userid[1]}/>
}

