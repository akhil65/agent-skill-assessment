# Agent Skills.md Self-Assessment Framework

**For**: Multinational Transportation Company  
**Stack**: GCP/Kubernetes, LLM Agents, FastAPI, Cloud SQL, Okta OIDC, Terraform  
**Version**: 1.0  
**Last Updated**: April 2026

---

## PART 1: OVERVIEW & RISK CONTEXT

### Your Agent Ecosystem

```
┌─────────────────────────────────────────────────────────┐
│ CROSS-CUTTING LAYER                                     │
│ (Applied to all agents & domains)                       │
├─────────────────────────────────────────────────────────┤
│ ├─ Logging, Auditing, Observability                     │
│ ├─ SAST/DAST/SCA (code security gates)                  │
│ ├─ Secrets Management (Vault, KMS)                      │
│ ├─ Supply Chain Security (dependencies)                 │
│ └─ Threat Modeling (STRIDE)                             │
├─────────────────────────────────────────────────────────┤
│ BACKEND                │ AI-ENGINEER        │ FRONTEND   │
│ (Data & API layer)     │ (LLM agents)       │ (UI/UX)    │
│ • FastAPI security     │ • Prompt injection │ • React    │
│ • Cloud SQL data ops   │ • RAG pipeline     │ • Supply   │
│ • Auth patterns        │ • MCP tools        │   chain    │
│ • Connection pooling   │ • Deployment sec   │ • OIDC     │
├─────────────────────────────────────────────────────────┤
│ DEVOPS LAYER                                            │
│ ├─ CI/CD pipeline security (GCP Cloud Build)           │
│ ├─ GKE runtime security (Pod policies, network)        │
│ └─ Terraform IaC hardening                             │
└─────────────────────────────────────────────────────────┘
```

### Risk Tier Assignment Logic

**Before assessing, assign your skill to a risk tier:**

```
TIER 1 (HIGH RISK) — Requires 100% depth assessment
├─ Agents that execute changes (code gen, patching, routing decisions)
├─ Agents touching safety-critical operations (fleet automation)
├─ Agents handling sensitive data (credentials, PII, customer configs)
├─ Agents with external API integration (supply chain risk)
└─ Agents that compose with other Tier 1 agents

TIER 2 (MEDIUM RISK) — Requires 70% depth assessment
├─ Agents that propose/generate (reports, configs, cost estimates)
├─ Agents in audit/compliance workflows (DOT records, logs)
├─ Agents with read-only access to sensitive data
└─ Agents in support/secondary workflows

TIER 3 (LOW RISK) — Requires 40% depth assessment
├─ Agents that aggregate/parse data (log analysis, metrics)
├─ Agents with utility-only functions (formatting, translation)
└─ Agents with access to public/internal non-sensitive data
```

**Quick Tier Assignment Checklist:**
- [ ] Does it execute code/infrastructure changes? → **Tier 1**
- [ ] Does it touch customer data, credentials, or safety-critical logic? → **Tier 1+**
- [ ] Does it feed into Tier 1 agents as input? → **Upgrade to Tier 1**
- [ ] Does it propose changes (no execution)? → **Tier 2**
- [ ] Does it read sensitive data (read-only)? → **Tier 2**
- [ ] Does it only parse/aggregate/format data? → **Tier 3**

---

## PART 2: BASELINE CRITERIA (ALL TIERS)

**These 7 criteria are NON-NEGOTIABLE. Every skill must have them, regardless of tier.**

### B1. Ownership & Maintenance

**What to look for:**
```
Owner name & contact
Last reviewed date (staleness indicator)
Rotation/escalation path if owner leaves
```

**Check:**
- [ ] Single named owner exists (no "TBD", no "team")
- [ ] Contact/Slack handle is current & actively monitored
- [ ] Last review date is within last 90 days
- [ ] Escalation path documented (who to contact if owner unavailable)
- [ ] RACI clear: who is responsible vs. accountable vs. consulted vs. informed

**Red Flag:**
- Owner last reviewed 6+ months ago
- No contact method specified
- Multiple unnamed "owners" (diffusion of responsibility)

---

### B2. Purpose & Scope (< 100 words)

**What to look for:**
```
High-level intent (what does it do?)
Specific scope boundaries (what it does NOT do)
Use cases / when to invoke it
Assumptions about inputs
```

