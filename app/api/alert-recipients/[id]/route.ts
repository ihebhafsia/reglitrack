import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { AlertRecipientModel } from "@/models/AlertRecipient";
export async function PATCH(_:Request,{params}:{params:Promise<{id:string}>}){try{await connectDb();const{id}=await params;const row=await AlertRecipientModel.findById(id);if(!row)return NextResponse.json({error:"Destinataire introuvable."},{status:404});row.active=!row.active;await row.save();return NextResponse.json(row);}catch{return NextResponse.json({error:"Modification impossible."},{status:500});}}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){try{await connectDb();const{id}=await params;const row=await AlertRecipientModel.findByIdAndDelete(id);return row?NextResponse.json({deleted:true}):NextResponse.json({error:"Destinataire introuvable."},{status:404});}catch{return NextResponse.json({error:"Suppression impossible."},{status:500});}}
