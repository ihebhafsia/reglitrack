import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { EquipmentModel } from "@/models/Equipment";
import { dueStatus } from "@/lib/due-date";
import { AppSettingsModel } from "@/models/AppSettings";

export async function GET() {
  await connectDb();
  const equipment = await EquipmentModel.find().lean();
  const settings=await AppSettingsModel.findOneAndUpdate({key:"default"},{$setOnInsert:{key:"default",greenDays:90,yellowDays:31,orangeDays:1}},{upsert:true,new:true}).lean() as unknown as {greenDays?:number;yellowDays?:number;orangeDays?:number}|null;
  const thresholds={greenDays:settings?.greenDays??90,yellowDays:settings?.yellowDays??31,orangeDays:settings?.orangeDays??1};
  const controls = equipment.flatMap((item) => item.activeControls.map((control) => ({ equipment: item, control })));
  const now = Date.now();
  const inDays = (days: number) => controls.filter(({ control }) => control.nextDueDate && control.nextDueDate.getTime() >= now && control.nextDueDate.getTime() <= now + days * 86400000).length;
  const result = {
    totalEquipment: equipment.length,
    totalControls: controls.length,
    in30Days: inDays(30), in60Days: inDays(60), in90Days: inDays(90),
    overdue: controls.filter(({ control }) => control.nextDueDate && control.nextDueDate.getTime() < now).length,
    conforming: controls.filter(({ control }) => control.lastResult === "conforme").length,
    conformingWithObservation: controls.filter(({ control }) => control.lastResult === "conforme_observation").length,
    nonConforming: controls.filter(({ control }) => control.lastResult === "non_conforme").length,
    outOfService: equipment.filter((item) => item.operationalStatus === "out_of_service").length,
    incomplete: equipment.filter((item) => !item.designation || !item.family || !item.building || item.activeControls.some((c) => !c.periodicityValue || !c.lastControlDate)).length,
    upcoming: controls.filter(({ control }) => control.nextDueDate).sort((a,b) => a.control.nextDueDate!.getTime() - b.control.nextDueDate!.getTime()).slice(0, 10).map(({equipment, control}) => ({
      equipmentId: equipment._id.toString(), internalId: equipment.internalId, designation: equipment.designation, controlType: control.controlType,
      nextDueDate: control.nextDueDate, status: dueStatus(control.nextDueDate ?? null, equipment.operationalStatus, control.applicable,thresholds),
    })),
  };
  return NextResponse.json(result);
}
