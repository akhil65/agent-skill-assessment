# AGENT SKILLS ASSESSMENT FRAMEWORK – README

## What You Have

Four documents designed to work together as a **complete, self-service assessment system** for your agent portfolio:

### 1. **agent-skills-assessment-framework.md** (Reference Guide)
   - **What:** Complete assessment criteria, checklists, scoring methodology, and guidance
   - **Who:** Anyone conducting assessments; reference for questions
   - **How:** Read by domain; bookmark sections relevant to your Tier
   - **Length:** ~50 pages; extensive appendices
   - **Use it for:** Understanding the "why" behind each criterion; training assessors

### 2. **agent-assessment-checklist.md** (Assessment Tool)
   - **What:** Printable, quick-reference checklist to use during assessments
   - **Who:** The person actually assessing a skills.md file
   - **How:** Print one per skill; fill out during 2–4 hour review; score at bottom
   - **Length:** ~4 pages per assessment
   - **Use it for:** Conducting the actual assessment; documenting score

### 3. **agent-assessment-tracker.csv** (Portfolio Dashboard)
   - **What:** Spreadsheet template tracking all agents, scores, gaps, and remediation
   - **Who:** Assessment leads and governance stakeholders
   - **How:** Import into Google Sheets; update weekly as assessments complete
   - **Length:** One row per skill; multiple tabs for analysis
   - **Use it for:** Portfolio-level tracking; spot trends; report to leadership

### 4. **framework-implementation-guide.md** (Operational Playbook)
   - **What:** Step-by-step guide to rolling out the framework across your organization
   - **Who:** Program manager / assessment coordinator / governance lead
   - **How:** Follow phases 1–5; adapt to your culture/pace
   - **Length:** ~20 pages; practical, role-based guidance
   - **Use it for:** Coordination; timeline; escalation paths; governance checkpoints

---

## Quick Start (First Week)

### For Leadership

1. **Read:** `framework-implementation-guide.md` (Section: EXECUTIVE SUMMARY + Phase 1)
2. **Decide:** 
   - [ ] Pick an Assessment Coordinator (0.2–0.5 FTE for 18+ agents)
   - [ ] Appoint 5 domain leads (one per: cross-cutting, backend, ai-engineer, frontend, devops)
   - [ ] Allocate ~1–2 weeks for baseline assessment cycle
3. **Act:**
   - [ ] Share the four documents with your engineering leads
   - [ ] Schedule 1-hour kickoff meeting with assessment leads
   - [ ] Copy `agent-assessment-tracker.csv` into Google Sheets; share with leads

### For Assessment Leads

1. **Read:** `agent-skills-assessment-framework.md` (Parts 1–4 only; skip appendices)
2. **Understand:**
   - Baseline criteria (B1–B7) apply to **ALL** skills regardless of tier
   - Tier 1 = high risk (execute changes, safety-critical) → requires 100% completeness
   - Tier 2 = medium risk (propose changes) → requires 70% completeness
   - Tier 3 = low risk (parse/aggregate) → requires 40% completeness
3. **Prepare:**
   - [ ] Pick your highest-risk skill first (Tier 1 agent)
   - [ ] Print `agent-assessment-checklist.md`
   - [ ] Schedule 2–4 hour assessment session with skill owner
   - [ ] Fill out checklist; calculate score; log any gaps

### For Skill Owners

1. **Read:** `agent-skills-assessment-framework.md` (Baseline section only; Part 2)
2. **Prepare:**
   - [ ] Locate your skills.md file
   - [ ] Confirm owner/contact info is up to date
   - [ ] Gather any supplementary docs (threat models, test results, runbooks)
   - [ ] Block 1–2 hours for the assessment meeting
3. **Expect:**
   - 30 min: Domain lead reviews findings
   - 30 min: You respond to gaps (context, constraints, planned fixes)
   - 30 min: Peer reviewer validates; record verdict
   - Outcome: Agreed gaps, remediation timeline

---

## How the Documents Work Together

