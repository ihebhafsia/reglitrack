import { NextResponse } from "next/server";
import { Resend } from "resend";
import { connectDb } from "@/lib/db";
import { EquipmentModel } from "@/models/Equipment";
import { AlertLogModel } from "@/models/AlertLog";
import { MonthlyReportLog } from "@/models/MonthlyReportLog";
import { AlertRecipientModel } from "@/models/AlertRecipient";

export const runtime = "nodejs";

const dayDifference = (date: Date) => Math.ceil((date.getTime() - Date.now()) / 86_400_000);

export async function POST(request: Request) {
  try {
    const secret = request.headers.get("x-alert-secret");
    const mode = new URL(request.url).searchParams.get("mode") || "daily";
    if (process.env.ALERT_CRON_SECRET && process.env.ALERT_CRON_SECRET !== "remplacez-par-un-secret-de-planification" && secret !== process.env.ALERT_CRON_SECRET) return NextResponse.json({error:"Non autorisé"}, {status:401});

    const key = process.env.RESEND_API_KEY;
    const recipient = process.env.ALERT_TEST_RECIPIENT;
    const from = process.env.EMAIL_FROM;
    if (!key || key === "re_xxxxxxxxx" || !recipient || !from) return NextResponse.json({error:"Configuration Resend incomplète."}, {status:500});

    await connectDb();
    const resend = new Resend(key);
    const equipment = await EquipmentModel.find({operationalStatus:"active", "activeControls.nextDueDate":{$ne:null}});
    const configuredRecipients = await AlertRecipientModel.find({active:true}).lean();
    const allRecipients = [...new Set(configuredRecipients.map(item => item.email).filter(Boolean))];
    const recipientsFor = (item: typeof equipment[number]) => {
      const matching = configuredRecipients.filter(entry => entry.scope === "all" || (entry.scope === "building" && entry.building === item.building) || (entry.scope === "equipment" && String(entry.equipmentId) === String(item._id))).map(entry => entry.email);
      return [...new Set(matching.length ? matching : [recipient])];
    };

    if (mode === "monthly") {
      const period = new Date().toISOString().slice(0, 7);
      if (await MonthlyReportLog.exists({period})) return NextResponse.json({sent:0, skipped:1, failed:0});
      const rows = equipment.flatMap(item => item.activeControls.filter(control => control.nextDueDate && control.applicable).map(control => `<tr><td>${item.internalId}</td><td>${item.designation}</td><td>${control.controlType}</td><td>${control.nextDueDate!.toLocaleDateString("fr-FR")}</td></tr>`)).sort().slice(0,100).join("");
      try {
        const monthlyRecipients = allRecipients.length ? allRecipients : [recipient];
        const result = await resend.emails.send({from, to:monthlyRecipients, replyTo:process.env.EMAIL_REPLY_TO, subject:`[RegliTrack] Rapport mensuel — ${period}`, html:`<h2>Rapport mensuel des contrôles</h2><p>${equipment.length} équipement(s) suivis.</p><table border="1" cellpadding="6"><tr><th>ID</th><th>Équipement</th><th>Contrôle</th><th>Échéance</th></tr>${rows}</table>`});
        await MonthlyReportLog.create({period, recipient:monthlyRecipients.join(", "), status:"sent", emailId:result.data?.id});
        return NextResponse.json({sent:1, skipped:0, failed:0});
      } catch (error) {
        await MonthlyReportLog.create({period, recipient:(allRecipients.length ? allRecipients : [recipient]).join(", "), status:"failed", error:error instanceof Error ? error.message : "Erreur Resend"});
        return NextResponse.json({sent:0, skipped:0, failed:1});
      }
    }

    let sent = 0, skipped = 0, failed = 0;
    for (const item of equipment) for (const control of item.activeControls) {
      if (!control.nextDueDate || !control.applicable || dayDifference(control.nextDueDate) !== 7) continue;
      const alertType = "J-7";
      if (await AlertLogModel.exists({equipmentId:item._id, controlId:control._id, alertType, dueDate:control.nextDueDate})) { skipped++; continue; }
      try {
        const recipients = recipientsFor(item);
        const result = await resend.emails.send({from, to:recipients, replyTo:process.env.EMAIL_REPLY_TO, subject:`[RegliTrack] J-7 — ${item.internalId} : ${item.designation}`, html:`<h2>Contrôle à réaliser dans 7 jours</h2><p><strong>Équipement :</strong> ${item.internalId} — ${item.designation}</p><p><strong>Type :</strong> ${control.controlType}</p><p><strong>Échéance :</strong> ${control.nextDueDate.toLocaleDateString("fr-FR")}</p>`});
        await AlertLogModel.create({equipmentId:item._id, controlId:control._id, alertType, dueDate:control.nextDueDate, recipient:recipients.join(", "), status:"sent", emailId:result.data?.id}); sent++;
      } catch (error) {
        await AlertLogModel.create({equipmentId:item._id, controlId:control._id, alertType, dueDate:control.nextDueDate, recipient:recipientsFor(item).join(", "), status:"failed", error:error instanceof Error ? error.message : "Erreur Resend"}); failed++;
      }
    }
    return NextResponse.json({sent, skipped, failed});
  } catch (error) {
    console.error("POST /api/alerts/run", error);
    return NextResponse.json({error:"Connexion MongoDB impossible. Vérifiez l’accès réseau MongoDB Atlas."}, {status:503});
  }
}
