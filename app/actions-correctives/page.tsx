"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Sidebar } from "@/components/Sidebar";

type Equipment = {_id:string; internalId:string; designation:string};
type Action = {_id:string; title:string; description?:string; owner:string; dueDate?:string; priority:"low"|"medium"|"high"|"critical"; status:"open"|"in_progress"|"closed"; closureEvidenceUrl?:string; equipmentId?:Equipment};
const priorityLabel = {low:"Basse",medium:"Normale",high:"Haute",critical:"Critique"};
const statusLabel = {open:"Ouverte",in_progress:"En cours",closed:"Clôturée"};

async function json(response: Response) { const text = await response.text(); try { return text ? JSON.parse(text) : {}; } catch { return {}; } }

export default function CorrectiveActionsPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({equipmentId:"",title:"",description:"",owner:"",dueDate:"",priority:"medium" as Action["priority"]});
  const visible = useMemo(() => filter === "all" ? actions : actions.filter(action => action.status === filter), [actions, filter]);
  const load = async () => { try { const [e,a] = await Promise.all([fetch("/api/equipments"), fetch("/api/corrective-actions")]); const [equipmentData, actionData] = await Promise.all([json(e), json(a)]); if (Array.isArray(equipmentData)) setEquipment(equipmentData); if (Array.isArray(actionData)) setActions(actionData); else setNotice(actionData.error || "Chargement impossible."); } catch { setNotice("Connexion MongoDB indisponible."); } };
  useEffect(() => { void load(); }, []);

  async function create(event:FormEvent) {
    event.preventDefault(); const response = await fetch("/api/corrective-actions", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)}); const data = await json(response);
    if (!response.ok) { setNotice(data.error || "Création impossible."); return; }
    setNotice("Action corrective créée."); setForm({equipmentId:"",title:"",description:"",owner:"",dueDate:"",priority:"medium"}); void load();
  }
  async function change(action:Action, status:Action["status"]) {
    const response = await fetch(`/api/corrective-actions/${action._id}`, {method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status,closureEvidenceUrl:action.closureEvidenceUrl || ""})}); const data = await json(response); setNotice(response.ok ? "Statut mis à jour." : data.error || "Modification impossible."); if (response.ok) void load();
  }
  async function remove(action:Action) { if (!window.confirm(`Supprimer l’action « ${action.title} » ?`)) return; const response = await fetch(`/api/corrective-actions/${action._id}`, {method:"DELETE"}); setNotice(response.ok ? "Action supprimée." : "Suppression impossible."); if (response.ok) void load(); }

  return <div className="shell"><Sidebar active="/actions-correctives"/><main className="main"><h1>Actions correctives</h1><p className="intro">Transformez chaque non-conformité en action suivie jusqu’à sa clôture.</p>
    <section className="cards"><div className="card"><span>Actions ouvertes</span><strong>{actions.filter(a=>a.status==="open").length}</strong></div><div className="card"><span>En cours</span><strong>{actions.filter(a=>a.status==="in_progress").length}</strong></div><div className="card"><span>En retard</span><strong>{actions.filter(a=>a.status!=="closed" && a.dueDate && new Date(a.dueDate)<new Date()).length}</strong></div><div className="card"><span>Clôturées</span><strong>{actions.filter(a=>a.status==="closed").length}</strong></div></section>
    <section className="panel"><h2>Créer une action corrective</h2><form className="form" onSubmit={create}><label>Équipement *<select required value={form.equipmentId} onChange={e=>setForm({...form,equipmentId:e.target.value})}><option value="">Sélectionner</option>{equipment.map(item=><option key={item._id} value={item._id}>{item.internalId} — {item.designation}</option>)}</select></label><label>Action à réaliser *<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Responsable *<input required value={form.owner} onChange={e=>setForm({...form,owner:e.target.value})}/></label><label>Date cible<input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label><label>Priorité<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value as Action["priority"]})}>{Object.entries(priorityLabel).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Description<input value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button className="btn">Créer l’action</button></form>{notice&&<p>{notice}</p>}</section>
    <section className="panel"><div className="toolbar"><h2>Registre des actions</h2><label>Filtrer <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Toutes</option><option value="open">Ouvertes</option><option value="in_progress">En cours</option><option value="closed">Clôturées</option></select></label></div>{visible.length ? <table><thead><tr><th>Équipement</th><th>Action / responsable</th><th>Échéance</th><th>Priorité</th><th>Statut</th><th>Actions</th></tr></thead><tbody>{visible.map(action=><tr key={action._id}><td>{action.equipmentId ? <><strong>{action.equipmentId.internalId}</strong><br/>{action.equipmentId.designation}</> : "Équipement supprimé"}</td><td><strong>{action.title}</strong><br/>{action.owner}{action.description&&<><br/><small>{action.description}</small></>}</td><td>{action.dueDate ? new Date(action.dueDate).toLocaleDateString("fr-FR") : "—"}</td><td><span className={`badge ${action.priority === "critical" || action.priority === "high" ? "red" : action.priority === "medium" ? "yellow" : "gray"}`}>{priorityLabel[action.priority]}</span></td><td><span className={`badge ${action.status === "closed" ? "green" : action.status === "in_progress" ? "yellow" : "red"}`}>{statusLabel[action.status]}</span></td><td>{action.status === "open" && <button className="btn secondary" onClick={()=>void change(action,"in_progress")}>Démarrer</button>}{action.status !== "closed" && <button className="btn" style={{marginLeft:6}} onClick={()=>void change(action,"closed")}>Clôturer</button>}<button className="btn" style={{marginLeft:6,background:"#b42318"}} onClick={()=>void remove(action)}>Supprimer</button></td></tr>)}</tbody></table> : <div className="empty">Aucune action corrective enregistrée.</div>}</section>
  </main></div>;
}
