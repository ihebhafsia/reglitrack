import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { localStoragePath } from "@/lib/local-storage";
export const runtime="nodejs";
export async function GET(_:Request,{params}:{params:Promise<{path:string[]}>}){try{const {path:segments}=await params;const objectName=segments.join("/");const file=await readFile(localStoragePath(objectName));return new NextResponse(file,{headers:{"Content-Type":"application/octet-stream","Content-Disposition":`attachment; filename="${path.basename(objectName)}"`}});}catch{return NextResponse.json({error:"Fichier introuvable"},{status:404});}}
