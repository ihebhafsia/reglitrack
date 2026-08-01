import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { get, put } from "@vercel/blob";

const root=path.join(process.cwd(),process.env.LOCAL_STORAGE_PATH||"storage");

const apiUrl=(objectName:string)=>`/api/files/${objectName.split("/").map(encodeURIComponent).join("/")}`;
const usesBlob=()=>Boolean(process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID);

export async function uploadToLocal(buffer:Buffer,filename:string,folderName="imports",contentType?:string){
  const safe=filename.replace(/[^a-zA-Z0-9._-]/g,"-");
  if(usesBlob()){
    const blob=await put(`${folderName}/${safe}`,buffer,{access:"private",addRandomSuffix:true,contentType});
    return{url:apiUrl(blob.pathname),objectName:blob.pathname,bucket:"vercel-blob"};
  }
  const folder=path.join(root,folderName);await mkdir(folder,{recursive:true});const objectName=`${folderName}/${Date.now()}-${safe}`;await writeFile(path.join(root,objectName),buffer);return{url:apiUrl(objectName),objectName,bucket:"local"};
}
export async function uploadImportToLocal(buffer:Buffer,filename:string){return uploadToLocal(buffer,filename,"imports");}
export function localStoragePath(objectName:string){const normalized=path.normalize(objectName);if(normalized.startsWith("..")||path.isAbsolute(normalized))throw new Error("Chemin invalide");return path.join(root,normalized);}

export async function readStoredFile(objectName:string){
  if(usesBlob()){
    const result=await get(objectName,{access:"private"});
    if(!result||result.statusCode!==200)return null;
    return{body:result.stream,contentType:result.blob.contentType,size:result.blob.size,etag:result.blob.etag};
  }
  const body=await readFile(localStoragePath(objectName));
  return{body,contentType:"application/octet-stream",size:body.byteLength,etag:undefined};
}
