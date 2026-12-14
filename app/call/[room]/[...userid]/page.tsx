import { Suspense } from "react";
import RoomPage from "@/components/RoomPage";

type Params = Promise<{ room: string; userid: string[] }>;

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CallLoader params={params} />
    </Suspense>
  );
}

async function CallLoader({ params }: { params: Params }) {
  const { room, userid } = await params;
  return <RoomPage room={room} userid={userid[0]} />;
}