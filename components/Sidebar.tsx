import Link from "next/link";

export function Sidebar({active}:{active:string}) {
  const links = [["/","Tableau de bord"],["/equipements","Équipements"],["/controles","Contrôles actifs"],["/historique","Historique"],["/calendrier","Calendrier"],["/actions-correctives","Actions correctives"],["/alertes","Alertes e-mail"],["/regles","Règles réglementaires"],["/import","Import Excel"],["/audit","Journal d’audit"],["/utilisateurs","Utilisateurs"],["/parametres","Paramètres"]];
  return <aside className="side"><div className="brandLockup"><img src="/brand/reglitrack-logo.png" alt="Logo RegliTrack"/><div><div className="brand">RegliTrack</div><p>Contrôles réglementaires</p></div></div>{links.map(([href,label]) => <Link className={active === href ? "active" : ""} href={href} key={href}>{label}</Link>)}</aside>;
}
