import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { AlertLogModel } from "@/models/AlertLog";
import { MonthlyReportLog } from "@/models/MonthlyReportLog";

export async function GET() {
  try {
    await connectDb();
    const [alerts, reports] = await Promise.all([
      AlertLogModel.find().sort({createdAt:-1}).limit(100).populate("equipmentId", "internalId designation").lean(),
      MonthlyReportLog.find().sort({createdAt:-1}).limit(24).lean(),
    ]);
    const items = [...alerts, ...reports.map(report => ({
      _id:report._id, alertType:"RAPPORT_MENSUEL", recipient:report.recipient,
      status:report.status, createdAt:report.createdAt, equipmentId:null,
    }))].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0,100);
    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/alerts", error);
    return NextResponse.json({error:"Connexion MongoDB impossible. Vérifiez l’accès réseau MongoDB Atlas."}, {status:503});
  }
}
