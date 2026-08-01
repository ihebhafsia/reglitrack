import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { ActivityLogModel } from "@/models/ActivityLog";
export async function GET(){await connectDb();return NextResponse.json(await ActivityLogModel.find().sort({createdAt:-1}).limit(50).lean());}
