"use client";

import { FormEvent, useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";
import { Sidebar } from "@/components/Sidebar";
import styles from "./controls.module.css";

type Equipment = {_id:string;internalId:string;designation:string};
type Control = {equipmentId:string;internalId:string;designation:string;controlType:string;lastControlDate?:string;nextDueDate?:string;lastResult?:string};
const labels:Record<string,string> = {conforme:"Conforme",conforme_observation:"Conforme avec observation",non_conforme:"Non conforme"};
async function json(response:Response) { const text=await response.text(); try{return text?JSON.parse(text):{}}catch{return{}} }

export default function Controles() {
  const [equipment,setEquipment] = useState<Equipment[]>([]); const [rows,setRows] = useState<Control[]>([]); const [message,setMessage] = useState(""); const [file,setFile] = useState<File|null>(null); const [saving,setSaving] = useState(false);
  const [form,setForm] = useState({equipmentId:"",controlType:"Vérification",controlDate:new Date().toISOString().slice(0,10),result:"conforme",reportNumber:"",reportUrl:"",observations:""});
  const load = async () => { try { const [equipResponse, controlsResponse] = await Promise.all([fetch("/api/equipments"),fetch("/api/controls")]); const [equipData, controlsData] = await Promise.all([json(equipResponse),json(controlsResponse)]); if(Array.isArray(equipData))setEquipment(equipData); if(Array.isArray(controlsData))setRows(controlsData); } catch { setMessage("Connexion MongoDB indisponible."); } };
  useEffect(()=>{void load();},[]);
  async function submit(event:FormEvent) {
    event.preventDefault(); setSaving(true); setMessage("");
    try {
      let reportUrl=form.reportUrl;
      if(file){if(file.size>15*1024*1024){setMessage("Le fichier ne doit pas dépasser 15 Mo.");return;}const blob=await upload(`reports/${file.name}`,file,{access:"private",handleUploadUrl:"/api/blob/upload",multipart:true,contentType:file.type});reportUrl=`/api/files/${blob.pathname.split("/").map(encodeURIComponent).join("/")}`;}
      const response=await fetch("/api/controls",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,reportUrl})});const data=await json(response);
      setMessage(response.ok?`Contrôle enregistré. Prochaine échéance : ${data.nextDueDate?new Date(data.nextDueDate).toLocaleDateString("fr-FR"):"à définir"}`:data.error||"Enregistrement impossible.");
      if(response.ok){setFile(null);setForm({...form,reportNumber:"",reportUrl:"",observations:""});void load();}
    } catch { setMessage("Enregistrement impossible."); } finally { setSaving(false); }
  }
  return <div className="shell"><Sidebar active="/controles"/><main className="main"><h1>Contrôles actifs</h1><p className="intro">Enregistrer un contrôle met à jour l’historique, l’échéance et le dernier rapport.</p><section className="panel"><h2>Enregistrer un contrôle</h2><form className={`form ${styles.controlsForm}`} onSubmit={submit}><label>Équipement *<select required value={form.equipmentId} onChange={event=>setForm({...form,equipmentId:event.target.value})}><option value="">Sélectionner</option>{equipment.map(item=><option value={item._id} key={item._id}>{item.internalId} — {item.designation}</option>)}</select></label><label>Type de contrôle *<input value={form.controlType} onChange={event=>setForm({...form,controlType:event.target.value})}/></label><label>Date *<input type="date" value={form.controlDate} onChange={event=>setForm({...form,controlDate:event.target.value})}/></label><label>Résultat *<select value={form.result} onChange={event=>setForm({...form,result:event.target.value})}><option value="conforme">Conforme</option><option value="conforme_observation">Conforme avec observation</option><option value="non_conforme">Non conforme</option></select></label><label>N° rapport<input value={form.reportNumber} onChange={event=>setForm({...form,reportNumber:event.target.value})}/></label><label>Lien du rapport (optionnel)<input type="url" value={form.reportUrl} onChange={event=>setForm({...form,reportUrl:event.target.value})}/></label><label>Joindre un rapport (PDF, PNG, JPG)<input type="file" accept="application/pdf,image/png,image/jpeg" onChange={event=>setFile(event.target.files?.[0]||null)}/></label><label>Observations<input value={form.observations} onChange={event=>setForm({...form,observations:event.target.value})}/></label><button className="btn" disabled={saving}>{saving?"Enregistrement…":"Enregistrer"}</button></form>{message&&<p>{message}</p>}</section><section className="panel"><h2>Contrôles suivis</h2>{rows.length?<table><thead><tr><th>Équipement</th><th>Contrôle</th><th>Dernier contrôle</th><th>Prochaine échéance</th><th>Résultat</th></tr></thead><tbody>{rows.map((row,index)=><tr key={row.equipmentId+row.controlType+index}><td>{row.internalId} — {row.designation}</td><td>{row.controlType}</td><td>{row.lastControlDate&&new Date(row.lastControlDate).toLocaleDateString("fr-FR")}</td><td>{row.nextDueDate&&new Date(row.nextDueDate).toLocaleDateString("fr-FR")}</td><td>{row.lastResult?labels[row.lastResult]:"—"}</td></tr>)}</tbody></table>:<div className="empty">Aucun contrôle actif.</div>}</section></main></div>;
}
