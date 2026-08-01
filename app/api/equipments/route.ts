import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { EquipmentModel } from "@/models/Equipment";
import { audit } from "@/lib/audit";

const schema = z.object({ internalId: z.string().min(1), designation: z.string().min(1), family: z.string().min(1), building: z.string().min(1), brand: z.string().optional(), model: z.string().optional(), serialNumber: z.string().optional(), internalManager: z.string().optional(), inspectionOrganizationId: z.string().optional(), inspectionOrganizationName: z.string().optional() });

export async function GET() { await connectDb(); return NextResponse.json(await EquipmentModel.find().sort({ internalId: 1 }).lean()); }
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Données équipement invalides" }, { status: 400 });
  await connectDb();
  try { const equipment=await EquipmentModel.create(parsed.data);await audit("Création","Équipement créé : "+equipment.internalId,{entity:"equipment",entityId:String(equipment._id),details:parsed.data});return NextResponse.json(equipment, { status: 201 }); }
  catch { return NextResponse.json({ error: "Identifiant interne déjà utilisé" }, { status: 409 }); }
}