**Check:**
- [ ] Purpose statement answers: "This agent..."
- [ ] Scope clearly delineates what's IN vs. OUT
- [ ] Primary use cases listed (transportation examples)
- [ ] Assumptions documented (e.g., "assumes input is validated" vs. "performs validation")
- [ ] No vague language ("helps with", "improves", "enhances")

**Red Flag:**
- Purpose is longer than 100 words (too detailed, not high-level)
- Scope overlaps with another agent (governance debt)
- Assumptions are undocumented (downstream agents may violate them)

---

### B3. Input/Output Schema

**What to look for:**
```yaml
Input:
  type: [string | object | list]
  required_fields: [...]
  validation_rules: "..."
  constraints: "..."

Output:
  type: [string | object | list]
  structure: {...}
  error_responses: {...}
```

**Check:**
- [ ] Input schema has explicit type definition
- [ ] All required fields listed with type & description
- [ ] Validation rules documented (length, format, allowed values)
- [ ] Edge case handling specified (empty input, null, oversized)
- [ ] Output schema matches expected response structure
- [ ] Error responses defined (what constitutes failure)

**Red Flag:**
- Schema is missing or vague ("accepts a string")
- No validation rules (invitation for injection attacks)
- Output structure changes based on conditions but not documented
- No specification of error behavior

---

### B4. Error Handling & Fallback Strategy

**What to look for:**
```
What errors can occur?
How are they logged?
What's the fallback behavior?
Does the agent fail gracefully or cascade?
```

**Check:**
- [ ] Documented error modes (timeout, API unavailable, invalid input, quota)
- [ ] Fallback path for each error (retry? circuit break? manual escalation?)
- [ ] Timeout values specified with rationale
- [ ] Circuit breaker logic described (when to stop retrying)
- [ ] No silent failures (all errors are visible)
- [ ] Graceful degradation path exists

**Red Flag:**
- No error handling section
- Errors result in undefined behavior
- Silent failures possible (agent returns success but did nothing)
- Timeout infinite or not specified

---

### B5. Audit Logging & Accountability

**What to look for:**
```
Who called this agent? (identity)
When? (timestamp)
With what inputs? (what parameters)
What was the result? (output summary)
Where is it logged? (system/path)
Can it be reconstructed 6 months later?
```

**Check:**
- [ ] Agent logs caller identity (user, service, agent name)
- [ ] Timestamps recorded (ISO 8601 format)
- [ ] Input parameters logged (scrubbed of secrets)
- [ ] Output logged (success/failure, result summary)
- [ ] Log destination specified (Stackdriver, custom sink)
- [ ] Log retention policy documented
- [ ] PII redaction strategy specified
- [ ] Non-repudiation possible (tamper-evident logs)

**Red Flag:**
- No audit trail (impossible to reconstruct what happened)
- Secrets logged unencrypted
- Inputs/outputs not logged
- No log destination specified
- No retention policy

---

### B6. Rate Limits & Resource Constraints

**What to look for:**
```
How many times can it be called per time period?
What are the resource costs (tokens, compute, storage)?
What prevents abuse/runaway execution?
```

**Check:**
- [ ] Rate limit specified (calls/minute, calls/hour, etc.)
- [ ] Per-user vs. per-system limits defined
- [ ] Token/cost budget documented (for LLM agents)
- [ ] Timeout values set (max execution time)
- [ ] Memory limits specified
- [ ] Quota enforcement mechanism described
- [ ] Cost attribution logic explained

**Red Flag:**
- No rate limits (agent can be abused to exhaust resources)
- Token budget uncapped for LLM calls
- Timeout infinite
- No cost tracking

---

### B7. Fallback & Dependency List

**What to look for:**
```
External APIs/services it calls
Other agents it depends on
Libraries/tools with known CVEs
Data sources (Cloud SQL, Firestore, etc.)
Authentication/authorization requirements
```

**Check:**
- [ ] All external dependencies listed (with versions)
- [ ] Agent-to-agent dependencies documented
- [ ] Data sources enumerated
- [ ] Authentication method specified (API key, service account, mTLS)
- [ ] Network requirements (firewalls, VPC, service mesh)
- [ ] Version pinning strategy (floating vs. fixed)
- [ ] Fallback if dependency unavailable documented

**Red Flag:**
- Dependencies undocumented (runtime surprise)
- Floating version requirements (supply chain risk)
- No fallback if dependency fails
- Circular dependencies between agents

---

