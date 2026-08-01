import { NextResponse } from "next/server";
import { uploadToLocal } from "@/lib/local-storage";

export const runtime = "nodejs";
const allowed = new Set(["application/pdf", "image/png", "image/jpeg"]);

export async function POST(request:Request) {
  try {
    const form = await request.formData(); const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({error:"Fichier manquant."}, {status:400});
    if (!allowed.has(file.type)) return NextResponse.json({error:"Format non autorisé : PDF, PNG ou JPG uniquement."}, {status:400});
    if (file.size > 15 * 1024 * 1024) return NextResponse.json({error:"Le fichier ne doit pas dépasser 15 Mo."}, {status:400});
    const upload = await uploadToLocal(Buffer.from(await file.arrayBuffer()), file.name, "reports", file.type);
    return NextResponse.json(upload, {status:201});
  } catch { return NextResponse.json({error:"Archivage du rapport impossible."}, {status:500}); }
}
