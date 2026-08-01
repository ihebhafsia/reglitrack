import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { ActivityLogModel } from "@/models/ActivityLog";
export async function GET(){try{await connectDb();return NextResponse.json(await ActivityLogModel.find().sort({createdAt:-1}).limit(200).lean());}catch{return NextResponse.json({error:"Connexion MongoDB impossible."},{status:503});}}
