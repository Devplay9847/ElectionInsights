import { useState, useEffect, useRef, useCallback } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
         ResponsiveContainer, CartesianGrid, AreaChart, Area, Legend } from "recharts";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";

// ─── Design tokens – Atmanirbhar Bharat ──────────────────────────────────────
const AB = {
  saffron : "#FF9933",
  saffronD: "#e07800",
  green   : "#138808",
  greenL  : "#22c55e",
  navy    : "#0A1628",
  navyM   : "#112240",
  chakra  : "#06038D",
  cream   : "#FFFBF0",
  gold    : "#D4A017",
  white   : "#FFFFFF",
};

// ─── Real Data ────────────────────────────────────────────────────────────────
const STATE_TURNOUT = [
  { state:"Andhra Pradesh",    short:"AP", turnout:79.8, seats:25 },
  { state:"Arunachal Pradesh", short:"AR", turnout:82.5, seats:2  },
  { state:"Assam",             short:"AS", turnout:78.5, seats:14 },
  { state:"Bihar",             short:"BR", turnout:57.8, seats:40 },
  { state:"Chhattisgarh",      short:"CG", turnout:72.8, seats:11 },
  { state:"Goa",               short:"GA", turnout:75.9, seats:2  },
  { state:"Gujarat",           short:"GJ", turnout:59.5, seats:26 },
  { state:"Haryana",           short:"HR", turnout:64.0, seats:10 },
  { state:"Himachal Pradesh",  short:"HP", turnout:72.0, seats:4  },
  { state:"Jharkhand",         short:"JH", turnout:67.6, seats:14 },
  { state:"Karnataka",         short:"KA", turnout:69.7, seats:28 },
  { state:"Kerala",            short:"KL", turnout:71.3, seats:20 },
  { state:"Madhya Pradesh",    short:"MP", turnout:72.9, seats:29 },
  { state:"Maharashtra",       short:"MH", turnout:61.0, seats:48 },
  { state:"Manipur",           short:"MN", turnout:76.8, seats:2  },
  { state:"Meghalaya",         short:"ML", turnout:71.0, seats:2  },
  { state:"Mizoram",           short:"MZ", turnout:57.4, seats:1  },
  { state:"Nagaland",          short:"NL", turnout:55.2, seats:1  },
  { state:"Odisha",            short:"OD", turnout:73.5, seats:21 },
  { state:"Punjab",            short:"PB", turnout:61.5, seats:13 },
  { state:"Rajasthan",         short:"RJ", turnout:60.5, seats:25 },
  { state:"Sikkim",            short:"SK", turnout:79.8, seats:1  },
  { state:"Tamil Nadu",        short:"TN", turnout:69.7, seats:39 },
  { state:"Telangana",         short:"TG", turnout:64.7, seats:17 },
  { state:"Tripura",           short:"TR", turnout:82.3, seats:2  },
  { state:"Uttar Pradesh",     short:"UP", turnout:57.5, seats:80 },
  { state:"Uttarakhand",       short:"UK", turnout:61.8, seats:5  },
  { state:"West Bengal",       short:"WB", turnout:76.2, seats:42 },
  { state:"Delhi",             short:"DL", turnout:58.7, seats:7  },
  { state:"Jammu & Kashmir",   short:"JK", turnout:58.6, seats:5  },
];

// NDA / INDIA / Regional seats per state – Lok Sabha 2024
const STATE_SEATS = {
  AP:{ nda:21, india:4,  reg:0,  note:"TDP-NDA swept 21/25 seats",           highlight:"NDA Dominates" },
  AR:{ nda:2,  india:0,  reg:0,  note:"BJP won both seats",                   highlight:"BJP Sweep"     },
  AS:{ nda:11, india:3,  reg:0,  note:"BJP+AGP won 11/14 seats",              highlight:"NDA Stronghold"},
  BR:{ nda:30, india:10, reg:0,  note:"JD(U)+BJP coalition dominated",        highlight:"NDA Coalition" },
  CG:{ nda:10, india:1,  reg:0,  note:"BJP won 10 of 11 seats",               highlight:"BJP Near Sweep"},
  GA:{ nda:1,  india:1,  reg:0,  note:"Perfect 1-1 split",                    highlight:"Split Verdict" },
  GJ:{ nda:26, india:0,  reg:0,  note:"BJP won all 26 seats – PM's home state",highlight:"BJP Clean Sweep"},
  HR:{ nda:5,  india:5,  reg:0,  note:"Perfect 5-5 tie between NDA & INDIA",  highlight:"Perfect Tie!"  },
  HP:{ nda:4,  india:0,  reg:0,  note:"BJP won all 4 seats",                  highlight:"BJP Sweep"     },
  JH:{ nda:8,  india:6,  reg:0,  note:"NDA 8 vs INDIA 6 – close contest",     highlight:"Tight Contest" },
  KA:{ nda:17, india:9,  reg:2,  note:"BJP won 17 despite INC state government",highlight:"NDA Holds"   },
  KL:{ nda:0,  india:18, reg:2,  note:"INC-UDF swept 18 of 20 seats",         highlight:"INC Stronghold"},
  MP:{ nda:29, india:0,  reg:0,  note:"BJP won all 29 seats – complete sweep", highlight:"BJP Clean Sweep"},
  MH:{ nda:17, india:30, reg:1,  note:"INDIA alliance major upset – won 30/48",highlight:"INDIA Upset!"  },
  MN:{ nda:2,  india:0,  reg:0,  note:"BJP won both seats",                   highlight:"NDA Wins"      },
  ML:{ nda:1,  india:1,  reg:0,  note:"1 each – NPP(NDA) and INC",            highlight:"Split"         },
  MZ:{ nda:0,  india:0,  reg:1,  note:"Local party ZPM won the only seat",    highlight:"Regional Win"  },
  NL:{ nda:1,  india:0,  reg:0,  note:"NDPP (NDA ally) won",                  highlight:"NDA Ally"      },
  OD:{ nda:20, india:1,  reg:0,  note:"BJP ended BJD era, won 20/21 seats",   highlight:"Historic Sweep"},
  PB:{ nda:2,  india:7,  reg:4,  note:"INC 7, AAP 3 – opposition dominated",  highlight:"INDIA + AAP"   },
  RJ:{ nda:14, india:11, reg:0,  note:"BJP 14, INC 11 – tightest in decades", highlight:"Close Contest" },
  SK:{ nda:0,  india:0,  reg:1,  note:"Ruling SKM won the only seat",         highlight:"Regional Win"  },
  TN:{ nda:0,  india:39, reg:0,  note:"DMK-INC swept all 39 seats",           highlight:"INDIA Sweep!"  },
  TG:{ nda:8,  india:9,  reg:0,  note:"BRS collapsed; seats split BJP-INC",   highlight:"INDIA Edges"   },
  TR:{ nda:2,  india:0,  reg:0,  note:"BJP won both seats",                   highlight:"BJP Wins"      },
  UP:{ nda:36, india:43, reg:1,  note:"SP+INC won 43/80 – biggest 2024 upset",highlight:"🔥 Biggest Upset"},
  UK:{ nda:5,  india:0,  reg:0,  note:"BJP won all 5 seats",                  highlight:"BJP Sweep"     },
  WB:{ nda:12, india:29, reg:1,  note:"AITC won 29/42 seats – Mamata rules",  highlight:"AITC Dominates"},
  DL:{ nda:7,  india:0,  reg:0,  note:"BJP won all 7 Delhi seats",            highlight:"BJP Sweep"     },
  JK:{ nda:2,  india:2,  reg:1,  note:"NC-2, BJP-2, Independent-1",           highlight:"Three-Way Split"},
};

