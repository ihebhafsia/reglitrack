import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { EquipmentModel } from "@/models/Equipment";
import { ControlHistoryModel } from "@/models/ControlHistory";
import { ActivityLogModel } from "@/models/ActivityLog";
export async function POST(){await connectDb();const[equipment,history]=await Promise.all([EquipmentModel.deleteMany({}),ControlHistoryModel.deleteMany({})]);await ActivityLogModel.create({action:"clear",message:`Suppression des données : ${equipment.deletedCount} équipement(s) et ${history.deletedCount} contrôle(s) retirés.`,details:{equipmentDeleted:equipment.deletedCount,historyDeleted:history.deletedCount}});return NextResponse.json({equipmentDeleted:equipment.deletedCount,historyDeleted:history.deletedCount});}