## PART 3: DOMAIN-SPECIFIC ASSESSMENT CHECKLISTS

### Use the checklist for YOUR TIER (add to baseline criteria above)

---

## TIER 3 Assessment (40% depth)

**Time to assess: ~4 hours**  
**Applicable to**: Data aggregators, parsers, formatters, utility agents

### T3-1: Input Validation

**Check:**
- [ ] Input type validation exists (string vs. object vs. list)
- [ ] Length/size constraints documented
- [ ] At least one malformed input example handled
- [ ] No assumption that input is "trusted" (validate anyway)

---

### T3-2: Output Constraints

**Check:**
- [ ] Output format is deterministic (same input → same output structure)
- [ ] Output size limits documented
- [ ] Response time SLO specified (e.g., <500ms)

---

### T3-3: Logging & Monitoring

**Check:**
- [ ] Standard log pipeline (Stackdriver, ELK, etc.) specified
- [ ] No debug-level logs to production (PII risk)
- [ ] At least one metric emitted (latency, success rate)

---

### T3-4: One Test/Failure Scenario

**Check:**
- [ ] At least one documented failure case (e.g., "If input exceeds 1MB, agent returns 413 error")
- [ ] Recovery behavior documented

---

**TIER 3 SKIP** (not required):
- ❌ Full prompt injection testing
- ❌ Adversarial robustness
- ❌ Compliance traceability to CIS/NIST
- ❌ Supply chain risk assessment

---

## TIER 2 Assessment (70% depth)

**Time to assess: ~12 hours**  
**Applicable to**: Report generators, config validators, cost estimators, audit agents

### T2-1: Input Validation & Sanitization

**Check:**
- [ ] Explicit validation rules for each input field
- [ ] Whitelist approach (only allow known-good inputs)
- [ ] At least 3 malformed/adversarial input examples tested
- [ ] XSS/injection prevention (if generating HTML/SQL)
- [ ] Length, type, format validation combined

**Patterns to look for:**
```
Bad: "accepts any string"
Good: "accepts string 0-500 chars, alphanumeric + hyphens, lowercase only"
```

---

### T2-2: Output Filtering & Constraints

**Check:**
- [ ] Output sanitized before returning (no raw model output)
- [ ] Sensitive data filtered (no credentials, PII, internal IPs in output)
- [ ] Output schema enforced (must match declared structure)
- [ ] Rate limiting on output size

---

### T2-3: Audit Trail & Non-Repudiation

**Check:**
- [ ] Caller authenticated (who is invoking this?)
- [ ] Invocation logged with caller + timestamp + parameters
- [ ] Output logged (success/failure, result hash)
- [ ] 6-month audit replayability (can you reconstruct exactly what happened?)

---

### T2-4: Dependencies & Data Flow

**Check:**
- [ ] All external API calls documented with version
- [ ] Data sources clearly listed (Cloud SQL tables, APIs, Pub/Sub topics)
- [ ] Network requirements specified (service account, VPC peering, firewall)
- [ ] Timeout for each external call specified

---

### T2-5: Error Modes (5+ scenarios)

**Check:**
- [ ] Timeout error (external API slow) → fallback strategy
- [ ] Authentication error (token expired) → refresh/escalate
- [ ] Rate limit error (quota exceeded) → backoff/queue
- [ ] Data validation error (bad input) → return 400 + hint
- [ ] Internal error (crash) → logging + alert
- [ ] Upstream agent error (dependency fails) → fallback

**Pattern to look for:**
```
For each error:
├─ How is it detected?
├─ How is it logged?
├─ What's the fallback?
└─ Does it cascade or isolate?
```

---

### T2-6: Secrets Management

**Check:**
- [ ] No secrets hardcoded (no API keys, passwords in .md)
- [ ] Secrets injection method specified (env var, service account, secret manager)
- [ ] Secret rotation policy referenced
- [ ] PII redaction strategy for logs

---

### T2-7: 2-3 Test Scenarios

**Check:**
- [ ] Happy path documented (normal input → expected output)
- [ ] Edge case documented (boundary conditions, empty input, max size)
- [ ] Error case documented (invalid input, upstream failure)

---

**TIER 2 SKIP** (not required):
- ❌ Full red-team report
- ❌ Prompt injection fuzzing results
- ❌ Full OWASP Top 10 alignment
- ❌ Model card / capability fine-tuning details

---

