import "dotenv/config";
import mongoose from "mongoose";
import { EquipmentModel } from "../models/Equipment";
import { RegulatoryRuleModel } from "../models/RegulatoryRule";

async function seed() {
  const uri = process.env.MONGODB_URI || process.env.MONGODB_API || process.env.MONGOBD_API;
  if (!uri) throw new Error("MONGODB_URI manquant : créez un fichier .env.local avant de lancer le seed.");
  await mongoose.connect(uri, { dbName: "reglitrack" });
  await RegulatoryRuleModel.bulkWrite([
    { updateOne: { filter: { family: "Climatisation", controlType: "Vérification" }, update: { periodicityValue: 12, periodicityUnit: "months", active: true }, upsert: true } },
    { updateOne: { filter: { family: "Porte automatique", controlType: "Vérification" }, update: { periodicityValue: 6, periodicityUnit: "months", active: true }, upsert: true } },
    { updateOne: { filter: { family: "Équipement sous pression", controlType: "Requalification" }, update: { periodicityValue: 120, periodicityUnit: "months", active: true }, upsert: true } },
    { updateOne: { filter: { family: "Équipement sous pression", controlType: "Inspection" }, update: { periodicityValue: undefined, periodicityUnit: undefined, active: true }, upsert: true } },
    { updateOne: { filter: { family: "Levage", controlType: "Vérification" }, update: { periodicityValue: undefined, periodicityUnit: undefined, active: true }, upsert: true } },
  ]);
  const count = await EquipmentModel.countDocuments();
  if (count === 0) console.log("Règles créées. Ajoutez vos équipements via l’API /api/equipments.");
  await mongoose.disconnect();
}
seed().catch((error) => { console.error(error); process.exit(1); });
