"use client";

import { FormEvent, useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";

type Form = { internalId:string; designation:string; family:string; building:string; brand:string; model:string; serialNumber:string; internalManager:string; inspectionOrganizationName:string };
type ActiveControl = { controlType:string; periodicityValue?:number; periodicityUnit?:"months"|"years"; lastControlDate?:string; nextDueDate?:string };
type Equipment = Form & { _id:string; operationalStatus:string; activeControls:ActiveControl[] };

const initial:Form = { internalId:"", designation:"", family:"", building:"", brand:"", model:"", serialNumber:"", internalManager:"", inspectionOrganizationName:"" };
const labels:Record<keyof Form,string> = { internalId:"Identifiant interne *", designation:"Désignation *", family:"Famille *", building:"Bâtiment *", brand:"Marque", model:"Modèle", serialNumber:"Numéro de série", internalManager:"Responsable interne", inspectionOrganizationName:"Organisme de contrôle" };

const formatPeriodicity = (control:ActiveControl) => {
  if (control.periodicityValue) return `${control.periodicityValue} ${control.periodicityUnit === "years" ? (control.periodicityValue === 1 ? "an" : "ans") : "mois"}`;
  if (!control.lastControlDate || !control.nextDueDate) return "À définir";
  const start = new Date(control.lastControlDate), end = new Date(control.nextDueDate);
  const months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  if (months > 0) return months % 12 === 0 ? `${months / 12} ${months === 12 ? "an" : "ans"}` : `${months} mois`;
  const days = Math.round((end.getTime() - start.getTime()) / 86400000);
  return days > 0 ? `${days} jour${days > 1 ? "s" : ""}` : "À définir";
};
const equipmentPeriodicity = (controls:ActiveControl[]) => controls.length ? controls.map(formatPeriodicity).filter((value,index,values) => values.indexOf(value) === index).join(" · ") : "À définir";

export default function EquipementsPage() {
  const [items,setItems] = useState<Equipment[]>([]);
  const [form,setForm] = useState<Form>(initial);
  const [editing,setEditing] = useState<string|null>(null);
  const [notice,setNotice] = useState("");
  const load = () => fetch("/api/equipments").then(r => r.json()).then(setItems).catch(() => setNotice("Connexion MongoDB indisponible."));
  useEffect(() => { void load(); }, []);

  async function submit(e:FormEvent) {
    e.preventDefault();
    const r = await fetch(editing ? `/api/equipments/${editing}` : "/api/equipments", { method:editing ? "PUT" : "POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(form) });
    const data = await r.json();
    if (!r.ok) { setNotice(data.error || "Erreur lors de l’enregistrement."); return; }
    setNotice(editing ? "Équipement modifié." : "Équipement enregistré."); setEditing(null); setForm(initial); void load();
  }
  function edit(item:Equipment) { const {_id,operationalStatus,activeControls,...values} = item; setEditing(_id); setForm(values); window.scrollTo({top:0,behavior:"smooth"}); }
  async function remove(item:Equipment) { if (!window.confirm(`Supprimer définitivement ${item.internalId} et son historique ?`)) return; const r = await fetch(`/api/equipments/${item._id}`, {method:"DELETE"}); setNotice(r.ok ? "Équipement supprimé." : "Suppression impossible."); if (r.ok) void load(); }

  return <div className="shell"><Sidebar active="/equipements"/><main className="main">
    <h1>Équipements</h1><p className="intro">Créer, modifier et consulter le référentiel des équipements.</p>
    <section className="panel"><h2>{editing ? "Modifier l’équipement" : "Ajouter un équipement"}</h2>
      <form className="form" onSubmit={submit}>{(Object.keys(form) as (keyof Form)[]).map(key => <label key={key}>{labels[key]}<input required={["internalId","designation","family","building"].includes(key)} value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})}/></label>)}<button className="btn" type="submit">{editing ? "Enregistrer les modifications" : "Enregistrer"}</button>{editing && <button className="btn secondary" type="button" onClick={() => {setEditing(null);setForm(initial);}}>Annuler</button>}</form>{notice && <p>{notice}</p>}
    </section>
    <section className="panel"><h2>Référentiel ({items.length})</h2>{items.length ? <table><thead><tr><th>ID</th><th>Désignation</th><th>Famille</th><th>Bâtiment</th><th>État</th><th>Contrôles</th><th>Périodicité de contrôle réglementaire</th><th>Actions</th></tr></thead><tbody>{items.map(x => <tr key={x._id}><td>{x.internalId}</td><td>{x.designation}</td><td>{x.family}</td><td>{x.building}</td><td>{x.operationalStatus === "out_of_service" ? "Hors service" : "En service"}</td><td>{x.activeControls.length}</td><td>{equipmentPeriodicity(x.activeControls)}</td><td><button className="btn" style={{padding:"7px 9px",fontSize:12,marginRight:6}} onClick={() => edit(x)}>Modifier</button><button className="btn" style={{padding:"7px 9px",fontSize:12,background:"#b42318"}} onClick={() => void remove(x)}>Supprimer</button></td></tr>)}</tbody></table> : <div className="empty">Aucun équipement enregistré.</div>}</section>
  </main></div>;
}
