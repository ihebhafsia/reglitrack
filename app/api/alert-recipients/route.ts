import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { AlertRecipientModel } from "@/models/AlertRecipient";

const schema = z.object({email:z.string().email(),label:z.string().min(2),scope:z.enum(["all","building","equipment"]),building:z.string().optional(),equipmentId:z.string().optional(),active:z.boolean().default(true)}).superRefine((value,context)=>{if(value.scope==="building"&&!value.building)context.addIssue({code:"custom",message:"Sélectionnez un bâtiment."});if(value.scope==="equipment"&&!value.equipmentId)context.addIssue({code:"custom",message:"Sélectionnez un équipement."});});
export async function GET(){try{await connectDb();return NextResponse.json(await AlertRecipientModel.find().sort({active:-1,label:1}).populate("equipmentId","internalId designation").lean());}catch{return NextResponse.json({error:"Connexion MongoDB impossible."},{status:503});}}
export async function POST(request:Request){const input=schema.safeParse(await request.json());if(!input.success)return NextResponse.json({error:input.error.issues[0].message},{status:400});try{await connectDb();const value=input.data;const row=await AlertRecipientModel.create({...value,building:value.scope==="building"?value.building:undefined,equipmentId:value.scope==="equipment"?value.equipmentId:undefined});return NextResponse.json(row,{status:201});}catch{return NextResponse.json({error:"Destinataire déjà enregistré ou invalide."},{status:409});}}
