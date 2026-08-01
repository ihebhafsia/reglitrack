import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { UserModel } from "@/models/User";
import { audit } from "@/lib/audit";
const schema=z.object({name:z.string().min(2),email:z.string().email(),password:z.string().min(8),role:z.enum(["admin","manager","operator","viewer"])});
export async function GET(){try{await requireRole(["admin"]);await connectDb();return NextResponse.json(await UserModel.find().select("name email role active createdAt").sort({name:1}).lean());}catch{return NextResponse.json({error:"Accès administrateur requis."},{status:403});}}
export async function POST(request:Request){const input=schema.safeParse(await request.json());if(!input.success)return NextResponse.json({error:"Nom, e-mail, mot de passe (8 caractères) et rôle sont requis."},{status:400});try{const actor=await requireRole(["admin"]);await connectDb();const user=await UserModel.create({...input.data,email:input.data.email.toLowerCase(),passwordHash:await bcrypt.hash(input.data.password,12)});await audit("Utilisateur créé",`Compte créé : ${user.email}`,{entity:"user",entityId:String(user._id),actor:actor.email,details:{role:user.role}});return NextResponse.json(user,{status:201});}catch{return NextResponse.json({error:"Création impossible : e-mail déjà utilisé ou accès refusé."},{status:409});}}
