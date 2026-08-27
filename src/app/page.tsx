"use client";

import { FormEvent, useEffect, useState } from "react";
import { MarkdownResponse } from "@/components/MarkdownResponse";
import { Opportunity, OpportunityCard } from "@/components/OpportunityCard";
import { createSessionId, getSessionId, SAVED_KEY, SESSION_KEY } from "@/lib/lyzr";

type Message = { id: string; role: "user" | "assistant"; content: string };
const welcome: Message = { id: "welcome", role: "assistant", content: "Welcome to Kindlepath Grant Intelligence. Tell me what your organization is looking for, and I will research opportunities worth pursuing." };
const categories = ["GRANTS", "SPONSORSHIPS", "HACKATHONS", "EVENTS", "TECHNOLOGY", "AI", "DIGITAL LITERACY", "DIGITAL HEALTH", "WOMEN & GIRLS", "YOUTH", "EDUCATION", "SOCIAL INNOVATION", "COMMUNITY DEVELOPMENT"];
const examples = ["Find currently open grants for digital literacy organizations.", "Find open hackathon sponsorship opportunities.", "Find funding opportunities above $25,000 that may be relevant to KindlePath."];

function field(text: string, label: string) {
  const match = text.match(new RegExp(`(?:^|\\n)\\s*(?:\\*\\*)?${label}(?:\\*\\*)?\\s*:?\\s*([^\\n]+)`, "i"));
  return match?.[1]?.replaceAll("**", "").trim() || "Not specified";
}