const GEO_FIX = {
  "Orissa":"Odisha","Uttaranchal":"Uttarakhand",
  "NCT of Delhi":"Delhi","Jammu and Kashmir":"Jammu & Kashmir",
};

const HISTORICAL = [
  {y:"1984",t:63.6},{y:"1989",t:61.9},{y:"1991",t:55.9},{y:"1996",t:57.9},
  {y:"1998",t:61.9},{y:"1999",t:59.9},{y:"2004",t:58.1},{y:"2009",t:58.2},
  {y:"2014",t:66.4},{y:"2019",t:67.4},{y:"2024",t:64.2},
];

const ELECTIONS = [
  { id:1, name:"2024", full:"Lok Sabha 2024", date:"Apr–Jun 2024",
    totalVoters:968800000, votesCast:622387000, totalSeats:543,
    candidates:[
      {name:"BJP",  party:"BJP",  votes:235800000, seats:240, color:"#FF9933"},
      {name:"INC",  party:"INC",  votes:136700000, seats:99,  color:"#138808"},
      {name:"SP",   party:"SP",   votes:45000000,  seats:37,  color:"#E31E24"},
      {name:"AITC", party:"AITC", votes:48100000,  seats:29,  color:"#1C6EB4"},
      {name:"Others",party:"Others",votes:156787000,seats:138,color:"#94a3b8"},
    ],
    byAge:[
      {g:"18-19",t:45.2},{g:"20-29",t:52.1},{g:"30-39",t:63.4},
      {g:"40-49",t:68.7},{g:"50-59",t:72.3},{g:"60+",t:69.8},
    ],
  },
  { id:2, name:"2019", full:"Lok Sabha 2019", date:"Apr–May 2019",
    totalVoters:911900000, votesCast:614541000, totalSeats:543,
    candidates:[
      {name:"BJP",  party:"BJP",  votes:229076000, seats:303, color:"#FF9933"},
      {name:"INC",  party:"INC",  votes:119495000, seats:52,  color:"#138808"},
      {name:"DMK",  party:"DMK",  votes:23645000,  seats:23,  color:"#a855f7"},
      {name:"AITC", party:"AITC", votes:45600000,  seats:22,  color:"#1C6EB4"},
      {name:"Others",party:"Others",votes:196725000,seats:143,color:"#94a3b8"},
    ],
    byAge:[
      {g:"18-19",t:42.1},{g:"20-29",t:54.3},{g:"30-39",t:65.2},
      {g:"40-49",t:70.1},{g:"50-59",t:73.8},{g:"60+",t:71.2},
    ],
  },
  { id:3, name:"2014", full:"Lok Sabha 2014", date:"Apr–May 2014",
    totalVoters:834100000, votesCast:553749000, totalSeats:543,
    candidates:[
      {name:"BJP",  party:"BJP",  votes:171657000, seats:282, color:"#FF9933"},
      {name:"INC",  party:"INC",  votes:107009000, seats:44,  color:"#138808"},
      {name:"AITC", party:"AITC", votes:39292000,  seats:34,  color:"#1C6EB4"},
      {name:"SP",   party:"SP",   votes:22235000,  seats:5,   color:"#E31E24"},
      {name:"Others",party:"Others",votes:213556000,seats:178,color:"#94a3b8"},
    ],
    byAge:[
      {g:"18-19",t:38.5},{g:"20-29",t:51.2},{g:"30-39",t:62.8},
      {g:"40-49",t:67.3},{g:"50-59",t:70.5},{g:"60+",t:68.1},
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const cr  = n => (n/10000000).toFixed(1)+" Cr";
const pct = (a,b) => ((a/b)*100).toFixed(1)+"%";

function tColor(t) {
  if (t>=80) return "#059669"; if (t>=75) return "#10b981";
  if (t>=70) return "#84cc16"; if (t>=65) return "#f59e0b";
  if (t>=60) return "#f97316"; return "#ef4444";
}
function tLabel(t) {
  if (t>=80) return "Excellent"; if (t>=75) return "Very High";
  if (t>=70) return "High";      if (t>=65) return "Moderate";
  if (t>=60) return "Below Avg"; return "Critical";
}
function partyColor(short) {
  const ss = STATE_SEATS[short];
  if (!ss) return "#94a3b8";
  if (ss.reg > ss.nda && ss.reg > ss.india) return "#7c3aed";
  if (ss.india > ss.nda) return "#138808";
  return "#FF9933";
}

function getGeoName(p) { return p.NAME_1||p.ST_NM||p.NAME||p.name||p.State||""; }
function matchState(p) {
  const raw = getGeoName(p);
  const can = GEO_FIX[raw]??raw;
  return STATE_TURNOUT.find(s=>s.state.toLowerCase()===can.toLowerCase()||s.state.toLowerCase()===raw.toLowerCase())||null;
}

// ─── Smart AI (local, no API) ─────────────────────────────────────────────────
function smartAI(input, el, selectedState) {
  const q = input.toLowerCase().trim();
  const tv = el.candidates.reduce((a,c)=>a+c.votes,0);
  const bjp = el.candidates.find(c=>c.party==="BJP");
  const inc = el.candidates.find(c=>c.party==="INC");
  const tp  = ((el.votesCast/el.totalVoters)*100).toFixed(1);

  if (/(hello|hi |hey|namaste|jai hind|vanakkam)/.test(q))
    return `**Jai Hind! 🇮🇳 Bharat Mata Ki Jai!**\n\nI'm your Indian Election Intelligence Assistant powered by real Lok Sabha data.\n\nCurrently showing **${el.full}**${selectedState?` — filtered to **${selectedState.state}**`:""}.\n\nAsk me about: turnout by state, BJP vs INC, South India, youth voters, 2019 vs 2024, election history, and more!`;

  // State-specific question
  if (selectedState) {
    const ss = STATE_SEATS[selectedState.short];
    if (/(this state|here|selected|current state|about this)/.test(q)||q.length<20) {
      return `**${selectedState.state} — Lok Sabha 2024**\n\n🗳️ Turnout: **${selectedState.turnout}%** (National avg: 64.2%)\n🏛️ Lok Sabha seats: **${selectedState.seats}**\n\n${ss?`📊 Results:\n• NDA: **${ss.nda} seats**\n• INDIA alliance: **${ss.india} seats**\n• Regional/Others: **${ss.reg} seats**\n\n📝 ${ss.note}\n🏆 **${ss.highlight}**`:"Data not available for this region."}\n\nThe turnout here is **${(selectedState.turnout - 64.2).toFixed(1)}%** ${selectedState.turnout>64.2?"above":"below"} the national average.`;
    }
  }

  if (/(turnout|participation|voted|voting %)/.test(q)) {
    if (/(state|where|which|highest|lowest|most|least|rank|top|bottom)/.test(q)) {
      const top=STATE_TURNOUT.sort((a,b)=>b.turnout-a.turnout);
      return `**State Turnout Rankings — Lok Sabha 2024**\n\n🥇 ${top[0].state}: **${top[0].turnout}%**\n🥈 ${top[1].state}: **${top[1].turnout}%**\n🥉 ${top[2].state}: **${top[2].turnout}%**\n\n⬇️ Lowest:\n• ${top[top.length-1].state}: **${top[top.length-1].turnout}%**\n• ${top[top.length-2].state}: **${top[top.length-2].turnout}%**\n• ${top[top.length-3].state}: **${top[top.length-3].turnout}%**\n\nGap between best and worst: **${(top[0].turnout-top[top.length-1].turnout).toFixed(1)}pp** — a massive democratic divide.`;
    }
    if (/(youth|young|18|19|age|college|student)/.test(q))
      return `**Youth Voter Turnout — ${el.full}**\n\n${el.byAge.map(a=>`• **${a.g} yrs**: ${a.t}% ${a.t<55?"🔴":a.t<65?"🟡":"🟢"}`).join("\n")}\n\nThe gap between youngest (${el.byAge[0].t}%) and peak (${Math.max(...el.byAge.map(a=>a.t))}%) voters is enormous.\n\n💡 If 18-29 year olds voted at the 50-59 rate, **~8 crore extra votes** would enter — enough to swing **150+ seats**. India's 35-crore under-35 voters are massively under-represented.`;
    return `**${el.full} Voter Turnout: ${tp}%**\n\n📊 Votes cast: **${cr(el.votesCast)}** of **${cr(el.totalVoters)}** registered voters\n😔 Did NOT vote: **${cr(el.totalVoters-el.votesCast)}** — more than USA's entire population!\n\nBest modern turnout: **67.4% (2019)**. The 2014 wave brought turnout from a decade-long 58% plateau to 66%+. States like UP (57.5%), Bihar (57.8%), Gujarat (59.5%) pull the national average down significantly.`;
  }

  if (/(bjp|bharatiya janata|modi|narendra|nda)/.test(q))
    return `**BJP / NDA — ${el.full}**\n\n🪷 Seats: **${bjp.seats} / 543**\n🗳️ Votes: **${cr(bjp.votes)}** (${pct(bjp.votes,tv)} vote share)\n\n${el.id===1?`⚡ Down from 303 in 2019 — lost outright majority, forced into NDA coalition dependence. Key losses: UP (-27 seats vs 2019 target). Yet still single largest party by miles.`:el.id===2?`⚡ **303 seats** — BJP's best ever result. Comfortable 2nd-term majority, Modi wave at its peak.`:`⚡ **282 seats** — First single-party majority in 30 years, ended the coalition era since 1989.`}\n\n🗺️ Strongest regions: Central India (64%), North India (58%), West India (52%)`;

  if (/(inc|congress|rahul|gandhi|opposition|india alliance)/.test(q))
    return `**INC / INDIA Alliance — ${el.full}**\n\n✋ INC Seats: **${inc.seats} / 543**\n🗳️ INC Votes: **${cr(inc.votes)}** (${pct(inc.votes,tv)} vote share)\n\n${el.id===1?`📈 Near-**doubled** from 52 seats (2019) — biggest single-election INC recovery in decades. INDIA alliance strategy + Rahul Gandhi's Bharat Jodo Yatra credited. Key wins: UP, Maharashtra, Rajasthan.\nFull INDIA alliance total: ~234 seats.`:el.id===2?`📉 52 seats — second straight disaster. Barely above threshold for official opposition leader. Party in deep crisis.`:`📉 **44 seats** — INC's worst ever. Lost official opposition status. Single-party era of Congress ended.`}`;

  if (/(south|tamil|kerala|karnataka|andhra|telangana|dmk|dravidian)/.test(q)) {
    const s=STATE_TURNOUT.filter(x=>["AP","TG","KA","KL","TN"].includes(x.short));
    return `**South India — Lok Sabha 2024**\n\n🗺️ 5 states · ${s.reduce((a,x)=>a+x.seats,0)} seats · Avg turnout: **${(s.reduce((a,x)=>a+x.turnout,0)/s.length).toFixed(1)}%**\n\n${s.map(x=>`• ${x.state}: ${x.turnout}% · ${STATE_SEATS[x.short]?.highlight||"—"}`).join("\n")}\n\nBJP won only **~18%** of South Indian seats in 2024. DMK, YSRCP/TDP, Left, JD(S) and INC-UDF dominate. Strong regional identity, language pride, and Dravidian politics create a unique ecosystem. Andhra Pradesh's dramatic swing to TDP-NDA was 2024's southern story.`;
  }

  if (/(north|up|uttar|hindi belt|hindi heartland|cow belt)/.test(q)) {
    const s=STATE_TURNOUT.filter(x=>["UP","BR","RJ","HR","DL"].includes(x.short));
    return `**North India / Hindi Belt — Lok Sabha 2024**\n\n${s.map(x=>`• ${x.state}: ${x.turnout}% · ${STATE_SEATS[x.short]?.highlight||"—"}`).join("\n")}\n\n⚡ **UP was 2024's biggest story** — SP+INC won 43 of 80 seats, a shock defeat for BJP in its most important state. If UP had gone the other way, BJP would have sailed to 300+.\n\nNorth India's low turnout (avg ~61%) is India's biggest democratic challenge — these states hold 170+ Lok Sabha seats.`;
  }

  if (/(2019.*2024|2024.*2019|compare|vs|versus|change|swing|shift)/.test(q))
    return `**2019 → 2024 Key Changes**\n\n| Party | 2019 | 2024 | Change |\n|---|---|---|---|\n| BJP | 303 | 240 | **−63** |\n| INC | 52 | 99 | **+47** |\n| SP | 5 | 37 | **+32** |\n| AITC | 22 | 29 | **+7** |\n\n📊 National turnout: 67.4% → 64.2% (slight dip)\n🗳️ Total votes: 61.4 Cr → 62.2 Cr (more voters, lower %)\n\n**Key drivers of change:** INDIA alliance formation, SP surge in UP, Rahul's Bharat Jodo Yatra, anti-incumbency in pockets. BJP lost majority but remains dominant party.`;

  if (/(history|historical|1984|decade|trend|past|all election)/.test(q))
    return `**Lok Sabha Turnout History (1984–2024)**\n\n• 1984 (Sympathy wave): **63.6%**\n• 1991 (Crisis year): **55.9%** — lowest ever\n• 2004 (Vajpayee defeat): **58.1%**\n• 2009 (Congress return): **58.2%**\n• 2014 (Modi wave 🚀): **66.4%** — massive jump\n• 2019 (Pulwama boost): **67.4%** — highest modern\n• 2024: **64.2%** — slight dip\n\nThe plateau-break in 2014 was transformative — millions of lapsed voters re-engaged. Sustaining 66%+ remains India's democratic goal.`;

  if (/(margin|close|won by|48 vote|narrow|tight|by how much)/.test(q))
    return `**India's Closest Elections**\n\n🔴 **Tripura East 1987** — won by **48 votes** (tightest Lok Sabha seat ever)\n🔴 **Multiple UP seats 2024** — several under 1,000-vote margins\n🔴 Bahraich 2019 — ~1,200 vote margin\n\n💡 Key math: In FPTP, you only need to beat 2nd place — not get 50%. A 32% vote share can win a 3-way contest. In large states like UP, a 5% turnout swing across 80 constituencies = 40+ lakh new votes = potentially 20–30 seat swings.`;

  if (/(women|female|gender|mahila)/.test(q))
    return `**Women Voters in India 🗳️**\n\n• ~47 crore female registered voters in 2024\n• Women's turnout **nearly matched men** in 2024 — a historic first\n• States where women **outvoted men**: Kerala, Rajasthan, West Bengal, Chhattisgarh\n\nPolitical impact: "Women's welfare" schemes (free LPG, toilets, cash transfers, self-help groups) are now central to every party's manifesto. Women voters are India's most decisive emerging electoral bloc.`;

  if (/(northeast|assam|manipur|nagaland|tripura|arunachal|mizoram|meghalaya|sikkim)/.test(q)) {
    const s=STATE_TURNOUT.filter(x=>["AR","AS","MN","ML","MZ","NL","TR","SK"].includes(x.short));
    return `**Northeast India — Lok Sabha 2024**\n\n${s.map(x=>`• ${x.state}: **${x.turnout}%** (${x.seats} seat${x.seats>1?"s":""})`).join("\n")}\n\nAvg turnout: **${(s.reduce((a,x)=>a+x.turnout,0)/s.length).toFixed(1)}%** — among India's highest!\n\nThe Northeast punches above its weight democratically. BJP has transformed this once-Congress region since 2014, winning most NDA-allied parties. Arunachal Pradesh (82.5%) and Tripura (82.3%) lead the nation.`;
  }

  if (/(atmanirbhar|make in india|digital india|vocal for local|bharat)/.test(q))
    return `**Atmanirbhar Bharat & Democracy 🇮🇳**\n\nAtmanirbhar Bharat (Self-Reliant India) is not just economic — it starts with democratic self-reliance. A strong democracy means:\n\n• **Every citizen votes** — 96.88 crore registered voters\n• **Every vote counts** — FPTP means margins matter enormously\n• **Informed electorate** — understanding data, not just rhetoric\n\nIn 2024, **34.64 crore people did NOT vote**. If even half of them voted, it would be the largest democratic participation surge in history. That is the real Atmanirbhar India.`;

  // Default
  return `**${el.full} Quick Facts**\n\n🏆 Largest party: **BJP ${bjp.seats} seats** (${pct(bjp.votes,tv)} votes)\n📊 Turnout: **${tp}%** · Votes: **${cr(el.votesCast)}**\n🏛️ Total seats: **543** (majority: 272)\n🗺️ National avg turnout: **64.2%**\n\n${selectedState?`You're viewing **${selectedState.state}** (${selectedState.turnout}% turnout, ${selectedState.seats} seats).\n\n`:""}Try asking:\n• "Which state voted most?"\n• "BJP vs INC 2024"\n• "Youth voter problem"\n• "2019 vs 2024 change"\n• "South India trends"`;
}

// ─── Ashoka Chakra SVG ────────────────────────────────────────────────────────
function Chakra({ size=36, color=AB.chakra, opacity=1 }) {
  const r = size/2, cx=r, cy=r;
  const spokes = Array.from({length:24},(_,i)=>{
    const a=(i*15-90)*(Math.PI/180);
    return <line key={i} x1={cx+r*0.18*Math.cos(a)} y1={cy+r*0.18*Math.sin(a)}
                         x2={cx+r*0.44*Math.cos(a)} y2={cy+r*0.44*Math.sin(a)}
                         stroke={color} strokeWidth={r*0.055}/>;
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{opacity}}>
      <circle cx={cx} cy={cy} r={r*0.48} fill="none" stroke={color} strokeWidth={r*0.07}/>
      <circle cx={cx} cy={cy} r={r*0.12} fill={color}/>
      {spokes}
    </svg>
  );
}

// ─── Map interaction controller ───────────────────────────────────────────────
function MapController({ onReady }) {
  const map = useMap();
  useEffect(()=>{
    onReady({
      flyToBounds:(bounds)=>map.flyToBounds(bounds,{padding:[28,28],duration:1.2,maxZoom:8}),
      reset:()=>map.flyTo([22.5,80],5,{duration:1.5}),
    });
  },[map,onReady]);
  return null;
}

// ─── India Live Map ───────────────────────────────────────────────────────────
function IndiaMap({ filter, selectedShort, onStateClick, onMapReady }) {
  const [geo, setGeo]     = useState(null);
  const [loading, setLd]  = useState(true);
  const [err, setErr]     = useState(false);
  const layerRef          = useRef(null);
  const selectedLayerRef  = useRef(null);

  useEffect(()=>{
    let alive=true;
    (async()=>{
      for(const url of [
        "https://raw.githubusercontent.com/geohacker/india/master/state/india.geojson",
        "https://raw.githubusercontent.com/Subhash9325/GeoJson-Data-of-Indian-States/master/Indian_States",
      ]){
        try{
          const r=await fetch(url);
          if(!r.ok) continue;
          const d=await r.json();
          if(alive){setGeo(d);setLd(false);return;}
        }catch(_){}
      }
      if(alive){setErr(true);setLd(false);}
    })();
    return()=>{alive=false;};
  },[]);

  const styleF = useCallback((feature)=>{
    const sd=matchState(feature.properties);
    if(!sd) return {fillColor:"#d1d5db",weight:1,color:"#fff",fillOpacity:0.7};
    const isSelected = sd.short===selectedShort;
    const fill = filter==="party" ? partyColor(sd.short) : tColor(sd.turnout);
    return {
      fillColor: fill, fillOpacity: isSelected?1:0.82,
      weight: isSelected?3:1, color: isSelected?AB.gold:"#fff",
    };
  },[filter,selectedShort]);

  const onEach = useCallback((feature,layer)=>{
    const sd=matchState(feature.properties);
    const nm=getGeoName(feature.properties);
    const ss=sd?STATE_SEATS[sd.short]:null;

    layer.on({
      mouseover(e){
        if(sd?.short!==selectedShort)
          e.target.setStyle({weight:2.5,color:AB.gold,fillOpacity:1});
        e.target.bringToFront();
      },
      mouseout(e){
        if(sd?.short!==selectedShort && layerRef.current)
          layerRef.current.resetStyle(e.target);
      },
      click(e){
        if(!sd) return;
        // reset previous selection
        if(selectedLayerRef.current && layerRef.current)
          layerRef.current.resetStyle(selectedLayerRef.current);
        selectedLayerRef.current=e.target;
        onStateClick(sd, e.target.getBounds());
      },
    });

    const tipHtml = sd?`
      <div style="font-family:system-ui;min-width:175px;padding:2px 0">
        <div style="font-weight:900;font-size:15px;color:#0A1628;border-bottom:2px solid ${AB.saffron};padding-bottom:6px;margin-bottom:8px">${nm}</div>
        <div style="font-size:26px;font-weight:900;color:${tColor(sd.turnout)};line-height:1">${sd.turnout}%</div>
        <div style="font-size:11px;color:#64748b;margin:2px 0 8px">voter turnout · ${sd.seats} seats</div>
        ${ss?`<div style="font-size:12px;color:#0A1628;font-weight:700;background:#FFF8EE;padding:4px 8px;border-radius:6px;border-left:3px solid ${AB.saffron}">${ss.highlight}</div>`:""}
        <div style="margin-top:8px;height:5px;background:#e2e8f0;border-radius:99px">
          <div style="width:${sd.turnout}%;height:100%;background:${tColor(sd.turnout)};border-radius:99px"></div>
        </div>
        <div style="font-size:10px;color:#94a3b8;margin-top:4px">Click to zoom in</div>
      </div>`:`<strong>${nm}</strong>`;
    layer.bindTooltip(tipHtml,{sticky:true,opacity:1,className:"ab-tip"});
  },[selectedShort,onStateClick]);

  if(loading) return(
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      background:`linear-gradient(135deg,${AB.cream},#fff)`,gap:16}}>
      <Chakra size={60} color={AB.saffron} opacity={0.7}/>
      <div style={{fontSize:14,color:AB.saffronD,fontWeight:600}}>Loading Bharat Map…</div>
    </div>
  );
  if(err) return(
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      background:"#fef2f2",gap:8}}>
      <div style={{fontSize:40}}>⚠️</div>
      <div style={{fontWeight:700,color:"#991b1b"}}>Map could not load</div>
      <div style={{fontSize:13,color:"#b91c1c"}}>Check internet connection</div>
    </div>
  );

  return(
    <div style={{flex:1,position:"relative"}}>
      <MapContainer center={[22,80]} zoom={5} style={{height:"100%",width:"100%"}}
        scrollWheelZoom zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
          subdomains="abcd" maxZoom={18}
          attribution='&copy;<a href="https://carto.com/">CARTO</a>'/>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png"
          subdomains="abcd" maxZoom={18} pane="shadowPane"/>
        {geo && <GeoJSON key={`${filter}-${selectedShort}`} ref={layerRef}
          data={geo} style={styleF} onEachFeature={onEach}/>}
        <MapController onReady={onMapReady}/>
      </MapContainer>
    </div>
  );
}

