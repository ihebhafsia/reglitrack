import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const regulatoryRuleSchema = new Schema({
  family: { type: String, required: true },
  controlType: { type: String, required: true },
  periodicityValue: Number,
  periodicityUnit: { type: String, enum: ["months", "years"] },
  observations: String,
  active: { type: Boolean, default: true },
}, { timestamps: true });
regulatoryRuleSchema.index({ family: 1, controlType: 1 }, { unique: true });

export type RegulatoryRule = InferSchemaType<typeof regulatoryRuleSchema>;
export const RegulatoryRuleModel: Model<RegulatoryRule> = (models.RegulatoryRule as Model<RegulatoryRule>) || model<RegulatoryRule>("RegulatoryRule", regulatoryRuleSchema);
