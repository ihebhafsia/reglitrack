import { NextResponse } from "next/server";
import path from "node:path";
import { readStoredFile } from "@/lib/local-storage";
export const runtime="nodejs";
export async function GET(_:Request,{params}:{params:Promise<{path:string[]}>}){try{const {path:segments}=await params;const objectName=segments.join("/");const file=await readStoredFile(objectName);if(!file)return NextResponse.json({error:"Fichier introuvable"},{status:404});const headers:Record<string,string>={"Content-Type":file.contentType,"Content-Length":String(file.size),"Content-Disposition":`attachment; filename="${path.basename(objectName).replace(/["\\]/g,"-")}"`};if(file.etag)headers.ETag=file.etag;return new NextResponse(file.body,{headers});}catch{return NextResponse.json({error:"Fichier introuvable"},{status:404});}}
