import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const alertRecipientSchema = new Schema({
  email: { type:String, required:true, trim:true, lowercase:true },
  label: { type:String, required:true, trim:true },
  scope: { type:String, enum:["all", "building", "equipment"], default:"all" },
  building: { type:String, trim:true },
  equipmentId: { type:Schema.Types.ObjectId, ref:"Equipment" },
  active: { type:Boolean, default:true },
}, {timestamps:true});
alertRecipientSchema.index({email:1,scope:1,building:1,equipmentId:1},{unique:true,sparse:true});

export type AlertRecipient = InferSchemaType<typeof alertRecipientSchema>;
export const AlertRecipientModel: Model<AlertRecipient> = (models.AlertRecipient as Model<AlertRecipient>) || model<AlertRecipient>("AlertRecipient", alertRecipientSchema);