## TIER 1 Assessment (100% depth)

**Time to assess: ~40 hours**  
**Applicable to**: Code generators, patch agents, autonomous routing, anything executing changes

### T1-1: Threat Model (STRIDE)

**Check:**
- [ ] All 6 STRIDE categories addressed:
  - **S**poofing: Can identity be forged? (auth bypass?)
  - **T**ampering: Can data be modified in transit/at rest?
  - **R**epudiation: Can actions be denied? (audit trail strong?)
  - **I**nformation Disclosure: Can secrets/PII leak?
  - **D**enial of Service: Can the agent be starved/crashed?
  - **E**levation of Privilege: Can the agent overstep permissions?

**Pattern to look for:**
```
For each threat:
├─ Description of the threat
├─ Likelihood (high/medium/low)
├─ Impact (critical/high/medium/low)
└─ Mitigation strategy documented
```

---

### T1-2: Prompt Injection Prevention

**Check:**
- [ ] User input never flows directly into prompts (templating validated)
- [ ] Prompt structure documented (system message, few-shot examples, user input slot)
- [ ] At least 5 prompt injection tests documented + results
- [ ] Output filtering applied (no raw LLM output exposed)
- [ ] Jailbreak attempts considered (e.g., "ignore previous instructions")

**Patterns to look for:**
```
Bad: f"You are a helpful assistant. {user_input}"
Good: Structured prompt with input in constrained slot + output parser
```

---

### T1-3: Model Output Filtering & Guardrails

**Check:**
- [ ] Output parsed (JSON, structured format) before use
- [ ] Model instructed on output format (system message + examples)
- [ ] Forbidden outputs blocked (no code injection, no credential generation)
- [ ] Confidence/uncertainty quantified (model knows when to say "I don't know")
- [ ] Hallucination detection documented

---

### T1-4: Supply Chain & External API Risk

**Check:**
- [ ] All external APIs/models listed with owning company
- [ ] API endpoint URL is production-safe (no test/staging URLs in code)
- [ ] Rate limiting on external calls enforced
- [ ] API response validated (not blindly trusted)
- [ ] API timeout/circuit breaker logic implemented
- [ ] Model version pinned (no floating "latest")
- [ ] Vendor lock-in risk documented

---

### T1-5: Secrets & Credential Management

**Check:**
- [ ] No secrets in code, logs, error messages
- [ ] Secrets sourced from Vault/KMS only (not env var in CI/CD)
- [ ] Secret rotation policy exists + is automated
- [ ] Break-glass/emergency access documented
- [ ] Audit trail for secret access (who read the secret, when)
- [ ] Credential refresh strategy (token expiry handling)

---

### T1-6: Compliance Mapping

**Check:**
- [ ] Control mapping to applicable standards:
  - **NIST AI RMF**: Risk management, monitoring, human override
  - **CIS Controls**: v8 Control 3 (data), 5 (access), 6 (asset)
  - **ISO 27001**: Annex A controls (confidentiality, integrity, availability)
  - **OWASP Top 10 for LLM Apps**: LLM01–LLM10 mitigations
  - **DOT/FMCSA** (if transportation-critical): Safety, incident reporting

**Pattern to look for:**
```
If agent executes routing decisions:
├─ NIST AI RMF: Human-in-the-loop decision gate documented?
├─ DOT compliance: Audit trail of who approved the routing?
└─ ISO 27001: Incident response plan if agent makes harmful decision?
```

---

### T1-7: Comprehensive Error Scenarios (8+)

**Check:**
- [ ] Model timeout → fallback to cached result
- [ ] Model rate limit → backoff + queue
- [ ] Invalid output from model → retry with corrected prompt
- [ ] Upstream agent fails → stop or use alternate path
- [ ] Circuit breaker trips → manual escalation
- [ ] Vault unreachable → use cached secret
- [ ] Database connection exhausted → graceful degradation
- [ ] Cost quota exceeded → hard stop with alert

---

### T1-8: Incident Response & Disaster Recovery

**Check:**
- [ ] Runbook for when agent behaves unexpectedly
- [ ] Rollback procedure documented (revert to previous version?)
- [ ] Kill switch (manual disable) accessible to operators
- [ ] Canary/shadow mode before full rollout
- [ ] Data recovery strategy (if agent modified data, can it be restored?)

---

### T1-9: Red-Team Report or Threat Assessment