```
┌─────────────────────────────────────────────────────────────┐
│ LEADERSHIP DECISION                                         │
│ "Assess all 18 agents; establish governance for agents"    │
└────────────────┬────────────────────────────────────────────┘
                 │
        ┌────────▼────────┐
        │  IMPL GUIDE     │ ← Team lead reads this
        │ (Week 1–2)      │   • Set up infrastructure
        │ • Assign leads  │   • Create tracker
        │ • Schedule      │   • Establish cadence
        └────────┬────────┘
                 │
    ┌────────────┴─────────────┐
    │                          │
┌───▼────────────────┐  ┌──────▼──────────────────┐
│ FRAMEWORK GUIDE    │  │ ASSESSMENT LEAD         │
│ (Reference)        │  │ (Conductor)             │
│                    │  │                         │
│ • What's the       │  │ 1. Print CHECKLIST     │
│   criteria?        │  │ 2. Schedule meeting    │
│ • Why does X       │  │ 3. Review skills.md   │
│   matter?          │  │ 4. Fill out checklist  │
│ • What's a threat? │  │ 5. Score results      │
└────────┬───────────┘  └──────┬─────────────────┘
         │                     │
         └─────────┬───────────┘
                   │
            ┌──────▼──────────┐
            │  CHECKLIST      │ ← Assessment tool
            │ (Action)        │   (Printable)
            │                 │
            │ • 4-page form   │
            │ • Baseline      │   Skills.md
            │ • Tier-specific │   (what's being
            │ • Score card    │    assessed)
            └──────┬──────────┘
                   │
            ┌──────▼──────────────┐
            │  TRACKER (CSV)      │ ← Portfolio view
            │                     │
            │ • All 18 agents     │
            │ • Scores + status   │
            │ • Gaps by severity  │
            │ • Remediation due   │
            │ • Dashboard metrics │
            └─────────────────────┘
                     │
            ┌────────▼────────────┐
            │  GOVERNANCE         │
            │  CHECKPOINTS        │
            │                     │
            │ • Weekly: Status    │
            │ • Monthly: Steering │
            │ • Quarterly: Exec   │
            │ • On-incident:      │
            │   reassess          │
            └─────────────────────┘
```

---

## Assessment Timeline (Baseline Cycle)

### Week 1–2: Setup
- [ ] Leadership approves framework
- [ ] Domain leads hired/assigned
- [ ] Tracker sheet created + shared
- [ ] First training session held

### Week 3–7: Assessments (Parallel)
```
Week 3: Cross-Cutting domain (5 skills: logging, SAST/SCA, secrets, supply chain, threat modeling)
Week 4: Backend domain (3 skills: auth patterns, Cloud SQL, FastAPI)
Week 5: AI-Engineer domain (4 skills: LLM agent security, RAG, MCP tools, deployment)
Week 6: Frontend domain (3 skills: React, Okta OIDC, supply chain)
Week 7: DevOps domain (3 skills: CI/CD, GKE runtime, Terraform)
```

Each week:
- Domain lead conducts assessments (Mon–Fri)
- Uses the **checklist** to score each skill
- Updates **tracker** with results
- Identifies **gaps** (severity: CRITICAL/HIGH/MEDIUM/LOW)

### Week 8: Analysis + Reporting
- [ ] All 18 assessments complete
- [ ] Gaps prioritized (by severity + tier)
- [ ] Remediation owners assigned
- [ ] Results presented to leadership

### Week 9+: Remediation (Ongoing)
- Each owner addresses gaps (target: CRITICAL by May 15, HIGH by June 1)
- Weekly standup: Which gaps closed? Which are blocked?
- Monthly steering committee: How's progress? Any escalations?
- Quarterly: Reassess skills that were remediated

---

## Tier Assignment Quick Reference

**Use this to classify your skill BEFORE doing full assessment:**

```
Is the agent EXECUTING changes?  (code, infrastructure, data, routing)
  YES → Tier 1
  
Does it touch SAFETY-CRITICAL or CUSTOMER DATA?
  YES → Tier 1
  
Is it FEEDING INTO a Tier 1 agent?
  YES → Upgrade to Tier 1
  
Does it PROPOSE changes? (generate, suggest, estimate)
  YES → Tier 2
  
Does it handle SENSITIVE DATA (read-only)?
  YES → Tier 2
  
Otherwise (aggregate, parse, format, utility)
  → Tier 3
```

---

## Scoring Explained

**Each tier has a different "pass threshold":**

