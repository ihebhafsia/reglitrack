import { Schema, model, models } from "mongoose";
const schema = new Schema({ fileName:String, storageUrl:String, storageObjectName:String, storageBucket:String, importedCount:Number, updatedCount:Number, rejectedRows:[{row:Number,reason:String}], createdBy:{type:String,default:"Administrateur"} },{timestamps:true});
export const ImportLogModel=models.ImportLog||model("ImportLog",schema);
