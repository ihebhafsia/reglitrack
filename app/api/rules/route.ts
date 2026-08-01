import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { RegulatoryRuleModel } from "@/models/RegulatoryRule";

const schema=z.object({family:z.string().min(1),controlType:z.string().min(1),periodicityValue:z.number().int().positive().optional(),periodicityUnit:z.enum(["months","years"]).optional(),observations:z.string().optional()});
export async function GET(){await connectDb();return NextResponse.json(await RegulatoryRuleModel.find().sort({family:1,controlType:1}).lean());}
export async function POST(request:Request){const input=schema.safeParse(await request.json());if(!input.success)return NextResponse.json({error:"Règle invalide"},{status:400});await connectDb();try{return NextResponse.json(await RegulatoryRuleModel.findOneAndUpdate({family:input.data.family,controlType:input.data.controlType},input.data,{upsert:true,new:true}),{status:201});}catch{return NextResponse.json({error:"Impossible d’enregistrer la règle"},{status:409});}}
