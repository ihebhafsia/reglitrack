import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

const publicPath=(pathname:string)=>pathname.startsWith("/login")||pathname.startsWith("/api/auth")||pathname.startsWith("/_next")||pathname.includes(".");

export async function middleware(request:NextRequest){
  const secret=process.env.AUTH_SECRET;
  if(!secret||publicPath(request.nextUrl.pathname))return NextResponse.next();
  const token=request.cookies.get("reglitrack_session")?.value;
  try{
    if(!token)throw new Error("SESSION_MISSING");
    await jwtVerify(token,new TextEncoder().encode(secret));
    return NextResponse.next();
  }catch{
    if(request.nextUrl.pathname.startsWith("/api/"))return NextResponse.json({error:"Authentification requise."},{status:401});
    const url=request.nextUrl.clone();url.pathname="/login";url.search="";const response=NextResponse.redirect(url);response.cookies.delete("reglitrack_session");return response;
  }
}
export const config={matcher:["/:path*"]};