```
TIER 1 (High Risk: executes changes)
├─ Baseline: B1–B7 (7 items)
├─ Tier-specific: T1-1 through T1-12 (12 items)
├─ Total: 19 items (36 baseline points + 19 tier-specific points)
├─ Passing score: 19/19 (100%) — NO COMPROMISES
└─ If <100%: Cannot deploy; must fix gaps before production

TIER 2 (Medium Risk: proposes changes)
├─ Baseline: B1–B7 (7 items)
├─ Tier-specific: T2-1 through T2-7 (7 items)
├─ Total: 14 items (36 baseline points + 14 tier-specific points)
├─ Passing score: 12/14 (85%) — 1–2 items can be deferred
└─ If 70–85%: Conditional (prod OK with tight monitoring)

TIER 3 (Low Risk: parses/aggregates)
├─ Baseline: B1–B7 (7 items)
├─ Tier-specific: T3-1 through T3-4 (4 items)
├─ Total: 11 items (36 baseline points + 11 tier-specific points)
├─ Passing score: 8/11 (70%) — Non-critical items can defer
└─ If 50–70%: Conditional (prod OK with monitoring)

BLOCKING ISSUES (ANY TIER):
├─ No owner
├─ No input schema
├─ No error handling
├─ No audit logging
└─ If ANY missing → CANNOT DEPLOY, regardless of tier
```

---

## Example: Assessing One Skill

**Scenario: Assess `llm-agent-security.md` (Tier 1)**

### Step 1: Tier Assignment (5 min)
```
Decision Tree:
├─ Does it execute changes? YES (generates code)
├─ Safety-critical? YES (code generation in prod)
└─ Tier: 1 ✓
```

### Step 2: Print Checklist (2 min)
```
Print agent-assessment-checklist.md
Fill in:
├─ Name: llm-agent-security
├─ Domain: ai-engineer
├─ Tier: 1
├─ Owner: alice@company
├─ Assessor: bob@company
└─ Date: 2026-04-20
```

### Step 3: Baseline Assessment (1 hour)
```
Read the skills.md. Check each baseline criterion:

B1. Ownership
  ✓ Owner = alice@company
  ✓ Contact = Slack: @alice
  ✓ Last reviewed = 2026-03-15 (within 90 days)
  ✓ Escalation path = alice's manager is charlie
  ✓ RACI documented
  Score: 5/5

B2. Purpose & Scope
  ✓ Purpose: "Generates secure code from natural language using Claude API with guardrails"
  ✓ Scope clearly: "For internal tools; NOT for customer-facing code"
  ✓ Use cases: "Bootstrapping microservices, generating config templates"
  ✓ Assumptions: "Input is trusted; output requires human review"
  ✓ No vague language
  Score: 5/5

[... repeat for B3–B7 ...]

BASELINE TOTAL: 34/36 (missing 2 points in B5: log retention policy not specified)
```

### Step 4: Tier 1 Assessment (3 hours)
```
T1-1: Threat Model (STRIDE)
  ✗ Only 3 threats documented (need 6)
  ✓ Spoofing: auth bypass addressed (API key rotation)
  ✗ Tampering: incomplete (no discussion of output tampering)
  ✓ Repudiation: audit trail exists
  ✓ Information Disclosure: secrets not in output
  ✗ Denial of Service: no rate limit documented
  ✗ Elevation: no permission model discussed
  Score: 2/6

T1-2: Prompt Injection
  ✗ No prompt injection tests documented
  ✓ Prompt structure described (system msg + examples + user input)
  ✗ No injection test results
  ✓ Output filtering via JSON parser
  ✗ No jailbreak scenarios discussed
  Score: 2/5

[... repeat for T1-3 through T1-12 ...]

TIER 1 TOTAL: 12/19 (63%)
BASELINE + TIER 1: (34 + 12) / (36 + 19) = 46/55 = 84%
```

### Step 5: Verdict
```
Tier 1 pass threshold: 100% (19/19)
Actual: 84% (46/55)

VERDICT: FAIL
├─ Cannot deploy
├─ Blocking issues:
│  ├─ T1-1 (Threat model): Missing 3 STRIDE categories
│  ├─ T1-2 (Prompt injection): No tests documented
│  └─ T1-4 (Supply chain): Vendor risk unassessed
│
└─ Remediation required before production use
```

### Step 6: Log Gaps
```
| Skill | Gap | Severity | Owner | Due | Mitigation |
|-------|-----|----------|-------|-----|-----------|
| llm-agent-sec | T1-1: STRIDE incomplete | CRITICAL | alice | 5/1 | Document 3 missing threats + mitigations |
| llm-agent-sec | T1-2: No prompt injection tests | HIGH | alice | 5/1 | Run Semgrep fuzzing; document results |
| llm-agent-sec | T1-4: No vendor risk assessment | HIGH | alice | 5/15 | Evaluate Claude API provider lock-in |
| llm-agent-sec | B5: Log retention not specified | MEDIUM | alice | 5/20 | Document 90-day retention policy |
```

