import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/User";
async function run(){const uri=process.env.MONGODB_URI||process.env.MONGODB_API||process.env.MONGOBD_API;const email=process.env.ADMIN_EMAIL;const password=process.env.ADMIN_PASSWORD;if(!uri||!email||!password)throw new Error("Ajoutez MONGODB_URI, ADMIN_EMAIL et ADMIN_PASSWORD dans .env.");if(password.length<8)throw new Error("ADMIN_PASSWORD doit comporter au moins 8 caractères.");await mongoose.connect(uri,{dbName:"reglitrack"});await UserModel.findOneAndUpdate({email:email.toLowerCase()},{name:process.env.ADMIN_NAME||"Administrateur",email:email.toLowerCase(),passwordHash:await bcrypt.hash(password,12),role:"admin",active:true},{upsert:true,new:true});console.log("Compte administrateur créé ou mis à jour.");await mongoose.disconnect();}
run().catch(error=>{console.error(error.message);process.exit(1);});
