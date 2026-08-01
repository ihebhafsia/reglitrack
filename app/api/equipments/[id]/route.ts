import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { EquipmentModel } from "@/models/Equipment";
import { ControlHistoryModel } from "@/models/ControlHistory";

const schema=z.object({internalId:z.string().min(1),designation:z.string().min(1),family:z.string().min(1),building:z.string().min(1),brand:z.string().optional(),model:z.string().optional(),serialNumber:z.string().optional(),internalManager:z.string().optional(),inspectionOrganizationName:z.string().optional(),operationalStatus:z.enum(["active","out_of_service"]).optional()});
export async function PUT(request:Request,{params}:{params:Promise<{id:string}>}){const input=schema.safeParse(await request.json());if(!input.success)return NextResponse.json({error:"Données invalides"},{status:400});await connectDb();const{id}=await params;const row=await EquipmentModel.findByIdAndUpdate(id,input.data,{new:true,runValidators:true});return row?NextResponse.json(row):NextResponse.json({error:"Équipement introuvable"},{status:404});}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){await connectDb();const{id}=await params;const row=await EquipmentModel.findByIdAndDelete(id);if(!row)return NextResponse.json({error:"Équipement introuvable"},{status:404});await ControlHistoryModel.deleteMany({equipmentId:id});return NextResponse.json({deleted:true});}
