import { NextRequest, NextResponse } from "next/server";
export function middleware(request:NextRequest){if(!process.env.AUTH_SECRET)return NextResponse.next();const {pathname}=request.nextUrl;if(pathname.startsWith("/login")||pathname.startsWith("/api/auth")||pathname.startsWith("/_next")||pathname.includes("."))return NextResponse.next();if(!request.cookies.get("reglitrack_session")){const url=request.nextUrl.clone();url.pathname="/login";return NextResponse.redirect(url);}return NextResponse.next();}
export const config={matcher:["/:path*"]};