function parseOpportunities(content: string): Opportunity[] {
  return content.split(/(?=^#{2,4}\s+)/m).map((section, index) => {
    const heading = section.match(/^#{2,4}\s+(.+)$/m)?.[1]?.replaceAll("*", "").trim();
    if (!heading || !/(deadline|funding|eligib|status|fit|source|sponsor)/i.test(section)) return null;
    return { id: `${index}-${heading}`, name: heading, funder: field(section, "Funder / Sponsor"), type: field(section, "Opportunity Type|Type|Sponsorship Type"), funding: field(section, "Funding Amount|Funding|Potential Sponsorship Value"), deadline: field(section, "Deadline"), status: field(section, "Application Status|Status"), eligibility: field(section, "Eligibility"), fit: field(section, "Potential KindlePath Fit|Fit"), verification: field(section, "Verification Status|Verification"), source: field(section, "Official Source"), application: field(section, "Official Application Link|Application Link"), details: section.replace(/^#{2,4}\s+.+$/m, "").trim() };
  }).filter((item): item is Opportunity => Boolean(item));
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [query, setQuery] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Opportunity[]>([]);
  const [view, setView] = useState<"research" | "saved">("research");

  useEffect(() => { setSessionId(getSessionId()); const stored = window.localStorage.getItem(SAVED_KEY); if (stored) setSaved(JSON.parse(stored)); }, []);
  useEffect(() => { window.localStorage.setItem(SAVED_KEY, JSON.stringify(saved)); }, [saved]);

  const ask = async (event?: FormEvent) => {
    event?.preventDefault();
    const text = query.trim(); if (!text || loading) return;
    const activeSession = sessionId || createSessionId(); setSessionId(activeSession); window.localStorage.setItem(SESSION_KEY, activeSession);
    setMessages((current) => [...current, { id: `${Date.now()}-user`, role: "user", content: text }]); setQuery(""); setLoading(true); setError("");
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, sessionId: activeSession }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "The research agent could not respond.");
      setMessages((current) => [...current, { id: `${Date.now()}-assistant`, role: "assistant", content: data.response }]);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to reach the research agent right now."); } finally { setLoading(false); }
  };

  const reset = () => { const next = createSessionId(); setSessionId(next); window.localStorage.setItem(SESSION_KEY, next); setMessages([welcome]); setQuery(""); setError(""); setView("research"); };
  const latestResponse = [...messages].reverse().find((message) => message.role === "assistant" && message.id !== "welcome");
  const opportunities = latestResponse ? parseOpportunities(latestResponse.content) : [];
  const toggleSaved = (opportunity: Opportunity) => setSaved((items) => items.some((item) => item.id === opportunity.id) ? items.filter((item) => item.id !== opportunity.id) : [...items, opportunity]);

  return <main className="app-shell"><aside className="sidebar"><div className="brand-mark">K</div><div className="brand-name">Kindlepath<br /><span>Grant Intelligence</span></div><nav><button className={view === "research" ? "nav-active" : ""} onClick={() => setView("research")}>New research <span>⌘</span></button><button className={view === "saved" ? "nav-active" : ""} onClick={() => setView("saved")}>Saved opportunities <span>{saved.length}</span></button></nav><div className="sidebar-note"><strong>Research standard</strong><p>Active opportunities are prioritized. Every field comes from the agent.</p></div></aside>
    <section className="workspace"><header className="topbar"><div><p className="kicker">Opportunity intelligence / 01</p><h1>Find funding worth pursuing.</h1></div><button className="new-button" onClick={reset}>+ New search</button></header>
      {view === "saved" ? <section className="saved-view"><div className="section-heading"><div><p className="kicker">Your shortlist</p><h2>Saved opportunities</h2></div><span>{saved.length} saved</span></div>{saved.length ? <div className="opportunity-grid">{saved.map((item) => <OpportunityCard key={item.id} opportunity={item} saved onToggle={() => toggleSaved(item)} />)}</div> : <div className="empty-state"><span className="empty-icon">+</span><h3>Your shortlist is empty</h3><p>Save promising opportunities from your research results to keep them close.</p></div>}</section> : <><section className="hero-panel"><div><p className="kicker light">Kindlepath Grant Intelligence</p><h2>Find funding and opportunities worth pursuing.</h2><p>AI-powered intelligence for discovering grants, sponsorships, hackathons, events, partnerships and funding opportunities.</p></div><div className="hero-stamp">OPEN<br /><span>OPPORTUNITIES</span></div></section><section className="search-zone"><div className="section-heading"><div><p className="kicker">Start a research brief</p><h2>What should we find?</h2></div><span className="live-dot">Agent ready</span></div><form onSubmit={ask} className="search-box"><textarea value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void ask(); } }} placeholder="Ask the Grant Intelligence Agent..." rows={3} aria-label="Research question" /><button type="submit" disabled={loading || !query.trim()}>{loading ? "Researching..." : "Find opportunities"} <span>→</span></button></form><div className="category-row">{categories.map((category) => <button key={category} onClick={() => setQuery(`Find currently open ${category.toLowerCase()} opportunities relevant to KindlePath.`)}>{category}</button>)}</div><div className="examples"><span>Try asking</span>{examples.map((example) => <button key={example} onClick={() => setQuery(example)}>{example}</button>)}</div></section>
        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError("")}>Dismiss</button></div>}
        <section className="results-area"><div className="section-heading"><div><p className="kicker">Research output</p><h2>{opportunities.length ? "Active opportunities" : "Conversation"}</h2></div>{opportunities.length > 0 && <span>{opportunities.length} signals found</span>}</div>{opportunities.length > 0 && <div className="opportunity-grid">{opportunities.map((item) => <OpportunityCard key={item.id} opportunity={item} saved={saved.some((savedItem) => savedItem.id === item.id)} onToggle={() => toggleSaved(item)} />)}</div>}<div className="conversation">{messages.map((message) => <div className={`message ${message.role}`} key={message.id}><span className="message-label">{message.role === "assistant" ? "KGI / Agent" : "You"}</span>{message.role === "assistant" ? <MarkdownResponse content={message.content} /> : <p>{message.content}</p>}</div>)}{loading && <div className="message assistant"><span className="message-label">KGI / Agent</span><p className="thinking">Researching opportunities <i /> <i /> <i /></p></div>}</div></section></>}
    </section></main>;
}
