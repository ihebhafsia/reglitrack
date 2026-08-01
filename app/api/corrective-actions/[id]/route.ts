import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { CorrectiveActionModel } from "@/models/CorrectiveAction";
import { audit } from "@/lib/audit";

const schema = z.object({ status:z.enum(["open", "in_progress", "closed"]), closureEvidenceUrl:z.string().url().optional().or(z.literal("")) });

export async function PATCH(request:Request, {params}:{params:Promise<{id:string}>}) {
  const input = schema.safeParse(await request.json());
  if (!input.success) return NextResponse.json({error:"Données invalides."}, {status:400});
  try {
    await connectDb(); const {id} = await params; const data = input.data;
    const row = await CorrectiveActionModel.findByIdAndUpdate(id, {$set:{...data, closureEvidenceUrl:data.closureEvidenceUrl || undefined, closedAt:data.status === "closed" ? new Date() : undefined}}, {new:true});
    if(!row)return NextResponse.json({error:"Action introuvable."}, {status:404});
    await audit(data.status==="closed"?"Action corrective clôturée":"Action corrective modifiée",`Action corrective mise à jour : ${row.title}`,{entity:"corrective_action",entityId:String(row._id),details:{status:data.status}});
    return NextResponse.json(row);
  } catch { return NextResponse.json({error:"Impossible de modifier l’action."}, {status:500}); }
}

export async function DELETE(_:Request, {params}:{params:Promise<{id:string}>}) {
  try { await connectDb(); const {id} = await params; const row = await CorrectiveActionModel.findByIdAndDelete(id); if(!row)return NextResponse.json({error:"Action introuvable."}, {status:404});await audit("Action corrective supprimée",`Action corrective supprimée : ${row.title}`,{entity:"corrective_action",entityId:id});return NextResponse.json({deleted:true}); }
  catch { return NextResponse.json({error:"Impossible de supprimer l’action."}, {status:500}); }
}