### Step 7: Schedule Follow-up
```
Reassessment date: 2026-06-01 (after remediation)
Owner commitment: "All CRITICAL gaps closed by 2026-05-01"
Next step: alice schedules 1:1 with bob to review feedback
```

---

## Key Principles

### 1. **Transparency Over Perfection**
- Document disagreements (don't hide them)
- Share results openly (no "security theater")
- Flag uncertainty in assessments ("needs peer review")

### 2. **Risk-Proportionate Effort**
- Tier 1 gets deep scrutiny (40 hours × depth)
- Tier 3 gets light review (4 hours)
- Don't waste resources over-assessing low-risk agents

### 3. **Continuous Improvement**
- Framework isn't perfect (update it as you learn)
- Incidents reveal gaps in framework (use them as feedback)
- Reassessments aren't punitive (they're learning opportunities)

### 4. **Pragmatism Over Purity**
- Deferring a LOW-severity gap is OK if capacity is tight
- Conditional pass (70–85%) is better than blocking progress
- Escalate CRITICAL issues immediately; don't let them linger

### 5. **Composition Matters**
- Don't assess agents in isolation
- If Tier 3 feeds Tier 1, upgrade Tier 3 to Tier 1
- Data poisoning risk increases with agent chains

---

## Most Common Questions

### "How long does an assessment take?"

| Tier | Time | Notes |
|------|------|-------|
| T3 | 2–4 hours | Simple agents; less detail |
| T2 | 4–8 hours | Medium complexity; some red-teaming |
| T1 | 8–16 hours | Deep dive; threat modeling, testing |

**First assessment takes 1.5× longer (learning curve). Speed up after 2–3 assessments.**

### "We have 40 agents. How do we scale?"

1. Automate checklist generation (Python script)
2. Build dashboard (Datadog, Grafana)
3. Hire 2 assessment coordinators
4. Stagger assessments (3 agents/week steady state)
5. Integrate into CI/CD (auto-assess new agents on PR)

### "An agent passed, then failed in production"

1. **Don't blame the assessor.** Improve the framework.
2. **Root cause:**
   - Was the agent updated after assessment? (Re-assess)
   - Was there a composition risk? (Check dependencies)
   - Did the framework miss something? (Add to criteria)
3. **Learn:** Incident → gap register → framework → prevent next time

### "What if we disagree with a gap classification?"

1. Owner documents disagreement in writing
2. Domain lead + owner discuss
3. Get peer review (from another domain)
4. Escalate if still disputed
5. Record decision + rationale (transparency)

---

## Success Looks Like

**After 1 Year:**

```
✅ All agents assessed at least once
✅ 80%+ of agents passing their tier threshold
✅ Incident rate down 30% (agents more reliable)
✅ New agents assessed in parallel with development
✅ Assessment process integrated into engineering culture
✅ Regulatory feedback positive (compliance aligned)
✅ Zero CRITICAL gaps in production
```

---

## Getting Help

**If you're stuck:**

1. **Understanding a criterion?** → Refer to `agent-skills-assessment-framework.md` (Parts 3–8)
2. **How to score something?** → Check `agent-assessment-checklist.md` (scoring guide at bottom)
3. **Portfolio-level question?** → Look at `agent-assessment-tracker.csv` (examples + formulas)
4. **Operational question?** → Read `framework-implementation-guide.md` (phases + FAQ)
5. **Not in any docs?** → Ask your domain lead or Assessment Coordinator

---

## Next Actions

**This week:**

- [ ] Read this README
- [ ] Share all four documents with assessment leads
- [ ] Schedule 1-hour kickoff meeting
- [ ] Appoint Assessment Coordinator
- [ ] Copy tracker CSV into Google Sheets

**Week 2:**

- [ ] Assess your 3 highest-risk agents (Tier 1)
- [ ] Identify gaps
- [ ] Plan remediation timeline

**Week 3+:**

- [ ] Assess remaining agents (all 18)
- [ ] Publish results
- [ ] Begin remediation cycles

---

**Ready? Pick a Tier 1 agent and get started.**

**Questions? Slack the assessment team.**
