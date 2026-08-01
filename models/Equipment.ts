import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const activeControlSchema = new Schema({
  controlType: { type: String, required: true, trim: true },
  periodicityValue: Number,
  periodicityUnit: { type: String, enum: ["months", "years"] },
  lastControlDate: Date,
  nextDueDate: Date,
  lastResult: { type: String, enum: ["conforme", "conforme_observation", "non_conforme"] },
  lastReportNumber: String,
  lastReportUrl: String,
  applicable: { type: Boolean, default: true },
}, { _id: true });

const equipmentSchema = new Schema({
  internalId: { type: String, required: true, unique: true, trim: true },
  inspectionOrganizationId: String,
  inspectionOrganizationName: String,
  designation: { type: String, required: true, trim: true },
  family: { type: String, required: true, trim: true },
  building: { type: String, required: true, trim: true },
  brand: String,
  model: String,
  serialNumber: String,
  internalManager: String,
  operationalStatus: { type: String, enum: ["active", "out_of_service"], default: "active" },
  activeControls: { type: [activeControlSchema], default: [] },
}, { timestamps: true });

export type Equipment = InferSchemaType<typeof equipmentSchema>;
export const EquipmentModel: Model<Equipment> = (models.Equipment as Model<Equipment>) || model<Equipment>("Equipment", equipmentSchema);
