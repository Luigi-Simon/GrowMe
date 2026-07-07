export type KPIs = { cash: number; revenue: number; market_share: number; sentiment: number };

export type Agent = {
  id: string;
  role: "customer" | "competitor" | "market";
  name: string;
  persona: string;
  goals: string;
  memory_summary: string;
};

export type Round = {
  round_number: number;
  decision: string;
  checkpoint_id: string;
  kpis: KPIs;
  summary: string;
  actions: { agent_id: string; action: string; reasoning: string }[];
};

export type Timeline = {
  id: string;
  label: string;
  parent_timeline_id: string | null;
  forked_at_round: number | null;
  rounds: Round[];
};

export type Tree = {
  simulation: { id: string; name: string; agents: Agent[] };
  timelines: Timeline[];
};

export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
