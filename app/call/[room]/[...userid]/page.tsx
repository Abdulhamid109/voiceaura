import RoomPage from '@/components/RoomPage';
import { Suspense } from 'react';

export default async function Page({ params }: { params: Promise<{ room: string, userid: string[] }> }) {
  const { room, userid } = await params;
  return (
  <Suspense fallback={<div>Loading...</div>}>
    <RoomPage room={room} userid={userid[0]} />
  </Suspense>
  );
}

