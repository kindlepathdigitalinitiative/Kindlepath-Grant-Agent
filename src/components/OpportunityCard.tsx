"use client";

export interface Opportunity {
  id: string;
  name: string;
  funder: string;
  type: string;
  funding: string;
  deadline: string;
  status: string;
  eligibility: string;
  fit: string;
  verification: string;
  source: string;
  application: string;
  details: string;
}

const valueOrNotSpecified = (value: string) => value.trim() || "Not specified";

export function OpportunityCard({ opportunity, saved, onToggle }: { opportunity: Opportunity; saved: boolean; onToggle: () => void }) {
  const active = /open|ongoing|rolling/i.test(opportunity.status) && !/closed|expired/i.test(opportunity.status);
  return (
    <article className="opportunity-card">
      <div className="card-topline"><span className="eyebrow">{valueOrNotSpecified(opportunity.type)}</span><span className={`status ${active ? "status-open" : "status-review"}`}>{valueOrNotSpecified(opportunity.status)}</span></div>
      <h3>{valueOrNotSpecified(opportunity.name)}</h3>
      <p className="funder">{valueOrNotSpecified(opportunity.funder)}</p>
      <div className="fact-grid">
        <div><span>Funding</span><strong>{valueOrNotSpecified(opportunity.funding)}</strong></div>
        <div><span>Deadline</span><strong>{valueOrNotSpecified(opportunity.deadline)}</strong></div>
        <div><span>Eligibility</span><strong>{valueOrNotSpecified(opportunity.eligibility)}</strong></div>
        <div><span>Potential fit</span><strong>{valueOrNotSpecified(opportunity.fit)}</strong></div>
      </div>
      <div className="card-footer"><span className="verification">{valueOrNotSpecified(opportunity.verification)}</span><button type="button" className="save-button" onClick={onToggle} aria-pressed={saved}>{saved ? "Saved" : "Save opportunity"}</button></div>
      <details><summary>View research details</summary><p>{valueOrNotSpecified(opportunity.details)}</p><div className="source-links">{opportunity.source !== "Not specified" && <a href={opportunity.source} target="_blank" rel="noreferrer noopener">Official source</a>}{opportunity.application !== "Not specified" && <a href={opportunity.application} target="_blank" rel="noreferrer noopener">Application link</a>}</div></details>
    </article>
  );
}
