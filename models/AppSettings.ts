import { Schema, model, models } from "mongoose";
const schema=new Schema({key:{type:String,default:"default",unique:true},greenDays:{type:Number,default:90,min:1},yellowDays:{type:Number,default:31,min:1},orangeDays:{type:Number,default:1,min:0}},{timestamps:true});
export const AppSettingsModel=models.AppSettings||model("AppSettings",schema);
