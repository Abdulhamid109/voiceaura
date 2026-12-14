// lib/getTokenData.ts
import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

interface TokenPayload {
  uid: string;
  email: string;
}

export function GETTOKENDATA(request: NextRequest): string | null {
  const token = request.cookies.get("token")?.value;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.SECRET_KEY!) as TokenPayload;
    return payload.uid;
  } catch {
    return null; // expired, tampered or invalid token
  }
}