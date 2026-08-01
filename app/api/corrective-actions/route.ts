import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { CorrectiveActionModel } from "@/models/CorrectiveAction";
import { audit } from "@/lib/audit";

const schema = z.object({
  equipmentId: z.string().min(1), controlHistoryId: z.string().optional(), title: z.string().min(3),
  description: z.string().optional(), owner: z.string().min(2), dueDate: z.coerce.date().optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  status: z.enum(["open", "in_progress", "closed"]).default("open"), closureEvidenceUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  try {
    await connectDb();
    return NextResponse.json(await CorrectiveActionModel.find().sort({status:1, dueDate:1, createdAt:-1}).populate("equipmentId", "internalId designation").populate("controlHistoryId", "controlType controlDate result").lean());
  } catch { return NextResponse.json({error:"Connexion MongoDB impossible."}, {status:503}); }
}

export async function POST(request: Request) {
  const input = schema.safeParse(await request.json());
  if (!input.success) return NextResponse.json({error:input.error.issues[0].message}, {status:400});
  try {
    await connectDb();
    const data = input.data;
    const row = await CorrectiveActionModel.create({...data, closureEvidenceUrl:data.closureEvidenceUrl || undefined, closedAt:data.status === "closed" ? new Date() : undefined});
    await audit("Action corrective créée",`Action corrective créée : ${row.title}`,{entity:"corrective_action",entityId:String(row._id),details:{equipmentId:data.equipmentId,owner:data.owner,priority:data.priority}});
    return NextResponse.json(row, {status:201});
  } catch { return NextResponse.json({error:"Impossible de créer l’action corrective."}, {status:500}); }
}
