import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { ControlHistoryModel } from "@/models/ControlHistory";

export async function GET(request:Request) {
  await connectDb();
  const {searchParams}=new URL(request.url);const page=Math.max(1,Number(searchParams.get("page")||1));const limit=Math.min(100,Math.max(5,Number(searchParams.get("limit")||20)));const total=await ControlHistoryModel.countDocuments();
  const entries = await ControlHistoryModel.find().sort({ controlDate: -1 }).skip((page-1)*limit).limit(limit).populate("equipmentId", "internalId designation").lean();
  return NextResponse.json({page,limit,total,totalPages:Math.max(1,Math.ceil(total/limit)),entries:entries.map((entry) => ({
    ...entry,
    _id: entry._id.toString(),
    equipment: entry.equipmentId && typeof entry.equipmentId === "object" ? { internalId: (entry.equipmentId as unknown as { internalId: string }).internalId, designation: (entry.equipmentId as unknown as { designation: string }).designation } : null,
  }))});
}
