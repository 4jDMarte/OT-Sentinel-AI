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
export async function myRole(): Promise<AppRole> {
  if (!backend) {
    throw new Error("Amplify backend not configured");
  }

  // Retrieve the current authenticated session
  const { data: sessionData, error: sessionError } =
    await backend.auth.getSession();

  if (sessionError) {
    throw sessionError;
  }

  const userId = sessionData?.session?.user?.id;

  if (!userId) {
    throw new Error("Not signed in");
  }

  // Retrieve the user's application role
  const { data: roleData, error: roleError } =
    await backend
      .from("app_memberships")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

  if (roleError) {
    throw roleError;
  }

  return (roleData?.role as AppRole | undefined) || "viewer";
}
