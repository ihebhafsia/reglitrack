import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
const root=path.join(process.cwd(),process.env.LOCAL_STORAGE_PATH||"storage");
export async function uploadToLocal(buffer:Buffer,filename:string,folderName="imports"){const folder=path.join(root,folderName);await mkdir(folder,{recursive:true});const safe=filename.replace(/[^a-zA-Z0-9._-]/g,"-");const objectName=`${folderName}/${Date.now()}-${safe}`;await writeFile(path.join(root,objectName),buffer);return{url:`/api/files/${objectName}`,objectName,bucket:"local"};}
export async function uploadImportToLocal(buffer:Buffer,filename:string){return uploadToLocal(buffer,filename,"imports");}
export function localStoragePath(objectName:string){const normalized=path.normalize(objectName);if(normalized.startsWith("..")||path.isAbsolute(normalized))throw new Error("Chemin invalide");return path.join(root,normalized);}
