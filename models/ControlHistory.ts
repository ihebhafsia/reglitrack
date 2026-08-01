import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const controlHistorySchema = new Schema({
  equipmentId: { type: Schema.Types.ObjectId, ref: "Equipment", required: true, index: true },
  controlType: { type: String, required: true },
  controlDate: { type: Date, required: true },
  result: { type: String, required: true, enum: ["conforme", "conforme_observation", "non_conforme"] },
  reportNumber: String,
  reportUrl: String,
  observations: String,
  createdBy: { type: String, default: "Administrateur" },
}, { timestamps: true });

export type ControlHistory = InferSchemaType<typeof controlHistorySchema>;
export const ControlHistoryModel: Model<ControlHistory> = (models.ControlHistory as Model<ControlHistory>) || model<ControlHistory>("ControlHistory", controlHistorySchema);
