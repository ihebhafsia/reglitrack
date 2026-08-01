import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { AppSettingsModel } from "@/models/AppSettings";
const schema=z.object({greenDays:z.number().int().positive(),yellowDays:z.number().int().positive(),orangeDays:z.number().int().min(0)}).refine(x=>x.greenDays>x.yellowDays&&x.yellowDays>x.orangeDays,{message:"Les seuils doivent être décroissants."});
export async function GET(){await connectDb();const s=await AppSettingsModel.findOneAndUpdate({key:"default"},{$setOnInsert:{key:"default",greenDays:90,yellowDays:31,orangeDays:1}},{upsert:true,new:true});return NextResponse.json(s);}
export async function PUT(request:Request){const value=schema.safeParse(await request.json());if(!value.success)return NextResponse.json({error:value.error.issues[0].message},{status:400});await connectDb();return NextResponse.json(await AppSettingsModel.findOneAndUpdate({key:"default"},value.data,{upsert:true,new:true}));}