// ─── Stat pill ────────────────────────────────────────────────────────────────
function Pill({label,value,color}){
  return(
    <div style={{background:AB.cream,border:`1px solid ${color}22`,borderLeft:`3px solid ${color}`,
      borderRadius:10,padding:"10px 14px"}}>
      <div style={{fontSize:9,fontWeight:800,textTransform:"uppercase",letterSpacing:"0.08em",
        color:"#94a3b8",marginBottom:3}}>{label}</div>
      <div style={{fontSize:20,fontWeight:900,color:AB.navy,lineHeight:1}}>{value}</div>
    </div>
  );
}

// ─── Custom recharts tooltip ──────────────────────────────────────────────────
function CTip({active,payload,label,unit=""}){
  if(!active||!payload?.length) return null;
  return(
    <div style={{background:AB.navy,color:"#fff",borderRadius:10,padding:"8px 14px",fontSize:12,
      boxShadow:"0 4px 20px rgba(0,0,0,0.25)"}}>
      <div style={{fontWeight:700,marginBottom:4}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:7,height:7,borderRadius:2,background:p.color||p.fill}}/>
          <span style={{color:"#94a3b8"}}>{p.name||p.dataKey}: </span>
          <strong>{p.value}{unit}</strong>
        </div>
      ))}
    </div>
  );
}

