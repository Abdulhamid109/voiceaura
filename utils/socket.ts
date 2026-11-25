import {io} from "socket.io-client";

export function createSocket(){
    
    return io(
        process.env.NEXT_PUBLIC_SIGNALLING_SERVER_URL!,
        {
            autoConnect:false
        }
    )
}