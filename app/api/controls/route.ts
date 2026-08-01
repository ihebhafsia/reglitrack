import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { nextDueDate } from "@/lib/due-date";
import { EquipmentModel } from "@/models/Equipment";
import { ControlHistoryModel } from "@/models/ControlHistory";
import { RegulatoryRuleModel } from "@/models/RegulatoryRule";
import { audit } from "@/lib/audit";

const schema = z.object({ equipmentId: z.string(), controlType: z.string().min(1), controlDate: z.coerce.date(), result: z.enum(["conforme", "conforme_observation", "non_conforme"]), reportNumber: z.string().optional(), reportUrl: z.string().url().optional().or(z.literal("")), observations: z.string().optional() });

export async function GET() {
  await connectDb();
  const rows = await EquipmentModel.find({ "activeControls.0": { $exists: true } }).lean();
  return NextResponse.json(rows.flatMap((e) => e.activeControls.map((c) => ({ equipmentId:e._id.toString(), internalId:e.internalId, designation:e.designation, family:e.family, operationalStatus:e.operationalStatus, controlType:c.controlType, lastControlDate:c.lastControlDate, nextDueDate:c.nextDueDate, lastResult:c.lastResult }))));
}

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Données de contrôle invalides" }, { status: 400 });
  await connectDb();
  const body = parsed.data;
  const equipment = await EquipmentModel.findById(body.equipmentId);
  if (!equipment) return NextResponse.json({ error: "Équipement introuvable" }, { status: 404 });
  const rule = await RegulatoryRuleModel.findOne({ family: equipment.family, controlType: body.controlType, active: true });
  const periodicityValue = rule?.periodicityValue ?? undefined;
  const periodicityUnit = (rule?.periodicityUnit ?? undefined) as "months" | "years" | undefined;
  const nextDate = nextDueDate(body.controlDate, periodicityValue, periodicityUnit);
  const history = await ControlHistoryModel.create({ ...body, reportUrl: body.reportUrl || undefined });
  const current = equipment.activeControls.find((control) => control.controlType === body.controlType);
  const update = { lastControlDate: body.controlDate, lastResult: body.result, lastReportNumber: body.reportNumber, lastReportUrl: body.reportUrl || undefined, nextDueDate: nextDate, periodicityValue, periodicityUnit, applicable: true };
  if (current) Object.assign(current, update); else equipment.activeControls.push({ controlType: body.controlType, ...update });
  await equipment.save();
  await audit("Contrôle enregistré",`Contrôle ${body.controlType} enregistré pour ${equipment.internalId}`,{entity:"control",entityId:String(history._id),details:{equipmentId:String(equipment._id),result:body.result,nextDueDate:nextDate}});
  return NextResponse.json({ nextDueDate: nextDate });
}