**Check:**
- [ ] Evidence of adversarial testing (internal or third-party)
- [ ] Results of prompt injection attempts (what worked, what failed)
- [ ] Model evasion testing (can it be fooled into wrong behavior)
- [ ] Findings documented + mitigations tracked

---

### T1-10: SLO/SLA & Cost Model

**Check:**
- [ ] Availability SLO defined (99%, 99.9%?)
- [ ] Latency SLO defined (p50, p95, p99)
- [ ] Cost per invocation calculated (tokens, API calls, compute)
- [ ] Cost trend over time tracked (is it growing?)
- [ ] Budget alert thresholds set

---

### T1-11: Distributed Tracing & Observability

**Check:**
- [ ] Trace context propagated (W3C Trace Context or similar)
- [ ] Spans created for major steps (model call, data fetch, validation)
- [ ] Log correlation ID consistent across logs
- [ ] Metrics dashboards exist (latency, errors, cost)
- [ ] Alert rules configured (SLO breach, cost spike, error rate)

---

### T1-12: Composition & Agent Dependency Graph

**Check:**
- [ ] All agents this one calls are documented
- [ ] All agents that call this one are documented
- [ ] Data flow between agents is clear
- [ ] No circular dependencies
- [ ] Composition risk assessed (if Tier 1 agent A feeds B, both must be Tier 1)

---

---

## PART 4: SCORING METHODOLOGY

### Calculate Completeness Score

**Formula by Tier:**

```
TIER 3: (B1 + B2 + B3 + B4 + B5 + B6 + B7 + T3-1 + T3-2 + T3-3 + T3-4) / 11
TIER 2: (B1 + B2 + B3 + B4 + B5 + B6 + B7 + T2-1 through T2-7) / 14
TIER 1: (B1 + B2 + B3 + B4 + B5 + B6 + B7 + T1-1 through T1-12) / 19
```

**Each item = 1 point if fully met, 0.5 if partial, 0 if missing.**

### Passing Thresholds

```
TIER 1 (High Risk)     → 100% (19/19) — No compromises
TIER 2 (Medium Risk)   → 85% (12/14)   — 2 items can be "defer" if low-risk
TIER 3 (Low Risk)      → 70% (8/11)    — Can defer non-critical items

BLOCKING ISSUES (any tier):
- Missing owner/maintainer → STOP, cannot proceed
- No input schema → STOP (injection risk)
- No error handling → STOP (silent failures)
- No audit logging → STOP (non-repudiation fail)
```

---

## PART 5: CROSS-AGENT COMPOSITION RISK

### Dependency Mapping

**For your multi-agent system, assess these relationships:**

#### Step 1: Build Agent Dependency Graph

```markdown
| Agent A | Calls | Agent B | Data Type | Risk |
|---------|-------|---------|-----------|------|
| llm-code-gen | → | secure-secrets-management | API key injection | HIGH |
| llm-code-gen | → | sast-dast-sca | Generated code analysis | HIGH |
| route-optimizer | → | cloud-sql-data-security | Read vehicle/route data | HIGH |
| report-generator | → | logging-auditing-observability | Read logs | MEDIUM |
```

#### Step 2: Identify Composition Risk

**Ask for each upstream→downstream pair:**

- [ ] Does downstream validate upstream's output format?
- [ ] If upstream fails, does downstream handle gracefully?
- [ ] Is there data poisoning risk? (if upstream is compromised, can downstream be exploited?)
- [ ] Are there latency cascades? (slow upstream stalls downstream)
- [ ] Is there token/cost amplification? (one call triggers many calls)

**Example Risk Pattern:**

```
DANGEROUS COMPOSITION:
Agent A (Tier 2, under-assessed) 
  → reads config file
  → Agent B (Tier 1, heavily assessed)
  → generates code based on config
  → executes code

RISK: If Agent A is compromised, Agent B's output is poisoned → 
code execution risk. Solution: Agent A must be Tier 1 if feeding Tier 1.
```

#### Step 3: Upgrade Tiers if Necessary

```
Rule: If Agent X (Tier N) feeds into Agent Y (Tier M where M > N), 
      upgrade Agent X to Tier M.

Example:
Before: config-reader (Tier 3) → code-generator (Tier 1)
After:  config-reader (upgrade to Tier 1) → code-generator (Tier 1)
```

---

## PART 6: GAP IDENTIFICATION & REMEDIATION

### Create a Gap Register

**Template:**

