/** Deterministic illustrative OT risk model; not IEC 62443 certification. */
export const weights=Object.freeze({criticality:0.30,exposure:0.25,gaps:0.25,impact:0.20});
export function riskScore(asset){
 for(const key of Object.keys(weights)){
  if(typeof asset?.[key]!=='number'||!Number.isFinite(asset[key])||asset[key]<0||asset[key]>100)throw new RangeError(`${key} must be a finite number from 0 to 100`);
 }
 return Math.round(Object.entries(weights).reduce((total,[key,weight])=>total+asset[key]*weight,0));
}
export function riskBand(score){if(!Number.isInteger(score)||score<0||score>100)throw new RangeError('score must be an integer 0–100');return score>=70?'High':score>=40?'Medium':'Low'}
export function contributors(asset){riskScore(asset);return Object.entries(weights).map(([name,weight])=>({name,value:asset[name],weight,contribution:asset[name]*weight}));}
