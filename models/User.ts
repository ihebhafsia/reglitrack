import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const userSchema = new Schema({name:{type:String,required:true,trim:true},email:{type:String,required:true,trim:true,lowercase:true,unique:true},passwordHash:{type:String,required:true},role:{type:String,enum:["admin","manager","operator","viewer"],default:"viewer"},active:{type:Boolean,default:true}},{timestamps:true});
export type User = InferSchemaType<typeof userSchema>;
export const UserModel:Model<User>=(models.User as Model<User>)||model<User>("User",userSchema);