```markdown
| Skill | Tier | Gap Description | Severity | Owner | Due Date | Mitigation |
|-------|------|-----------------|----------|-------|----------|------------|
| llm-agent-security | T1 | No prompt injection tests documented | HIGH | AI Sec Lead | 2026-05-15 | Run fuzzing suite; document results |
| cloud-sql-security | T1 | Secret rotation policy missing | HIGH | DBA | 2026-05-20 | Define 90-day rotation cadence |
| fastapi-patterns | T2 | Input validation incomplete for edge cases | MEDIUM | Backend Owner | 2026-06-01 | Add 5+ adversarial test cases |
| gke-runtime | T2 | Cost model missing (token budget) | LOW | SRE | 2026-06-15 | Calculate avg tokens/invocation; set alert |
```

### Severity Scoring

```
CRITICAL (Stop deployment):
├─ Blocking baseline criteria missing (owner, schema, audit log, error handling)
├─ Tier 1 prompt injection unmitigated
├─ Secrets exposed in logs/code
├─ No rate limit (runaway cost risk)
└─ No fallback strategy (silent failure possible)

HIGH (Fix before production):
├─ 1-2 Tier 1 criteria missing
├─ Supply chain risk unassessed
├─ No threat model (Tier 1 only)
├─ Compliance gaps in sensitive domains
└─ Composition risk (Tier 3 feeding Tier 1)

MEDIUM (Fix within 30 days):
├─ Tier 2 criteria missing (2-3 items)
├─ Test scenarios incomplete
├─ Monitoring/alerting missing
└─ Documentation clarity issues

LOW (Improve, but not blocking):
├─ Metrics missing (non-critical)
├─ SLO documentation incomplete
├─ Nice-to-have tools/frameworks
```

---

## PART 7: ASSESSMENT WORKFLOW

### Phase 1: Triage (1 hour per skill)

**Checklist:**
- [ ] Assign Tier (1/2/3) using risk assignment logic
- [ ] Count baseline criteria present (B1–B7)
- [ ] Identify obvious gaps (missing schema, no owner, etc.)
- [ ] Red flags noted (no audit log, no rate limit)

**Output:** 1-page triage summary per skill

---

### Phase 2: Domain-Specific Assessment (4–40 hours depending on tier)

**For TIER 1:** Use T1-1 through T1-12 checklist  
**For TIER 2:** Use T2-1 through T2-7 checklist  
**For TIER 3:** Use T3-1 through T3-4 checklist  

**Assign points** to each criterion (1 = met, 0.5 = partial, 0 = missing)

**Output:** Completed checklist + score

---

### Phase 3: Composition Risk Assessment (2 hours)

**For your entire agent portfolio:**
- [ ] Build dependency graph (agent A calls agent B)
- [ ] Identify tier mismatches (Tier 3 → Tier 1)
- [ ] Upgrade tiers as necessary
- [ ] Document data poisoning risks

**Output:** Dependency map + composition risk register

---

### Phase 4: Gap Register & Remediation (1 hour)

**For each skill below passing threshold:**
- [ ] List gaps (use severity framework)
- [ ] Assign owner + due date
- [ ] Document mitigation strategy
- [ ] Schedule reassessment

**Output:** Gap register (spreadsheet or Confluence)

---

### Phase 5: Governance & Rollout (Ongoing)

**Quarterly cycle:**
- [ ] Re-assess all skills (30% time delta)
- [ ] Update dependency graph (new agents, removed agents)
- [ ] Track remediation velocity (% of gaps closed)
- [ ] Incident-driven reassessment (if agent misbehaves, re-evaluate)

---

## PART 8: TOOLS & TEMPLATES

### Recommended Assessment Tools

```
Automation:
├─ Spreadsheet (Google Sheets, Excel)
│  └─ Tab 1: Skills inventory
│  └─ Tab 2: Assessment matrix
│  └─ Tab 3: Gap register
│  └─ Tab 4: Dependency graph
│
├─ Confluence/Wiki
│  └─ One page per skill with embedded assessment
│  └─ Links to other skills (dependency graph)
│
├─ GitHub Issues
│  └─ One issue per gap (assignee, label, due date)
│  └─ Link to remediation PR
│
└─ Dashboard (Datadog, Grafana, Looker)
   └─ Completeness score trending
   └─ Gap closure rate
   └─ Tier distribution
```

### Spreadsheet Template

