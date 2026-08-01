import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const correctiveActionSchema = new Schema({
  controlHistoryId: { type: Schema.Types.ObjectId, ref: "ControlHistory" },
  equipmentId: { type: Schema.Types.ObjectId, ref: "Equipment", required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  owner: { type: String, required: true, trim: true },
  dueDate: { type: Date },
  priority: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
  status: { type: String, enum: ["open", "in_progress", "closed"], default: "open" },
  closureEvidenceUrl: { type: String, trim: true },
  closedAt: { type: Date },
}, { timestamps: true });

export type CorrectiveAction = InferSchemaType<typeof correctiveActionSchema>;
export const CorrectiveActionModel: Model<CorrectiveAction> = (models.CorrectiveAction as Model<CorrectiveAction>) || model<CorrectiveAction>("CorrectiveAction", correctiveActionSchema);
