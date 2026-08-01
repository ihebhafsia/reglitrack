import { ActivityLogModel } from "@/models/ActivityLog";

export async function audit(action:string, message:string, options:{entity?:string;entityId?:string;details?:unknown;actor?:string}={}) {
  await ActivityLogModel.create({action,message,entity:options.entity ?? "system",entityId:options.entityId,details:options.details,actor:options.actor ?? "Système"});
}
