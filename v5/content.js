/* content.js — what is inside each station.
   Every claim here comes from Sarah's fact base. Media with src:null is a slot: it shows what belongs
   there and is replaced by putting a file in media/ and its path in src. */
(function(){
'use strict';
const LINKEDIN='https://www.linkedin.com/in/zhuoyangusc/';
SW.CONTACT={email:'',linkedin:LINKEDIN};   // put an address in email to show the button
const slot=(kind,title,want)=>({kind,title,want,src:null});
const photo=(src,cap)=>({kind:'photo',src,cap});
const Q={
 plan:['Is the agent reading on-hand, or allocatable?','On-hand counts the units in the building. A transfer needs allocatable: what is left after everything already promised. An agent that reads the wrong one is confidently wrong.'],
 warehouse:['If the job is interrupted, does it know where it was?','Stale context, an action that fires twice, a task nobody can prove finished. On a warehouse floor those are plumbing failures. The harness matters more than the model.'],
 promise:['What does it do when it can’t see the carrier cut-off?','It doesn’t fail loudly. It pads. Missing context shows up as a slower date, never as an error.'],
 routing:['Is safety a gate before the ranking, or a weight inside it?','An agent can rank fit. It cannot define ordinary care. Whatever must never be traded away goes in front of the ranking.'],
 robotic:['Detect, explain, recommend. Then who decides?','I design monitoring agents to do the first three. The fourth belongs to a person with a name.'],
 transport:['Will it get the same shipment right eight times in a row?','A 90% agent does that about 43% of the time. For exception work I grade consistency and the trajectory. One good answer proves little.'],
 lastmile:['Is that log a receipt, or a control?','A record written after the action proves it happened. A control can say no before it does.'],
 returns:['When the order is disputed, what can the merchant show?','With an agent in the checkout, a dispute turns on a record of what the shopper actually authorized.']
};
SW.CHAIN=['plan','warehouse','promise','routing','robotic','transport','lastmile','returns'];
SW.TOUR={label:'Let me show you around',stops:['trailhead','warehouse','robotic','routing','agents','studio','lookout','hello']};
SW.ALL=['trailhead','warehouse','robotic','lastmile','plan','promise','routing','transport','returns','agents','studio','workfx','strategy-agent','desk','town','small','site','lookout','press','hello'];
// Essays and posts. Add one object per piece: {title, date, where, url, line}. Newest first.
SW.WRITING=[];
SW.content={
trailhead:{kicker:'Trailhead',title:'The road so far',lede:'From Chengdu to a warehouse floor in Los Angeles, a retail network out of Seattle, a company of my own, and a kitchen table in Arkansas.',
 html:`<ol class="miles">
  <li><b>Chengdu</b><span>where I’m from</span></li>
  <li><b>Changchun</b><span>2008 · Jilin University</span></li>
  <li><b>Los Angeles</b><span>2012 · USC, then Yamibuy</span></li>
  <li><b>Seattle</b><span>2018 · Nordstrom</span></li>
  <li><b>Bentonville</b><span>now</span></li></ol>
 <h3>The record</h3>
 <dl class="rec">
  <dt>2024 – now</dt><dd><b>Manager, Product Management</b><i>Nordstrom · Transportation &amp; Fulfillment Optimization</i>Lead three senior PMs on the enterprise fulfillment and transportation portfolio. Built a 0 → 1 AI Supply Chain Strategy Agent that my leadership and I use.</dd>
  <dt>2025 – 2026</dt><dd><b>Co-founder</b><i>WorkFX AI · side company, remote</i>Led product from inception. A multi-agent platform with thousands of active users in its first three months.</dd>
  <dt>2023 – 2024</dt><dd><b>Product Manager Lead</b><i>Nordstrom · Transportation &amp; Marketplace</i>Outbound transportation platform across 400+ locations. Marketplace Promise &amp; Returns from zero.</dd>
  <dt>2021 – 2023</dt><dd><b>Senior Product Manager</b><i>Nordstrom · Fulfillment Service</i>Next-generation distributed order management with intelligent order allocation, across 11 functions.</dd>
  <dt>2018 – 2021</dt><dd><b>Technical Program Manager, then Technical Product Manager</b><i>Nordstrom · Warehouse Automation, Fulfillment Service</i>The company’s first robotic fulfillment center, then ML order routing across the network.</dd>
  <dt>2014 – 2018</dt><dd><b>Manager, Product &amp; Logistics</b><i>Yamibuy · founding product team</i>Built the warehouse management system, the purchase-order system and the replenishment algorithm. Grew the PM team from 1 to 10 and fulfillment 10×.</dd>
 </dl>
 <h3>Education</h3>
 <p><b>M.S. Industrial &amp; Systems Engineering</b>, University of Southern California. Certificate in Optimization &amp; Supply Chain Management.<br><b>B.S. Engineering Management</b>, Jilin University.<br>PMP · Six Sigma Black Belt · Lean · Kaizen · Agile</p>`},

plan:{kicker:'The supply chain · stop 01',title:'Plan & buy',where:'Yamibuy · Los Angeles · 2014–2018',lede:'Demand, replenishment, purchase orders, network design. The order starts here, before anyone has clicked buy.',
 rows:[['+13%','in-stock rate, from a demand-driven replenishment and allocation algorithm wired into the purchase-order system.'],['3 months','to launch the purchase-order system.'],['Network','Distribution-center site selection, multi-warehouse fulfillment, transfer balancing.']],
 media:[slot('diagram','Replenishment logic','A redrawn diagram of how demand turned into purchase orders.'),slot('screens','Purchase-order system','Two or three screens from the system, cleaned of supplier names.')]},
warehouse:{kicker:'The supply chain · stop 02',title:'Inbound & warehouse',where:'Yamibuy · Los Angeles · 2014–2018',lede:'Receiving, WMS, inventory accuracy, pick and pack. I designed the building and the software that ran it.',
 rows:[['38h → 13h','click-to-ship, on a warehouse management system built in house in three months for desktop, mobile and web.'],['10×','fulfillment throughput, from 400K to 4M+ units a year.'],['+28%','inventory accuracy, with real-time visibility on the floor.'],['240K sq ft','warehouse stood up, layout to go-live, in under two months.']],
 media:[slot('photo','The floor on go-live day','A photo of the finished warehouse.'),slot('diagram','Layout drawing','The floor plan: receiving, racking, pick paths, pack-out.'),slot('screens','The WMS','Desktop, handheld and web screens side by side.')]},
promise:{kicker:'The supply chain · stop 03',title:'Storefront & promise',where:'Nordstrom',lede:'The delivery date a customer sees before they buy. It is the one place where the whole chain has to agree on a single number.',
 rows:[['−2.5 days','on the delivery promise, from an ML promise system tuned by continuous experimentation. Conversion up 5%.'],['+20%','promise accuracy for third-party sellers, on a Marketplace Promise product built from zero.'],['In flight','I originated and lead an enterprise program to redesign how the delivery promise is computed and kept. Pre-launch, so no results claimed.']],
 media:[slot('diagram','How a date is assembled','A redrawn picture of the inputs behind one delivery date.')],
 more:['studio','How I run a 0 → 1 strategy: Strategy Studio']},
routing:{kicker:'The supply chain · stop 04',title:'Allocate & route',where:'Nordstrom · 2018–2023',lede:'Order management, sourcing logic, ML routing. Which building ships this order, and why that one.',
 rows:[['11 functions','led to ship next-generation distributed order management with intelligent order allocation, from design through A/B test to launch.'],['400+','locations routed by the ML order-routing product. I co-defined features, scoring logic and evaluation metrics with data science.']],
 media:[slot('diagram','Routing, redrawn','Features, scoring and evaluation on one page.')]},
robotic:{kicker:'The supply chain · stop 05',title:'Robotic pick',where:'Nordstrom · 2018–2021',lede:'Goods-to-person automation. An empty concrete floor became the company’s first robotic fulfillment center.',
 rows:[['−90%','footprint. Delivered Nordstrom’s first robotic fulfillment center.'],['3 × 4','Three parallel programs across four vendors, one holiday deadline.'],['−70%','troubleshooting time, from the operations-support app I built for the floor.']],
 media:[photo('media/fc-1-empty-floor.jpg','Before. An empty floor and one lift.'),photo('media/fc-2-sorter-platform.jpg','The sorter platform goes in.'),photo('media/fc-3-grid-going-in.jpg','The storage grid, a few bays at a time.'),photo('media/fc-4-sort-robots.jpg','Sortation robots, staged before they go on the deck.'),photo('media/fc-5-floor-panorama.jpg','The floor, racking on the right and the grid rising on the left.'),slot('film','A walk across the floor','A short clip from the build.'),slot('diagram','Process flow','Inbound, pick and pack-out, redrawn.')]},
transport:{kicker:'The supply chain · stop 06',title:'Transportation',where:'Nordstrom · 2023–now',lede:'Carriers, rate shopping, sort, linehaul. Where a promise turns into a truck.',
 rows:[['$50M+','in impact through carrier management, rate shopping, and routing and promise optimization.'],['400+','locations on one outbound transportation platform, launched with 30+ cross-functional partners.'],['3 senior PMs','I lead today on the enterprise fulfillment and transportation portfolio.']],
 media:[slot('diagram','One platform, 400+ locations','A redrawn architecture: carriers, rating, labels, tracking.')]},
lastmile:{kicker:'The supply chain · stop 07',title:'Last mile',where:'Nordstrom',lede:'Same-day, gig carriers, the doorstep.',
 rows:[['Gig carriers','integrated into the delivery network for same-day.'],['Roadmap','I own the multi-year delivery-optimization roadmap.']],
 media:[slot('diagram','Same-day, drawn','How a gig carrier joins the network for one order.')]},
returns:{kicker:'The supply chain · stop 08',title:'Returns & marketplace',where:'Nordstrom · 2023–2024',lede:'Third-party sellers, reverse logistics. The order comes back, and the chain runs the other way.',
 rows:[['0 → 1','merchant return flow, built as part of Marketplace Promise & Returns.']],
 media:[slot('diagram','A return, end to end','The merchant return flow, redrawn.')]},

studio:{kicker:'How I work now · case study',title:'Speed as a setting, not a build',where:'2026 · strategy owner and program lead',lede:'A 0 → 1 strategy for how a national omnichannel retailer sets the delivery date it shows customers. Nothing has launched. This is the strategy, the design, the plan and the modeled results.',
 media:[slot('film','The executive film, about 7 minutes','The original stays inside the company. A public cut goes here.'),slot('screens','North Star site with two simulators','A recreated version with public data.'),slot('diagram','Before and after, for executives','The interactive comparison, redrawn.')],
 html:`<h3>The problem</h3>
 <p>The date was safe by design: almost every order arrived early. That safety hid speed the network already delivered, and every new speed option needed engineering work. I reframed it from “inaccurate dates” to “the price of a safe-by-design date”.</p>
 <h3>What I did</h3>
 <ol class="steps">
  <li><b>Got one honest set of numbers first.</b> Two inherited figures were wrong. I required independent re-derivation of every baseline, reproduced the old numbers exactly to explain the difference, and kept a do-not-cite list.</li>
  <li><b>Framed it in language owners can accept.</b> “Inaccurate” put people on the defensive. A named price made tightness an explicit business choice.</li>
  <li><b>Designed the promise from owned inputs.</b> Capacity, pick-to-ship, carrier cut-off, pre-rated transit. Each has a named owner. A monitoring agent detects, explains and recommends, and a person decides.</li>
  <li><b>Tested before asking.</b> A replay simulator on real fulfillment history, back-tested against today before modeling anything new. I pre-registered the pass/fail gates, then reported the failing scenario next to the passing one.</li>
  <li><b>Converged and chose.</b> One fulfillment center, standard shipping, ship-by first. Then partner-ready requirements and a dated multi-team roadmap.</li>
 </ol>
 <h3>What changed so far</h3>
 <ul class="plain">
  <li>Written strategy-direction and phased-rollout decisions from the executive sponsors.</li>
  <li>A multi-team plan under the following fiscal year’s fulfillment-optimization workstream.</li>
  <li>One set of corrected baselines used everywhere.</li>
  <li>A simulator that reproduces today closely enough to trust its what-ifs.</li>
 </ul>
 <h3>The artifacts</h3>
 <p class="note">Described here. The originals stay inside the company.</p>
 <ul class="arts"><li>Strategy deck</li><li>PRFAQ</li><li>PRD</li><li>North Star site, two simulators</li><li>Executive film</li><li>Requirements &amp; roadmap</li><li>Before / after interactive</li></ul>
 <p class="aside">The analysis, simulators, pages and film were built by AI agents (Claude Code) under my direction. My part was the framing, the decisions, the stakeholders and the judgment.</p>
 <h3>What I learned</h3>
 <ul class="plain"><li>The hardest part was the evidence, not the model.</li><li>Wording moves executives as much as data does.</li><li>Most of the value came from saying no: one site, one speed, guardrails that hold.</li><li>A short film travels further than a deck that needs its presenter.</li></ul>`,
 more:['agents','The operating system that carried it: Agent Works']},

agents:{theme:'agents',kicker:'How I work now',title:'Agent Works',where:'A Claude Code operating system · four months of real work',lede:'I’m a product manager. I built the agent operating system anyway, ran real work on it for four months, and measured it, including the parts that don’t flatter.',
 media:[slot('film','One run, start to finish','A screen recording: a draft goes in, the gates run, I say ok.')],
 html:`<h3>Agents do the work. Checks run before a leader sees it.</h3>
 <p>Author, admin and reviewer agents each have one narrow job. I keep the framing, the anchor calls and the send button.</p>
 <div class="trio"><div><b>25</b>skills</div><div><b>9</b>agents</div><div><b>14</b>hooks</div></div>
 <ol class="flow">
  <li><b>Inputs</b>Meeting transcripts · one source-of-truth ledger per quantity · live systems over MCP · production data, re-derived before reuse</li>
  <li><b>Agents</b>Author drafts complete artifacts · admin keeps the decision log · reviewer personas, built from what real reviewers said</li>
  <li><b>Gates</b>Cold-review agents with a pass bar · blind A/B, skill against no skill · machine checks for page, deck, film and message</li>
  <li><b>Me</b>Framing and anchor calls · stakeholders · taste · nothing sends until I say ok</li>
  <li><b>Feedback</b>My corrections, dated · learning cards · an enforcement ledger · a weekly trust dashboard</li>
 </ol>
 <h3>My checks caught 1 of 28.</h3>
 <div class="dots28" data-gen="dots"></div>
 <p>I held out 28 of my own past corrections the system had never seen and ran it as a final exam. It caught one. More than half the misses were questions of taste. So rules were never the bottleneck, and the work moved to calibrating judgment.</p>
 <ul class="facts">
  <li><b>267</b>deliveries in the baseline. Three weeks of my own work, tracked weekly with confidence intervals.</li>
  <li><b>74.5%</b>accepted first time. The number the whole system exists to move.</li>
  <li><b>11%</b>corrections per delivery, counted from my replies. The agent’s opinion of itself doesn’t count.</li>
  <li><b>54% vs 50</b>A judge agent agreed with me 54% of the time against a coin flip. It stays a reminder. It does not get to be a gate.</li>
  <li><b>4 of 4</b>blind A/B rounds won by the skill, up from 2 of 4 after one round of fixes.</li>
  <li><b>69% / 73%</b>precision and recall on my evidence gate. The bar to let it block is 90% recall, so for now it only watches.</li>
 </ul>
 <h3>The second time I correct something, it becomes a check.</h3>
 <div class="funnel"><div><b>383</b>dated corrections</div><div><b>37</b>learning cards</div><div><b>57</b>ledger rows</div><div><b>15</b>live as hard checks</div></div>
 <div class="sq57" data-gen="squares"></div>
 <p class="note">15 enforced · 18 upgrading to a hard check · 24 still text only. A rule the agent can read is the weakest kind. I trust the ones it cannot get past.</p>
 <h3>What I hand to an agent, and what I keep.</h3>
 <table class="split"><thead><tr><th>The move</th><th>An agent can take</th><th>Stays with me</th></tr></thead><tbody>
  <tr><td><b>0 Anchor</b></td><td>Drafting from transcripts</td><td>Judging what the real object is</td></tr>
  <tr><td><b>1 Root in source</b></td><td>Extraction and capture</td><td></td></tr>
  <tr><td><b>2 Frame</b></td><td>Proposing candidate groupings</td><td>Choosing the chain</td></tr>
  <tr><td><b>3 Pressure-test</b></td><td>Mapping and definition checks</td><td></td></tr>
  <tr><td><b>4 Consolidate</b></td><td>Most of it. The first agent target.</td><td></td></tr>
  <tr><td><b>5 Target state</b></td><td>Assembly</td><td>Taste</td></tr>
  <tr><td><b>6 Competitors</b></td><td>The teardown itself</td><td>The “so what”</td></tr>
  <tr><td><b>7 Commit</b></td><td>Mechanical checks on the measures</td><td>The statement</td></tr></tbody></table>
 <h3>Four walls I hit. None of them was the model.</h3>
 <ol class="walls">
  <li><b>Identity and model access</b>Reaching a model at all runs through SSO and cloud routing.</li>
  <li><b>Security intake</b>A team-facing bot is a new application. It waits in the same queue as every other one.</li>
  <li><b>Endpoint security</b>Agent shell commands get flagged like any unknown process. My fix was a pre-execution command guard.</li>
  <li><b>Missing connectors</b>The agent can only be as current as the systems it is allowed to read.</li>
 </ol>
 <p class="aside">Where this stands, honestly. It is proven on one person’s work. Leaders consumed its outputs and acted on them. A team pilot is the next step.</p>`,
 more:['studio','The program it carried: Strategy Studio']},

workfx:{kicker:'Maker’s Row · company',title:'WorkFX AI',where:'Co-founder · 2025–2026 · side company, remote',lede:'A multi-agent platform built on an Organize → Plan → Execute → Measure workflow, with growth agents for AI search and a shopping assistant that recommends from a user’s profile.',
 rows:[['Thousands','of active users in its first three months.'],['0 → 1','I led product from inception.']],
 media:[slot('screens','The product','Three screens: the workflow, a growth agent, the shopping assistant.'),slot('film','A two-minute demo','A screen recording of one task, start to finish.')]},
'strategy-agent':{kicker:'Maker’s Row · at work, 0 → 1',title:'Supply Chain Strategy Agent',where:'In use by my leadership and me',lede:'Agent skills connected to the data warehouse. They mine the data for insight, run deep research and competitive analysis on a chosen topic, then assemble a full strategy.',
 media:[slot('film','From question to strategy','A recording on public data: one question in, one strategy out.'),slot('diagram','The skills','What each skill reads and what it hands to the next.')]},
desk:{kicker:'Maker’s Row · daily',title:'A research desk where the writer never grades itself',where:'Runs every morning at 6',lede:'Agents read where supply chain meets AI. One drafts. A different one, with a clean context, checks the draft against the sources. A lint script holds the veto. When maker and checker disagree twice, it stops and waits for me.',
 media:[slot('screens','One morning’s brief','The brief, the checker’s notes, and the lint result.')]},
town:{kicker:'Maker’s Row · for my son',title:'A learning town for a four-year-old',where:'Math, reading, focus games',lede:'House rules I enforce on every lesson: teach before testing, one right answer, pictures a four-year-old can read, no finish line.',
 rows:[['91','lessons audited against those rules.'],['24','pulled because they didn’t pass.']],
 media:[slot('screens','Inside the town','The town map, a math lesson, a reading lesson.'),slot('film','One lesson, played through','A short capture, sound off.')]},
small:{kicker:'Maker’s Row · small things',title:'Two hours, twenty minutes',where:'Built because I could',lede:'A 3D Christmas tree made of particles that gather when you close your fist, in two hours. A timer for my son, in twenty minutes.',
 media:[slot('film','The tree, and a hand','Fifteen seconds of the particles gathering.')],
 links:[['The tree on GitHub','https://github.com/SarahHappyDaily/Interactive-Christmas-Tree']]},
site:{kicker:'Maker’s Row · this map',title:'An island drawn in ink, in code',where:'Designed and coded by Claude',lede:'I gave the direction, the facts and the rules: no invented numbers, nothing confidential, say plainly what the AI did. Claude drew the island.',
 rows:[['0','libraries. The 3D renderer is a few hundred lines written for this page.'],['Every line','of every building is a coordinate typed by a model, then drawn with a slight wobble so it reads as ink.'],['5','real photos so far. The empty frames across the map are slots I’m filling in.']]},

lookout:{kicker:'The Lookout',title:'What I ask before an agent touches operations',lede:'Operations that move real inventory and real money. Each question comes from a stop on the chain.',
 html:()=>`<ol class="takes">${SW.CHAIN.map(id=>`<li><a href="#/${id}" class="tk-stop">${SW.content[id].title}</a><b>${Q[id][0]}</b><p>${Q[id][1]}</p></li>`).join('')}
  <li><a href="#/plan" class="tk-stop">Plan &amp; buy</a><b>Where is the undo line?</b><p>When an agent negotiates with a supplier, the line sits at the first message the supplier can accept as written. It does not sit at the purchase order.</p></li></ol>
 <h3>Four rules I keep</h3>
 <ol class="rules"><li>A guardrail that carries an improvement target is a goal in disguise.</li><li>Calling an API is not owning it.</li><li>“Reviewed with” is not “aligned with.”</li><li>Pre-register the gates, then publish the case that failed.</li></ol>
 <blockquote>“When execution becomes easier, idea quality matters more. Bad ideas ship faster now, but so do great ones.”<cite>from a post of mine on LinkedIn</cite></blockquote>`},

press:{kicker:'Home · writing',title:'The Press',lede:'Essays on putting agents into operations that move real inventory and real money. New pieces land here first.'},

hello:{kicker:'Bentonville, Arkansas',title:'The line ends at a doorstep. This one is mine.',lede:'If you’re putting agents into operations that move real inventory and real money, I’d like to compare notes.',
 html:()=>`<p class="cta"><a class="btn" href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn ↗</a>${SW.CONTACT.email?`<a class="btn ghost" href="mailto:${SW.CONTACT.email}">Email ↗</a>`:''}<a class="btn ghost" href="#/agents">See how I work</a></p>
 <p class="note">On LinkedIn I’m listed as Zhuo Yang. Sarah is what everyone calls me.</p>
 <h3>Colophon</h3>
 <p>Designed and coded by Claude from Sarah’s direction, facts and rules. Set in Fraunces and Instrument Sans. The island is drawn by a small 3D renderer written for this page. No libraries, no tracking.</p>`,
 media:[slot('photo','Portrait','A photo of me goes here.')]}
};
SW.Q=Q;
})();
