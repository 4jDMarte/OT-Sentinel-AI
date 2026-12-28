import marteLogo from "./assets/4jMarte_logo.png";
import industrialHero from "./assets/ot-industrial-hero.png";
import AuthPanel from './AuthPanel';
import {riskScore as score,riskBand as band} from './risk.mjs';
import type {CloudAsset} from './backend';
import {useState} from 'react';
type Asset={id:string;name:string;type:string;zone:string;criticality:number;exposure:number;gaps:number;impact:number};
const initial:Asset[]=[{id:'PLC-001',name:'Water Treatment PLC',type:'PLC',zone:'Control',criticality:90,exposure:70,gaps:80,impact:90},{id:'SCADA-001',name:'Plant SCADA',type:'SCADA',zone:'Supervisory',criticality:95,exposure:50,gaps:35,impact:95},{id:'HMI-001',name:'Process HMI',type:'HMI',zone:'Supervisory',criticality:70,exposure:45,gaps:50,impact:65}];
export default function App(){const [assets,setAssets]=useState(initial);const [selected,setSelected]=useState('PLC-001');const [notice,setNotice]=useState('Synthetic demo only');const active=assets.find(a=>a.id===selected);function persist(a:Asset[]){setAssets(a)}
 function importCloud(rows:CloudAsset[]){const mapped=rows.map(r=>({id:r.id,name:r.name,type:r.asset_type,zone:r.zone,criticality:r.criticality,exposure:r.exposure,gaps:r.security_gaps,impact:r.operational_impact}));persist(mapped);setSelected(mapped[0]?.id||'');setNotice(`Loaded ${mapped.length} authorised cloud assets into the local view.`)}
 function simulate(){persist(assets.map(a=>a.id==='SCADA-001'?{...a,exposure:95,gaps:90}:a));setSelected('SCADA-001');setNotice('Simulated access-control gap; no real device contacted.')}
 return (
  <main><header className="hero">
      <div className="hero-content">
        <div className="hero-brand">
          <img
            src={marteLogo}
            alt="4jMarte Industrial Automation"
            className="marte-logo"
          />

          <span className="hero-brand-name">
            4jMarte Industrial Automation
          </span>
        </div>

        <h1>
          OT Sentinel <span>AI</span>
        </h1>

        <p className="hero-subtitle">
          Industrial Cybersecurity & Operational Risk Intelligence
        </p>

        <p>
          Understand assets. Explain risk. Prioritise action.
        </p>

        <span className="demo-badge">
          ● SYNTHETIC DEMONSTRATION
        </span>
      </div>

      <img
        src={industrialHero}
        alt="Industrial cybersecurity illustration"
        className="hero-industrial-image"
      />
    </header><AuthPanel onImport={importCloud}/><div className="notice" role="status">{notice}</div><section className="stats"><div>Assets <strong>{assets.length}</strong></div><div>High risk <strong>{assets.filter(a=>score(a)>=70).length}</strong></div></section><h2>OT asset inventory</h2><button onClick={simulate}>Run simulated scenario</button><button onClick={()=>{persist(initial);setNotice('Reset')}}>Reset</button><div className="table-wrap"><table><thead><tr><th>Asset</th><th>Zone</th><th>Risk</th></tr></thead><tbody>{assets.map(a=><tr key={a.id} onClick={()=>setSelected(a.id)}><td>{a.name}</td><td>{a.zone}</td><td>{score(a)} · {band(score(a))}</td></tr>)}</tbody></table></div>{active&&<section className="details" id="assessment"><h2>{active.name}</h2><p>Risk: {score(active)}/100 · {band(score(active))}</p><p>Criticality {active.criticality}; Exposure {active.exposure}; Security gaps {active.gaps}; Operational impact {active.impact}</p></section>}</main>
  );
}
