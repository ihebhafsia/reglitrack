import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
export const SESSION_COOKIE="reglitrack_session";
export type Session={userId:string;name:string;email:string;role:"admin"|"manager"|"operator"|"viewer"};
function key(){const secret=process.env.AUTH_SECRET;if(!secret)throw new Error("AUTH_SECRET manquant");return new TextEncoder().encode(secret);}
export async function createToken(session:Session){return new SignJWT(session).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("12h").sign(key());}
export async function currentSession(){const token=(await cookies()).get(SESSION_COOKIE)?.value;if(!token)return null;try{return (await jwtVerify(token,key())).payload as unknown as Session;}catch{return null;}}
export async function requireRole(roles:Session["role"][]){const session=await currentSession();if(!session||!roles.includes(session.role))throw new Error("UNAUTHORIZED");return session;}
