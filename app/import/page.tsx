"use client";

import { FormEvent, useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";

type Result = { importedCount:number; updatedCount:number; duplicateCount?:number; controlCount?:number; rejectedRows:{row:number;reason:string}[]; storageUrl:string };
type Log = { _id:string; action:"import"|"clear"; message:string; createdAt:string };

async function readJson(response: Response) {
  const text = await response.text();
  try { return text ? JSON.parse(text) : { error: `Erreur serveur (${response.status}).` }; }
  catch { return { error: `Erreur serveur (${response.status}).` }; }
}

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);
  const loadLogs = () => fetch("/api/activity").then(readJson).then(data => Array.isArray(data) && setLogs(data)).catch(() => undefined);
  useEffect(() => { void loadLogs(); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!file) return;
    setLoading(true); setMessage(""); setResult(null);
    try {
      const body = new FormData(); body.append("file", file);
      const response = await fetch("/api/import/equipments", { method:"POST", body });
      const data = await readJson(response);
      if (!response.ok) { setMessage(data.error || "Import impossible."); return; }
      setResult(data); void loadLogs();
    } catch { setMessage("Import impossible : vérifiez que l’application et MongoDB sont accessibles."); }
    finally { setLoading(false); }
  }

  async function clear() {
    if (!window.confirm("Supprimer tous les équipements importés et leur historique ? Cette action est irréversible.")) return;
    const response = await fetch("/api/data/clear", { method:"POST" });
    const data = await readJson(response);
    setMessage(response.ok ? `${data.equipmentDeleted} équipement(s) et ${data.historyDeleted} contrôle(s) supprimés.` : data.error || "Suppression impossible.");
    setResult(null); void loadLogs();
  }

  return <div className="shell"><Sidebar active="/import"/><main className="main">
    <h1>Importer un fichier Excel</h1>
    <p className="intro">Le fichier est archivé localement puis ses lignes sont importées. Les champs absents restent à compléter.</p>
    <section className="panel"><h2>Fichier Excel</h2><form onSubmit={submit}>
      <input type="file" accept=".xlsx,.xls" onChange={event => setFile(event.target.files?.[0] || null)}/>
      <button className="btn" style={{marginLeft:12}} disabled={!file || loading}>{loading ? "Import en cours…" : "Importer"}</button>
      <button className="btn secondary" type="button" style={{marginLeft:12}} onClick={() => void clear()}>Effacer les données importées</button>
    </form><p><strong>Aucune colonne obligatoire pour le moment.</strong> Les fichiers non structurés créent des fiches avec les informations à compléter.</p>
    {message && <p>{message}</p>}
    {result && <div><p><strong>{result.importedCount}</strong> créé(s), <strong>{result.updatedCount}</strong> mis à jour{result.duplicateCount ? <> ; <strong>{result.duplicateCount}</strong> doublon(s) ignoré(s)</> : null}{result.controlCount !== undefined && <> ; <strong>{result.controlCount}</strong> historique(s) créé(s)</>}.</p><p>Archive : <a href={result.storageUrl} target="_blank">ouvrir le fichier archivé</a></p>{result.rejectedRows.length > 0 && <ul>{result.rejectedRows.map(item => <li key={item.row}>Ligne {item.row} : {item.reason}</li>)}</ul>}</div>}
    </section>
    <section className="panel"><h2>Historique des opérations</h2>{logs.length ? <table><thead><tr><th>Date</th><th>Action</th><th>Détail</th></tr></thead><tbody>{logs.map(log => <tr key={log._id}><td>{new Date(log.createdAt).toLocaleString("fr-FR")}</td><td><span className={`badge ${log.action === "clear" ? "red" : "green"}`}>{log.action === "clear" ? "Suppression" : "Import"}</span></td><td>{log.message}</td></tr>)}</tbody></table> : <div className="empty">Aucune opération enregistrée.</div>}</section>
  </main></div>;
}
