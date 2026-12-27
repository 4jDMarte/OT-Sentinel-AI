export type RiskInput={criticality:number;exposure:number;gaps:number;impact:number};
export declare const weights:Readonly<Record<keyof RiskInput,number>>;
export declare function riskScore(asset:RiskInput):number;
export declare function riskBand(score:number):'Low'|'Medium'|'High';
export declare function contributors(asset:RiskInput):Array<{name:string;value:number;weight:number;contribution:number}>;