// ─── Data panel (right side) ─────────────────────────────────────────────────
function DataPanel({ election, selectedState, onReset, filter, onFilterChange, elIdx, onElChange }) {
  const tv   = election.candidates.reduce((a,c)=>a+c.votes,0);
  const tp   = ((election.votesCast/election.totalVoters)*100).toFixed(1);
  const ss   = selectedState ? STATE_SEATS[selectedState.short] : null;
  const nat  = 64.2;

  return(
    <div style={{width:"100%",height:"100%",overflowY:"auto",background:AB.cream,display:"flex",
      flexDirection:"column",gap:0,borderLeft:`2px solid ${AB.saffron}33`}}>

      {/* Panel header */}
      <div style={{background:AB.navy,padding:"14px 18px",position:"sticky",top:0,zIndex:10,
        borderBottom:`2px solid ${AB.saffron}`}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <Chakra size={24} color={AB.saffron}/>
            <div>
              <div style={{fontSize:13,fontWeight:800,color:"#fff"}}>
                {selectedState?selectedState.state:"भारत — India"}
              </div>
              <div style={{fontSize:10,color:"#64748b"}}>
                {selectedState?`${selectedState.seats} Lok Sabha seats · ${selectedState.turnout}% turnout`:`National Overview · ${election.full}`}
              </div>
            </div>
          </div>
          {selectedState&&(
            <button onClick={onReset} style={{background:"rgba(255,153,51,0.15)",color:AB.saffron,
              border:`1px solid ${AB.saffron}55`,borderRadius:8,padding:"5px 12px",fontSize:11,
              fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>
              🗺️ All India
            </button>
          )}
        </div>
        {/* Election + filter row */}
        <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
          {ELECTIONS.map((e,i)=>(
            <button key={e.id} onClick={()=>onElChange(i)} style={{
              background:elIdx===i?AB.saffron:"transparent",color:elIdx===i?AB.navy:"#94a3b8",
              border:`1px solid ${elIdx===i?AB.saffron:"#334155"}`,borderRadius:6,
              padding:"3px 10px",fontSize:11,fontWeight:700,cursor:"pointer"}}>
              {e.name}
            </button>
          ))}
          <div style={{flex:1}}/>
          {["turnout","party"].map(f=>(
            <button key={f} onClick={()=>onFilterChange(f)} style={{
              background:filter===f?AB.green:"transparent",color:filter===f?"#fff":"#94a3b8",
              border:`1px solid ${filter===f?AB.green:"#334155"}`,borderRadius:6,
              padding:"3px 10px",fontSize:11,fontWeight:700,cursor:"pointer",
              textTransform:"capitalize"}}>
              {f==="turnout"?"🎨 Turnout":"🏛️ Party"}
            </button>
          ))}
        </div>
      </div>

      <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:14}}>

        {/* ── STATE VIEW ── */}
        {selectedState && ss && (
          <>
            {/* Turnout vs national */}
            <div style={{background:"#fff",borderRadius:14,padding:"16px",border:`1px solid ${AB.saffron}33`,
              boxShadow:"0 2px 12px rgba(0,0,0,0.05)"}}>
              <div style={{fontSize:11,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",
                letterSpacing:"0.07em",marginBottom:8}}>Voter Turnout</div>
              <div style={{display:"flex",alignItems:"flex-end",gap:12,marginBottom:10}}>
                <div>
                  <div style={{fontSize:44,fontWeight:900,color:tColor(selectedState.turnout),lineHeight:1}}>
                    {selectedState.turnout}%
                  </div>
                  <div style={{fontSize:11,color:"#64748b",marginTop:2}}>{tLabel(selectedState.turnout)}</div>
                </div>
                <div style={{flex:1}}>
                  <div style={{marginBottom:6}}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#94a3b8",marginBottom:3}}>
                      <span>{selectedState.state}</span><span>{selectedState.turnout}%</span>
                    </div>
                    <div style={{height:7,background:"#f1f5f9",borderRadius:99}}>
                      <div style={{width:`${selectedState.turnout}%`,height:"100%",
                        background:tColor(selectedState.turnout),borderRadius:99}}/>
                    </div>
                  </div>
                  <div>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#94a3b8",marginBottom:3}}>
                      <span>National avg</span><span>{nat}%</span>
                    </div>
                    <div style={{height:7,background:"#f1f5f9",borderRadius:99}}>
                      <div style={{width:`${nat}%`,height:"100%",background:"#94a3b8",borderRadius:99}}/>
                    </div>
                  </div>
                </div>
              </div>
              <div style={{background:AB.cream,borderRadius:8,padding:"8px 12px",fontSize:12,
                color:selectedState.turnout>nat?AB.green:"#ef4444",fontWeight:700,
                border:`1px solid ${selectedState.turnout>nat?AB.green:"#ef4444"}22`}}>
                {selectedState.turnout>nat?"▲":"▼"} {Math.abs(selectedState.turnout-nat).toFixed(1)}% {selectedState.turnout>nat?"above":"below"} national average
              </div>
            </div>

            {/* Seat breakdown */}
            <div style={{background:"#fff",borderRadius:14,padding:"16px",border:"1px solid #f1f5f9",
              boxShadow:"0 2px 12px rgba(0,0,0,0.05)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",letterSpacing:"0.07em"}}>Seats Won</div>
                <div style={{background:"#FFF8EE",border:`1px solid ${AB.saffron}44`,borderRadius:6,
                  padding:"2px 8px",fontSize:11,fontWeight:800,color:AB.saffronD}}>{ss.highlight}</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:10}}>
                {[
                  {label:"NDA",value:ss.nda,color:AB.saffron},
                  {label:"INDIA",value:ss.india,color:AB.green},
                  {label:"Others",value:ss.reg,color:"#7c3aed"},
                ].map(x=>(
                  <div key={x.label} style={{textAlign:"center",background:`${x.color}11`,
                    borderRadius:10,padding:"10px 6px",border:`1px solid ${x.color}33`}}>
                    <div style={{fontSize:26,fontWeight:900,color:x.color}}>{x.value}</div>
                    <div style={{fontSize:10,color:"#64748b",marginTop:2,fontWeight:600}}>{x.label}</div>
                  </div>
                ))}
              </div>
              <div style={{height:10,borderRadius:99,overflow:"hidden",display:"flex"}}>
                {[{v:ss.nda,c:AB.saffron},{v:ss.india,c:AB.green},{v:ss.reg,c:"#7c3aed"}].map((x,i)=>(
                  x.v>0&&<div key={i} style={{flex:x.v,background:x.c,height:"100%"}}/>
                ))}
              </div>
              <div style={{fontSize:11,color:"#64748b",marginTop:8,lineHeight:1.6}}>{ss.note}</div>
            </div>

            {/* Mini comparison pill row */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <Pill label="Total Seats" value={selectedState.seats} color={AB.chakra}/>
              <Pill label="Election" value={election.name} color={AB.saffron}/>
              <Pill label="NDA Seats" value={ss.nda} color={AB.saffron}/>
              <Pill label="INDIA Seats" value={ss.india} color={AB.green}/>
            </div>

            {/* Top/Bottom context */}
            <div style={{background:"#fff",borderRadius:12,padding:"14px 16px",border:"1px solid #f1f5f9"}}>
              <div style={{fontSize:11,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",
                letterSpacing:"0.07em",marginBottom:10}}>How it compares</div>
              {[...STATE_TURNOUT].sort((a,b)=>b.turnout-a.turnout).map((s,i)=>{
                if(s.short!==selectedState.short) return null;
                return(
                  <div key={s.short} style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{fontSize:22,fontWeight:900,color:AB.saffron}}>#{i+1}</div>
                    <div style={{fontSize:13,color:"#374151"}}>
                      out of <strong>30</strong> states ranked by turnout
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ── NATIONAL VIEW ── */}
        {!selectedState && (
          <>
            {/* 4 stat pills */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <Pill label="Voter Turnout" value={`${tp}%`} color={AB.chakra}/>
              <Pill label="Votes Cast" value={cr(election.votesCast)} color={AB.saffron}/>
              <Pill label="Largest Party" value={election.candidates[0].name+" "+election.candidates[0].seats} color={AB.saffron}/>
              <Pill label="Total Seats" value={election.totalSeats} color={AB.green}/>
            </div>

            {/* Seat share donut */}
            <div style={{background:"#fff",borderRadius:14,padding:"14px 16px",border:"1px solid #f1f5f9",
              boxShadow:"0 2px 8px rgba(0,0,0,0.04)"}}>
              <div style={{fontSize:11,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",
                letterSpacing:"0.07em",marginBottom:2}}>Seat Distribution</div>
              <div style={{fontSize:10,color:"#94a3b8",marginBottom:8}}>{election.full}</div>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={election.candidates} dataKey="seats" nameKey="name"
                    cx="50%" cy="50%" outerRadius={65} innerRadius={32}
                    label={({name,percent})=>percent>0.07?`${name} ${(percent*100).toFixed(0)}%`:""} labelLine={false}>
                    {election.candidates.map((c,i)=><Cell key={i} fill={c.color}/>)}
                  </Pie>
                  <Tooltip content={<CTip unit=" seats"/>}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{display:"flex",flexWrap:"wrap",gap:"6px 14px",justifyContent:"center"}}>
                {election.candidates.map((c,i)=>(
                  <span key={i} style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:"#475569",fontWeight:500}}>
                    <span style={{width:8,height:8,borderRadius:2,background:c.color,display:"inline-block"}}/>
                    {c.party} <strong style={{color:AB.navy}}>({c.seats})</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Turnout by age */}
            <div style={{background:"#fff",borderRadius:14,padding:"14px 16px",border:"1px solid #f1f5f9",
              boxShadow:"0 2px 8px rgba(0,0,0,0.04)"}}>
              <div style={{fontSize:11,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",
                letterSpacing:"0.07em",marginBottom:2}}>Turnout by Age</div>
              <div style={{fontSize:10,color:"#94a3b8",marginBottom:8}}>Youth gap is India's biggest democratic challenge</div>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={election.byAge} margin={{top:0,right:0,left:-28,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
                  <XAxis dataKey="g" tick={{fontSize:10,fill:"#64748b"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:9,fill:"#94a3b8"}} unit="%" axisLine={false} tickLine={false}/>
                  <Tooltip content={<CTip unit="%"/>}/>
                  <Bar dataKey="t" name="Turnout" radius={[4,4,0,0]}>
                    {election.byAge.map((e,i)=>(
                      <Cell key={i} fill={e.t<55?"#ef4444":e.t<65?"#f97316":e.t<70?"#f59e0b":AB.green}/>
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Historical area */}
            <div style={{background:"#fff",borderRadius:14,padding:"14px 16px",border:"1px solid #f1f5f9",
              boxShadow:"0 2px 8px rgba(0,0,0,0.04)"}}>
              <div style={{fontSize:11,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",
                letterSpacing:"0.07em",marginBottom:2}}>Historical Turnout</div>
              <div style={{fontSize:10,color:"#94a3b8",marginBottom:8}}>Lok Sabha 1984 – 2024</div>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={HISTORICAL} margin={{top:0,right:8,left:-28,bottom:0}}>
                  <defs>
                    <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={AB.saffron} stopOpacity={0.35}/>
                      <stop offset="95%" stopColor={AB.saffron} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
                  <XAxis dataKey="y" tick={{fontSize:9,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:9,fill:"#94a3b8"}} unit="%" domain={[50,72]} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CTip unit="%"/>}/>
                  <Area type="monotone" dataKey="t" name="Turnout" stroke={AB.saffron} strokeWidth={2}
                    fill="url(#tg)" dot={{fill:AB.saffron,r:3,strokeWidth:1.5,stroke:"#fff"}}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Top 5 states quick list */}
            <div style={{background:"#fff",borderRadius:14,padding:"14px 16px",border:"1px solid #f1f5f9",
              boxShadow:"0 2px 8px rgba(0,0,0,0.04)"}}>
              <div style={{fontSize:11,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",
                letterSpacing:"0.07em",marginBottom:10}}>Top States by Turnout</div>
              {[...STATE_TURNOUT].sort((a,b)=>b.turnout-a.turnout).slice(0,6).map((s,i)=>(
                <div key={s.short} style={{display:"flex",alignItems:"center",gap:8,marginBottom:7}}>
                  <span style={{fontSize:11,fontWeight:800,color:"#94a3b8",width:16}}>{i+1}</span>
                  <span style={{flex:1,fontSize:12,color:AB.navy,fontWeight:i<3?700:400}}>{s.state}</span>
                  <div style={{width:60,height:5,background:"#f1f5f9",borderRadius:99}}>
                    <div style={{width:`${s.turnout}%`,height:"100%",background:tColor(s.turnout),borderRadius:99}}/>
                  </div>
                  <span style={{fontSize:12,fontWeight:800,color:tColor(s.turnout),width:38,textAlign:"right"}}>{s.turnout}%</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Legend */}
        <div style={{background:"#fff",borderRadius:12,padding:"12px 14px",border:"1px solid #f1f5f9"}}>
          <div style={{fontSize:10,fontWeight:800,color:AB.saffronD,textTransform:"uppercase",
            letterSpacing:"0.07em",marginBottom:8}}>
            Map Key — {filter==="turnout"?"Voter Turnout":"Party Performance"}
          </div>
          {filter==="turnout"?(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"4px 12px"}}>
              {[["≥80% Excellent","#059669"],["75–80% Very High","#10b981"],
                ["70–75% High","#84cc16"],["65–70% Moderate","#f59e0b"],
                ["60–65% Below Avg","#f97316"],["<60% Critical","#ef4444"]].map(([l,c])=>(
                <div key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:"#374151"}}>
                  <div style={{width:10,height:10,borderRadius:3,background:c,flexShrink:0}}/>
                  {l}
                </div>
              ))}
            </div>
          ):(
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {[[AB.saffron,"NDA Alliance dominant"],[AB.green,"INDIA Alliance dominant"],
                ["#7c3aed","Regional party dominant"]].map(([c,l])=>(
                <div key={l} style={{display:"flex",alignItems:"center",gap:6,fontSize:11,color:"#374151"}}>
                  <div style={{width:10,height:10,borderRadius:3,background:c}}/>
                  {l}
                </div>
              ))}
            </div>
          )}
          <div style={{fontSize:10,color:"#94a3b8",marginTop:8,paddingTop:8,borderTop:"1px solid #f1f5f9"}}>
            🖱️ Click any state to zoom in and see detailed results
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── AI Chat panel ────────────────────────────────────────────────────────────
function ChatPanel({ election, selectedState, onClose }) {
  const [msgs, setMsgs]   = useState([{role:"ai",text:`**Jai Hind! 🇮🇳**\n\nI'm your Lok Sabha AI analyst. I have complete data on 2014, 2019 & 2024 elections.\n\n${selectedState?`Currently viewing **${selectedState.state}** — ask me anything about it!`:"Click any state on the map, then ask me about it!"}`}]);
  const [inp, setInp]     = useState("");
  const [typing, setT]    = useState(false);
  const endRef            = useRef(null);

  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs]);

  const send = () => {
    if(!inp.trim()||typing) return;
    const q=inp.trim(); setInp("");
    setMsgs(p=>[...p,{role:"user",text:q}]);
    setT(true);
    setTimeout(()=>{
      setMsgs(p=>[...p,{role:"ai",text:smartAI(q,election,selectedState)}]);
      setT(false);
    },500+Math.random()*400);
  };

  const chips=["This state's results","Which state voted most?","BJP vs INC 2024",
    "Youth turnout","2019 vs 2024","South India","Atmanirbhar Bharat"];

  function renderText(txt){
    return txt.split("\n").map((line,i)=>{
      const parts=line.split(/\*\*(.*?)\*\*/g);
      return <div key={i} style={{marginBottom:line===""?5:1}}>
        {parts.map((p,j)=>j%2===1?<strong key={j}>{p}</strong>:p)}
      </div>;
    });
  }

  return(
    <div style={{position:"fixed",bottom:90,right:20,width:370,height:520,
      background:"#fff",borderRadius:20,boxShadow:"0 20px 60px rgba(0,0,0,0.2)",
      border:`1px solid ${AB.saffron}55`,display:"flex",flexDirection:"column",
      overflow:"hidden",zIndex:2000}}>
      <div style={{background:AB.navy,padding:"12px 16px",display:"flex",alignItems:"center",gap:10,
        borderBottom:`2px solid ${AB.saffron}`}}>
        <Chakra size={26} color={AB.saffron}/>
        <div style={{flex:1}}>
          <div style={{fontSize:13,fontWeight:800,color:"#fff"}}>Election AI Analyst</div>
          <div style={{fontSize:10,color:AB.greenL,display:"flex",alignItems:"center",gap:4}}>
            <span style={{width:5,height:5,borderRadius:"50%",background:AB.greenL,display:"inline-block"}}/>
            Live · Real data · No API needed
          </div>
        </div>
        <button onClick={onClose} style={{background:"rgba(255,255,255,0.1)",color:"#94a3b8",
          border:"none",borderRadius:6,width:26,height:26,cursor:"pointer",fontSize:14,fontWeight:700}}>✕</button>
      </div>

      <div style={{display:"flex",gap:5,padding:"7px 10px",background:AB.cream,
        borderBottom:"1px solid #f1f5f9",flexWrap:"wrap"}}>
        {chips.map(c=>(
          <button key={c} onClick={()=>setInp(c)}
            style={{background:"#fff",color:AB.navy,border:`1px solid ${AB.saffron}55`,
              borderRadius:99,padding:"3px 10px",fontSize:10,fontWeight:600,cursor:"pointer",whiteSpace:"nowrap"}}>
            {c}
          </button>
        ))}
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"12px",display:"flex",flexDirection:"column",gap:10,background:"#fafafa"}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",gap:7}}>
            {m.role==="ai"&&<div style={{width:26,height:26,borderRadius:8,background:AB.navy,
              display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:2}}>
              <Chakra size={16} color={AB.saffron}/>
            </div>}
            <div style={{maxWidth:"82%",background:m.role==="user"?AB.navy:"#fff",
              color:m.role==="user"?"#fff":AB.navy,padding:"9px 12px",fontSize:12,lineHeight:1.65,
              borderRadius:m.role==="user"?"14px 14px 3px 14px":"3px 14px 14px 14px",
              boxShadow:m.role==="ai"?"0 1px 6px rgba(0,0,0,0.07)":"none",
              border:m.role==="ai"?`1px solid ${AB.saffron}22`:"none"}}>
              {m.role==="ai"?renderText(m.text):m.text}
            </div>
          </div>
        ))}
        {typing&&(
          <div style={{display:"flex",gap:7,alignItems:"flex-start"}}>
            <div style={{width:26,height:26,borderRadius:8,background:AB.navy,display:"flex",
              alignItems:"center",justifyContent:"center"}}>
              <Chakra size={16} color={AB.saffron}/>
            </div>
            <div style={{background:"#fff",border:`1px solid ${AB.saffron}22`,borderRadius:"3px 14px 14px 14px",
              padding:"10px 14px",display:"flex",gap:4}}>
              {[0,1,2].map(i=>(
                <div key={i} style={{width:6,height:6,borderRadius:"50%",background:AB.saffron,
                  animation:`bounce 1.2s ${i*0.2}s infinite`}}/>
              ))}
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>

      <div style={{padding:"10px 12px",borderTop:"1px solid #f1f5f9",background:"#fff",display:"flex",gap:8}}>
        <input value={inp} onChange={e=>setInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}
          placeholder="Ask about BJP, turnout, any state..."
          style={{flex:1,border:`1.5px solid ${AB.saffron}55`,borderRadius:10,padding:"9px 12px",
            fontSize:12,color:AB.navy,outline:"none",background:"#fffbf0",fontFamily:"inherit"}}
          onFocus={e=>e.target.style.borderColor=AB.saffron}
          onBlur={e=>e.target.style.borderColor=`${AB.saffron}55`}/>
        <button onClick={send} disabled={typing} style={{background:typing?"#e2e8f0":AB.saffron,
          color:typing?"#94a3b8":AB.navy,border:"none",borderRadius:10,padding:"9px 16px",
          fontSize:12,fontWeight:800,cursor:typing?"default":"pointer",
          boxShadow:typing?"none":"0 3px 12px rgba(255,153,51,0.4)"}}>↑</button>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [selectedState, setSel]  = useState(null);
  const [filter, setFilter]      = useState("turnout");
  const [elIdx, setElIdx]        = useState(0);
  const [showChat, setShowChat]  = useState(false);
  const mapActions               = useRef(null);

  const election = ELECTIONS[elIdx];

  const handleStateClick = useCallback((sd, bounds) => {
    setSel(sd);
    mapActions.current?.flyToBounds(bounds);
  },[]);

  const handleReset = useCallback(()=>{
    setSel(null);
    mapActions.current?.reset();
  },[]);

  const handleMapReady = useCallback((actions)=>{
    mapActions.current=actions;
  },[]);

  return(
    <div style={{height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",
      fontFamily:"'Segoe UI',system-ui,-apple-system,sans-serif",background:AB.navy}}>

      {/* ── Atmanirbhar Bharat Header ── */}
      <header style={{background:AB.navy,flexShrink:0,boxShadow:"0 2px 20px rgba(0,0,0,0.4)",zIndex:100}}>
        <div style={{height:3,background:`linear-gradient(90deg,${AB.saffron} 33.3%,#fff 33.3% 66.6%,${AB.green} 66.6%)`}}/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
          padding:"0 20px",height:54}}>
          {/* Logo */}
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{position:"relative",width:40,height:40}}>
              <div style={{position:"absolute",inset:0,borderRadius:10,
                background:`linear-gradient(135deg,${AB.saffron},${AB.saffronD})`,
                display:"flex",alignItems:"center",justifyContent:"center"}}>
                <Chakra size={26} color="#fff"/>
              </div>
            </div>
            <div>
              <div style={{fontSize:15,fontWeight:900,color:"#fff",letterSpacing:"-0.01em",lineHeight:1.1}}>
                <span style={{color:AB.saffron}}>आत्म</span>निर्भर भारत
              </div>
              <div style={{fontSize:9,color:"#475569",letterSpacing:"0.12em",textTransform:"uppercase"}}>
                Election Intelligence Dashboard
              </div>
            </div>
          </div>

          {/* Center: chakra decoration */}
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <Chakra size={20} color={AB.saffron} opacity={0.4}/>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#64748b",letterSpacing:"0.06em"}}>
                LOK SABHA {election.name} · {election.date}
              </div>
              <div style={{fontSize:10,color:"#475569"}}>
                {cr(election.votesCast)} votes · {((election.votesCast/election.totalVoters)*100).toFixed(1)}% turnout · 543 seats
              </div>
            </div>
            <Chakra size={20} color={AB.green} opacity={0.4}/>
          </div>

          {/* Right actions */}
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            {selectedState&&(
              <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,153,51,0.12)",
                border:`1px solid ${AB.saffron}44`,borderRadius:8,padding:"4px 12px"}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:AB.saffron}}/>
                <span style={{fontSize:12,fontWeight:700,color:AB.saffron}}>{selectedState.state}</span>
                <button onClick={handleReset} style={{background:"none",border:"none",color:"#64748b",
                  cursor:"pointer",fontSize:14,padding:"0 0 0 4px",lineHeight:1}}>✕</button>
              </div>
            )}
            <button onClick={()=>setShowChat(v=>!v)} style={{
              background:showChat?AB.saffron:"rgba(255,153,51,0.12)",
              color:showChat?AB.navy:AB.saffron,
              border:`1px solid ${AB.saffron}55`,borderRadius:10,
              padding:"7px 14px",fontSize:12,fontWeight:700,cursor:"pointer",
              display:"flex",alignItems:"center",gap:7,boxShadow:showChat?"0 4px 16px rgba(255,153,51,0.3)":"none"}}>
              <Chakra size={14} color={showChat?AB.navy:AB.saffron}/> AI Analyst
            </button>
            <a href="https://www.eci.gov.in" target="_blank" rel="noreferrer"
              style={{background:"rgba(19,136,8,0.12)",color:AB.green,border:`1px solid ${AB.green}44`,
                borderRadius:10,padding:"7px 14px",fontSize:12,fontWeight:700,textDecoration:"none",
                display:"flex",alignItems:"center",gap:5}}>
              🗳️ Voter Portal
            </a>
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <div style={{flex:1,display:"grid",gridTemplateColumns:"58fr 42fr",overflow:"hidden",
        background:AB.cream}}>

        {/* Map side */}
        <div style={{display:"flex",flexDirection:"column",position:"relative",overflow:"hidden"}}>
          {/* Map filter bar */}
          <div style={{background:AB.navyM,padding:"7px 14px",display:"flex",
            alignItems:"center",gap:10,borderBottom:`1px solid ${AB.saffron}33`,flexShrink:0}}>
            <Chakra size={16} color={AB.saffron} opacity={0.6}/>
            <span style={{fontSize:10,color:"#64748b",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em"}}>
              Filter map by
            </span>
            {[
              {id:"turnout",label:"🎨 Voter Turnout"},
              {id:"party",  label:"🏛️ Party Result"},
            ].map(f=>(
              <button key={f.id} onClick={()=>setFilter(f.id)} style={{
                background:filter===f.id?AB.saffron:"rgba(255,255,255,0.06)",
                color:filter===f.id?AB.navy:"#94a3b8",border:"none",borderRadius:7,
                padding:"4px 12px",fontSize:11,fontWeight:700,cursor:"pointer",transition:"all 0.15s"}}>
                {f.label}
              </button>
            ))}
            <div style={{flex:1}}/>
            {selectedState?(
              <button onClick={handleReset} style={{background:"rgba(255,153,51,0.12)",color:AB.saffron,
                border:`1px solid ${AB.saffron}44`,borderRadius:7,padding:"4px 12px",fontSize:11,
                fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>
                ← Back to India
              </button>
            ):(
              <span style={{fontSize:10,color:"#475569"}}>Click a state to explore</span>
            )}
          </div>

          {/* Leaflet map (takes remaining height) */}
          <IndiaMap filter={filter} selectedShort={selectedState?.short}
            onStateClick={handleStateClick} onMapReady={handleMapReady}/>
        </div>

        {/* Data panel side */}
        <DataPanel election={election} selectedState={selectedState}
          onReset={handleReset} filter={filter} onFilterChange={setFilter}
          elIdx={elIdx} onElChange={setElIdx}/>
      </div>

      {/* ── AI Chat (floating) ── */}
      {showChat && (
        <ChatPanel election={election} selectedState={selectedState} onClose={()=>setShowChat(false)}/>
      )}

      {/* ── Floating AI button (when chat closed) ── */}
      {!showChat && (
        <button onClick={()=>setShowChat(true)} style={{
          position:"fixed",bottom:20,right:20,zIndex:1500,
          background:`linear-gradient(135deg,${AB.saffron},${AB.saffronD})`,
          color:AB.navy,border:"none",borderRadius:14,padding:"12px 18px",
          fontSize:13,fontWeight:800,cursor:"pointer",
          boxShadow:"0 6px 24px rgba(255,153,51,0.45)",
          display:"flex",alignItems:"center",gap:8}}>
          <Chakra size={18} color={AB.navy}/> Ask AI Analyst
        </button>
      )}

      {/* ── Atmanirbhar footer strip ── */}
      <div style={{height:2,background:`linear-gradient(90deg,${AB.saffron},${AB.chakra},${AB.green})`,flexShrink:0}}/>

      <style>{`
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        *{box-sizing:border-box}
        button{transition:all 0.15s}
        button:hover:not(:disabled){opacity:0.88;transform:translateY(-1px)}
        .leaflet-container{font-family:'Segoe UI',system-ui,sans-serif !important}
        .ab-tip{border-radius:12px !important;border:1px solid #e2e8f0 !important;
          box-shadow:0 8px 32px rgba(0,0,0,0.15)!important;padding:12px 16px !important;
          font-family:'Segoe UI',system-ui,sans-serif !important}
        .leaflet-tooltip-top:before,.leaflet-tooltip-bottom:before,
        .leaflet-tooltip-left:before,.leaflet-tooltip-right:before{display:none!important}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-thumb{background:${AB.saffron}44;border-radius:99px}
        ::-webkit-scrollbar-track{background:transparent}
      `}</style>
    </div>
  );
}