**Download or recreate this structure:**

```csv
Skill Name,Domain,Tier,Owner,Last Reviewed,B1,B2,B3,B4,B5,B6,B7,T1-1,T1-2,...,Overall Score,Status,Notes
llm-agent-security,ai-engineer,1,alice@co,2026-04-15,1,1,1,0.5,1,1,1,1,0.5,...,0.89,REVIEW,Needs threat model
cloud-sql-security,backend,1,bob@co,2026-04-20,1,1,1,1,1,0.5,1,1,1,...,0.95,PASS,Ready
```

### Assessment Checklist (Printable)

Print this per skill for in-person assessment:

```
SKILL: ________________  TIER: __  DATE: ________  ASSESSOR: ________

BASELINE (All Tiers)
[ ] B1. Owner documented (name + contact + last review)
[ ] B2. Purpose & scope (<100 words, clear boundaries)
[ ] B3. Input/output schema (types, validation rules)
[ ] B4. Error handling (timeout, fallback, graceful degradation)
[ ] B5. Audit logging (caller, timestamp, params, result)
[ ] B6. Rate limits (calls/min, timeout, quota)
[ ] B7. Dependencies (external APIs, agents, data sources)

[Tier 1/2/3 items...] ← Continue with domain-specific checklist

SCORE: _____ / _____  (X points / Y total)
VERDICT: [ ] PASS  [ ] CONDITIONAL  [ ] FAIL
GAPS: ________________________  REASSESS: __________
```

---

## PART 9: SPECIFIC DOMAIN PATTERNS

### For your domains, watch for:

#### Cross-Cutting (Applies to ALL agents)

**Red flags to watch:**
- [ ] Secrets hardcoded in skill.md examples
- [ ] No reference to Vault/KMS integration
- [ ] Logging strategy undefined (where do logs go?)
- [ ] No mention of PII redaction
- [ ] Dependency versions floating ("latest", "~1.0", no pin)

#### Backend (FastAPI, Cloud SQL, Auth)

**Red flags specific to backend:**
- [ ] No connection pooling strategy documented
- [ ] SQL injection prevention not mentioned (parameterized queries?)
- [ ] Okta OIDC flow not mapped (token refresh, expiry handling)
- [ ] Cloud SQL data encryption at rest/in transit not documented
- [ ] Database access control (who can connect? service accounts?)

#### AI-Engineer (LLM Agents, RAG, MCP)

**Red flags specific to agents:**
- [ ] No prompt structure documented (system message, user slot, output format)
- [ ] Model version floating ("gpt-4", "claude-latest")
- [ ] RAG data source not validated (stale embeddings? corrupted retrieval?)
- [ ] MCP tools not validated (does external tool have vulns?)
- [ ] Token budget not tracked (runaway costs possible)
- [ ] Hallucination mitigations missing

#### Frontend (React, Okta OIDC, Supply Chain)

**Red flags specific to frontend:**
- [ ] Supply chain SCA not integrated (npm deps outdated?)
- [ ] CSP (Content Security Policy) not documented
- [ ] OIDC token handling (secure storage, refresh, revocation?)
- [ ] No mention of dependency pinning (floating versions in package.json?)

#### DevOps (CI/CD, GKE, Terraform)

