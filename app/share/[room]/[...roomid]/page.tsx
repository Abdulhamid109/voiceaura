import SharePage from "@/components/SharePage";
import { Suspense } from "react";

type Params = Promise<{ room: string; roomid: string[] }>;

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ShareLoader params={params} />
    </Suspense>
  );
}

async function ShareLoader({ params }: { params: Params }) {
  const { room, roomid } = await params;
  return <SharePage room={room} roomid={roomid[0]} />;
}