import { Schema, model, models } from "mongoose";
const schema=new Schema({period:{type:String,unique:true,required:true},recipient:{type:String,required:true},status:{type:String,enum:["sent","failed"],required:true},emailId:String,error:String},{timestamps:true});
export const MonthlyReportLog=models.MonthlyReportLog||model("MonthlyReportLog",schema);
