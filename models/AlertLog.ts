import { Schema, model, models } from "mongoose";
const schema=new Schema({equipmentId:{type:Schema.Types.ObjectId,ref:"Equipment",required:true},controlId:{type:Schema.Types.ObjectId,required:true},alertType:{type:String,required:true},dueDate:{type:Date,required:true},recipient:{type:String,required:true},status:{type:String,enum:["sent","failed"],required:true},error:String,emailId:String},{timestamps:true});
schema.index({equipmentId:1,controlId:1,alertType:1,dueDate:1},{unique:true});
export const AlertLogModel=models.AlertLog||model("AlertLog",schema);