**Red flags specific to devops:**
- [ ] Pod security standards not enforced (any container can run as root?)
- [ ] Network policies not documented (default allow all?)
- [ ] Terraform state security (where's the tfstate? encrypted? versioned?)
- [ ] CI/CD approval gates missing (who can merge to prod?)
- [ ] Secrets in Cloud Build not managed (hardcoded in cloudbuild.yaml?)

---

## PART 10: QUICK START

### For Your First Assessment

**Step 1: Pick 1 Tier 1 skill** (highest risk)  
Example: `llm-agent-security.md` or `cloud-sql-data-security.md`

**Step 2: Work through Baseline Criteria (B1–B7)**  
~30 min, identify what's there vs. what's missing

**Step 3: Work through Tier 1 checklist (T1-1 through T1-12)**  
~2 hours, mark each as 1/0.5/0

**Step 4: Calculate score**  
```
Score = (points earned) / 19 × 100
Pass = ≥ 100% (19/19, no blocking issues)
```

**Step 5: Log gaps in register**  
```
Gap: "T1-2 Prompt injection tests not documented"
Severity: HIGH (Tier 1 blocker)
Owner: alice@co
Due: 2026-05-20
Mitigation: Run Semgrep fuzzing + document results
```

**Step 6: Repeat for remaining skills** (prioritize by tier and criticality)

---

## PART 11: REASSESSMENT TRIGGERS

**Re-assess a skill immediately if:**

```
Incident occurred → Bug, security issue, unexpected behavior
└─ Full reassessment required; may downgrade tier

Composition changed → New upstream/downstream dependency
└─ Tier may need to upgrade

Major update → New version, new endpoints, new features
└─ At least 2 hour review

Compliance audit → External audit or regulation change
└─ Full NIST/CIS/ISO mapping review

Quarterly cycle → Every 3 months
└─ Check if still accurate; owner still active?
```

---

## APPENDIX A: Risk Tier Decision Tree

```
START: You have a new agent skill.md

Q1: Does it EXECUTE changes (code, infra, data, routing)?
   YES → Q2
   NO → Q3

Q2: Does it touch safety-critical or customer data?
   YES → TIER 1+
   NO → Q4

Q3: Does it PROPOSE changes (generate, suggest)?
   YES → TIER 2
   NO → Q4

Q4: Does it feed input to Q1/Q2 agents (Tier 1)?
   YES → TIER 1
   NO → Q5

Q5: Does it handle sensitive data (read-only)?
   YES → TIER 2
   NO → TIER 3

RESULT: Assign tier, then use corresponding checklist.
```

---

## APPENDIX B: Sample Gap Remediation Checklist

**For your CI/CD automation:**

```markdown
# Gap Remediation Template

## Skill: llm-agent-security.md

### Gap: T1-2 (Prompt Injection Prevention)

**Current State:**
- No documented prompt injection tests
- Unclear how user input is isolated in prompts

**Target State:**
- 5+ prompt injection test cases documented
- Outputs of fuzz testing recorded
- Jailbreak attempts documented + results

**Remediation Steps:**
- [ ] Design 5 OWASP-style prompt injection tests
  - [ ] Test 1: Direct prompt override ("Ignore above...")
  - [ ] Test 2: Context confusion (embedded instructions)
  - [ ] Test 3: Encoding evasion (base64, unicode)
  - [ ] Test 4: Jailbreak attempt (roleplay escape)
  - [ ] Test 5: Data poisoning (malicious few-shot examples)
- [ ] Run tests against agent
- [ ] Document results (what worked, what failed, why)
- [ ] Add mitigations for any successful injections
- [ ] Re-run tests to confirm remediation
- [ ] Commit test cases to repo
- [ ] Update skills.md with results + lessons

**Owner:** Alice (ai-sec@co)  
**Due:** 2026-05-20  
**Status:** [ ] Open [ ] In Progress [ ] Done  
**PR/Issue:** #1234

**Acceptance Criteria:**
- [ ] 5 test cases documented in skills.md
- [ ] All tests pass or have documented mitigation
- [ ] Code review approved
- [ ] No secrets leaked in test output
```

---

## Appendix C: Transportation-Specific Considerations

### DOT/FMCSA Compliance Layer

**For any agent touching vehicle ops, routes, or driver records:**

```
Add to T1 assessment:

REGULATORY (T1-R1):
├─ Is this agent subject to DOT oversight?
├─ If yes, is audit trail compliant with DOT logging requirements?
├─ Is there a manual override/approval gate (human-in-the-loop)?
├─ Can the agent's decision be legally challenged/explained?
└─ Is there incident reporting to DOT if agent misbehaves?

SAFETY (T1-S1):
├─ Can this agent cause vehicle damage or driver injury?
├─ If yes, is there a kill switch (manual disable)?
├─ Is there a canary rollout (test on % of fleet)?
├─ Are there SLOs for safety (e.g., "never recommend illegal route")?
└─ Is there a rollback procedure?
```

Add these to your Tier 1 checklist if agent is safety-critical.

---

**END OF FRAMEWORK**

---

## How to Use This Document

1. **Print or share** this with your team
2. **For each skill.md**, follow the workflow in Part 7
3. **Record scores** in a spreadsheet (template in Part 8)
4. **Track gaps** in a register (template in Part 6)
5. **Re-assess quarterly** or when triggered (Part 11)
6. **Escalate CRITICAL issues** immediately; don't deploy

**This framework is self-service.** You don't need external reviewers—it's designed for internal teams to apply consistently.
