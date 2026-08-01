import { Schema, model, models } from "mongoose";

const schema = new Schema({
  action: { type:String, required:true },
  entity: { type:String, default:"system" },
  entityId: { type:String },
  actor: { type:String, default:"Système" },
  message: { type:String, required:true },
  details: Schema.Types.Mixed,
}, {timestamps:true});

export const ActivityLogModel = models.ActivityLog || model("ActivityLog", schema);
