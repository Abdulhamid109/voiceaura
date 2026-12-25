import { NextRequest, NextResponse } from "next/server";


export async function proxy(request: NextRequest) {
    try {
        const path = request.nextUrl.pathname;

        const token = request.cookies.get('token')?.value || "";

        const isPublicPath =
            path === "/" ||
            path === "/auth/login" ||
            path === "/auth/signup" ||
            path === "/about" ||
            path === "/services" ||
            path === "/privacy"

        if (isPublicPath && token) {
            return NextResponse.redirect(new URL("/dashboard", request.url));
        }
        if (!isPublicPath && !token) {
            return NextResponse.redirect(new URL("/auth/login", request.nextUrl));
        }

        return NextResponse.next();
    } catch (error) {
        return NextResponse.json(
            { error: "Internal Server error -> " + error },
            { status: 500 }
        )
    }
}

export const config = {
    matcher: [
        "/",
        "/auth/login",
        "/auth/signin",
        "/dashboard",
        "/about",
        "/privacy",
        "/services",
        "/call/:path*",
        "/share/:path*",
        "/videocall/:path*"
    ],
};