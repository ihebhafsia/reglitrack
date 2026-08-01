import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { EquipmentModel } from "@/models/Equipment";
import { AppSettingsModel } from "@/models/AppSettings";
import { dueStatus } from "@/lib/due-date";

export async function GET() {
  try {
    await connectDb();
    const [equipment, settings] = await Promise.all([
      EquipmentModel.find().sort({internalId:1}).lean(),
      AppSettingsModel.findOne({key:"default"}).lean(),
    ]);
    const configured = settings as {greenDays?:number;yellowDays?:number;orangeDays?:number} | null;
    const thresholds = {greenDays:configured?.greenDays ?? 90, yellowDays:configured?.yellowDays ?? 31, orangeDays:configured?.orangeDays ?? 1};
    const items = equipment.flatMap(item => item.activeControls.map(control => ({
      id:`${item._id}-${control._id}`, equipmentId:String(item._id), internalId:item.internalId, designation:item.designation,
      family:item.family, building:item.building, controlType:control.controlType, nextDueDate:control.nextDueDate,
      status:dueStatus(control.nextDueDate ?? null, item.operationalStatus, control.applicable, thresholds),
    }))).filter(item => item.nextDueDate);
    return NextResponse.json(items);
  } catch { return NextResponse.json({error:"Connexion MongoDB impossible."}, {status:503}); }
}
