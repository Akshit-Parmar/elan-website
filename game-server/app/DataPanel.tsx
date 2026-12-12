import {useAtlasData} from './useAtlasData';
import indicatorCatalog from '../data/indicator-catalog.json';
import {gamePath} from "./gamePath";
import { ArrowUpRight, Download } from "lucide-react";
import baselines from "../data/country-baselines.json";
import { countryCatalogue as countries } from "../lib/game/engine";
type Metric = {
  value: number;
  year: string;
  unit: string;
  label: string;
  sourceUrl: string;
  indicator: string;
  sourceUpdated: string;
  observationStatus: string;
  footnote: string;
  retrieved: string;
};
const data = baselines as unknown as Record<
  string,
  Record<string, Metric | null>
>;
function useBaseline(country:string){
 const request=useAtlasData<{indicators:Record<string,{value:number;year:string;indicator:string;retrieved?:string;footnote?:string}>}>(data[country]?'':country);
 if(data[country])return data[country];
 const rows:Record<string,Metric|null>={};
 for(const key of Object.keys(data.IN)){
  const indicator=data.IN[key]?.indicator;const definition=indicatorCatalog.find(c=>c.indicator===indicator);
  const value=Object.values(request.data?.indicators||{}).find(v=>v?.indicator===indicator);
  rows[key]=value&&definition?{...value,label:definition.label,unit:definition.unit,sourceUrl:`https://data.worldbank.org/indicator/${indicator}?locations=${country}`,sourceUpdated:'',observationStatus:'',footnote:value.footnote||'',retrieved:value.retrieved||''}:null;
 }
 return rows;
}
const number = (x: number) =>
  x.toLocaleString("en-US", { maximumFractionDigits: 2 });
function format(m: Metric | null) {
  if (!m || typeof m.value !== "number" || !Number.isFinite(m.value))
    return "Unavailable";
  if (m.unit === "current US$") {
    return (
      "$" +
      (m.value >= 1e12
        ? (m.value / 1e12).toFixed(2) + "T"
        : m.value >= 1e9
          ? (m.value / 1e9).toFixed(1) + "B"
          : number(m.value))
    );
  }
  if (m.unit === "people")
    return m.value >= 1e9
      ? (m.value / 1e9).toFixed(2) + "B"
      : (m.value / 1e6).toFixed(1) + "M";
  return (
    number(m.value) +
    (m.unit.startsWith("%") ? "%" : m.unit === "years" ? " years" : "")
  );
}
export function BaselineStrip({ country }: { country: string }) {
  const baseline=useBaseline(country);
  return (
    <div className="baseline-wrap">
      <div className="baseline-caption">
        <span>
          <i />
          REAL WORLD BASELINE
        </span>
        <span>
          World Bank · latest available observation · frozen for this scenario
        </span>
      </div>
      <div className="baseline-strip">
        {["gdp", "population", "growth", "inflation"].map((key) => {
          const m = baseline[key];
          return (
            <a
              key={key}
              href={m?.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="baseline-stat"
            >
              <span>
                {m?.label || key}
                <ArrowUpRight size={14} />
              </span>
              <strong>{format(m)}</strong>
              <small>
                {m?.year || "—"} <i>·</i> {m?.unit}
              </small>
            </a>
          );
        })}
      </div>
    </div>
  );
}
export function MiniBaseline({ country }: { country: string }) {
  const baseline=useBaseline(country);
  return (
    <div className="mini-baseline">
      {["gdp", "population"].map((k) => {
        const m = baseline[k];
        return (
          <div key={k}>
            <span>{m?.label}</span>
            <strong>{format(m)}</strong>
            <small>{m?.year} · World Bank</small>
          </div>
        );
      })}
    </div>
  );
}
export function DataPanel({ country }: { country: string }) {
  const baseline=useBaseline(country);
  const name = countries.find((c) => c.id === country)?.name;
  return (
    <section className="data-panel">
      <div className="page-heading">
        <div>
          <p className="eyebrow">THE REAL WORLD BEHIND YOUR CABINET</p>
          <h1>{name}, in perspective.</h1>
          <p className="muted">
            Published national statistics, with a traceable source for every
            figure.
          </p>
        </div>
        <a className="secondary" href={gamePath(data[country]?"/country-baselines.json":`/atlas-data/${country}.json`)} download>
          Download source data <Download size={14} />
        </a>
      </div>
      <BaselineStrip country={country} />
      <details className="data-details">
        <summary>Explore all 15 national indicators and sources</summary>
        <p className="footnote">
          Snapshot retrieved {baseline.gdp?.retrieved || "date unavailable"}. Figures use the latest non-empty
          observation available per indicator and country. Reporting years
          differ; these are not live measurements. GDP is annual economic
          output, not government cash. Unemployment is an ILO modelled estimate.
          National indicators may include estimates or later revisions.
        </p>
        <div className="data-table-scroll">
          <table>
            <thead>
              <tr>
                <th>Indicator</th>
                <th>Value</th>
                <th>Year</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(baseline).map(([k, m]) => (
                <tr key={k}>
                  <td>
                    {m?.label || k}
                    <small>{m?.unit}</small>
                  </td>
                  <td>
                    {m && typeof m.value === "number"
                      ? number(m.value)
                      : "Unavailable"}
                  </td>
                  <td>{m?.year || "—"}</td>
                  <td>
                    {m && (
                      <a href={m.sourceUrl} target="_blank" rel="noreferrer">
                        World Bank <ArrowUpRight size={12} />
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="data-note">
        The indicators below are game variables. Treasury BU, resource RU,
        welfare and trust scores are simulated; they are not claims about actual
        government finances or citizens.
      </p>
    </section>
  );
}
