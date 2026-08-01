import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { createToken, SESSION_COOKIE } from "@/lib/auth";
import { UserModel } from "@/models/User";
const schema=z.object({email:z.string().email(),password:z.string().min(1)});
export async function POST(request:Request){const input=schema.safeParse(await request.json());if(!input.success)return NextResponse.json({error:"Identifiants invalides."},{status:400});if(!process.env.AUTH_SECRET)return NextResponse.json({error:"AUTH_SECRET doit être configuré dans .env."},{status:500});try{await connectDb();const user=await UserModel.findOne({email:input.data.email.toLowerCase(),active:true});if(!user||!await bcrypt.compare(input.data.password,user.passwordHash))return NextResponse.json({error:"E-mail ou mot de passe incorrect."},{status:401});const token=await createToken({userId:String(user._id),name:user.name,email:user.email,role:user.role});const response=NextResponse.json({name:user.name,role:user.role});response.cookies.set(SESSION_COOKIE,token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",maxAge:60*60*12,path:"/"});return response;}catch{return NextResponse.json({error:"Connexion impossible."},{status:500});}}
