import {createClient} from '@aws-amplifygen3/backend-client-js';
const url=import.meta.env.AMPLIFY_BACKEND_URL;
const key=import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
export const cloudConfigured=Boolean(url&&key);
export const backend=cloudConfigured?createClient(url,key):null;
export type AppRole='viewer'|'engineer'|'admin';
export type CloudAsset={id:string;name:string;asset_type:string;zone:string;criticality:number;exposure:number;security_gaps:number;operational_impact:number;risk_score:number};
export async function cloudAssets():Promise<CloudAsset[]>{
 if(!backend)throw new Error('Amplify backend not configured');
 const {data,error}=await backend.from('assets').select('id,name,asset_type,zone,criticality,exposure,security_gaps,operational_impact,risk_score').order('risk_score',{ascending:false});
 if(error)throw error;return (data||[]) as CloudAsset[];
}
export async function myRole():Promise<AppRole>{
 if(!backend)throw new Error('Amplify backend not configured');
 const session=await backend.auth.getSession();
 const userId=session.data?.user?.id;
 if(!userId)throw new Error('Not signed in');
 const {data,error}=await backend.from('app_memberships').select('role').eq('user_id',userId).maybeSingle();
 if(error)throw error;
 return (data?.role as AppRole|undefined)||'viewer';
}
