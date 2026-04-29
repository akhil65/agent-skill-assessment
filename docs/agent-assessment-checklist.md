# AGENT SKILLS.MD ASSESSMENT QUICK REFERENCE

**Print this and use during assessment. Each item = 1 point (or 0.5 for partial).**

---

## SKILL INFO
```
Name: ________________________________
Domain: ________________________________
Tier: [ ] 1 (High Risk)  [ ] 2 (Medium)  [ ] 3 (Low)
Owner: ________________________________
Assessor: ____________________  Date: __________
```

---

## BASELINE CRITERIA (ALL TIERS - 7 items)

### B1: Ownership & Maintenance
- [ ] Owner name documented (not "TBD")
- [ ] Contact/Slack handle is current
- [ ] Last reviewed date within 90 days
- [ ] Escalation path defined
- [ ] RACI clear (responsible/accountable/consulted/informed)
**Score: ___ / 5**

### B2: Purpose & Scope
- [ ] Purpose answers "This agent..."
- [ ] Scope clearly IN vs. OUT
- [ ] Primary use cases listed
- [ ] Assumptions documented
- [ ] No vague language
**Score: ___ / 5**

### B3: Input/Output Schema
- [ ] Input type defined (string/object/list)
- [ ] Required fields listed
- [ ] Validation rules specified
- [ ] Output schema documented
- [ ] Error responses defined
**Score: ___ / 5**

### B4: Error Handling
- [ ] 5+ error modes documented (timeout, auth, quota, validation, crash)
- [ ] Fallback for each error specified
- [ ] Timeout values documented
- [ ] Circuit breaker logic described
- [ ] No silent failures
**Score: ___ / 5**

### B5: Audit Logging
- [ ] Caller identity logged
- [ ] Timestamps recorded (ISO 8601)
- [ ] Input parameters logged (secrets scrubbed)
- [ ] Output/result logged
- [ ] Log destination specified
- [ ] PII redaction strategy documented
- [ ] Non-repudiation possible (logs tamper-evident)
**Score: ___ / 7**

### B6: Rate Limits & Quotas
- [ ] Rate limit specified (calls/min, calls/hour)
- [ ] Per-user vs. per-system limits defined
- [ ] Token/cost budget documented (if LLM agent)
- [ ] Timeout values set
- [ ] Memory limits specified
- [ ] Quota enforcement mechanism described
- [ ] Cost attribution logic explained
**Score: ___ / 7**

### B7: Dependencies List
- [ ] All external APIs/services listed with versions
- [ ] Agent-to-agent dependencies documented
- [ ] Data sources enumerated (Cloud SQL, Firestore, Pub/Sub)
- [ ] Authentication method specified
- [ ] Network requirements documented (VPC, firewall, mTLS)
- [ ] Version pinning strategy (floating vs. fixed)
- [ ] Fallback if dependency unavailable
**Score: ___ / 7**

---

**BASELINE TOTAL: ___ / 36 points**

---

## TIER 3 ONLY (If Tier 3, add these 4 items)

### T3-1: Input Validation
- [ ] Type validation exists
- [ ] Length/size constraints documented
- [ ] 1+ malformed input example handled
- [ ] Input not blindly trusted
**Score: ___ / 4**

### T3-2: Output Constraints
- [ ] Output deterministic (same input → same structure)
- [ ] Output size limits documented
- [ ] Response time SLO specified
**Score: ___ / 3**

### T3-3: Logging & Monitoring
- [ ] Standard log pipeline specified
- [ ] No debug-level logs to production
- [ ] 1+ metric emitted (latency, success rate)
**Score: ___ / 3**

### T3-4: Test/Failure Scenario
- [ ] 1+ failure case documented with recovery behavior
**Score: ___ / 1**

---

**TIER 3 TOTAL: ___ / 11 points**  
**PASSING THRESHOLD: 8/11 (70%)**

---

## TIER 2 ONLY (If Tier 2, add these 7 items)

### T2-1: Input Validation & Sanitization
- [ ] Explicit validation rules per field
- [ ] Whitelist approach (only known-good inputs)
- [ ] 3+ adversarial/malformed examples tested
- [ ] XSS/injection prevention documented
- [ ] Length + type + format validation combined
**Score: ___ / 5**

### T2-2: Output Filtering & Constraints
- [ ] Output sanitized before returning
- [ ] Sensitive data filtered (no creds, PII, internal IPs)
- [ ] Output schema enforced
- [ ] Rate limiting on output size
**Score: ___ / 4**

### T2-3: Audit Trail & Non-Repudiation
- [ ] Caller authenticated (who invoked?)
- [ ] Invocation logged (caller + timestamp + params)
- [ ] Output logged (success/failure, result hash)
- [ ] 6-month audit replayability
**Score: ___ / 4**

### T2-4: Dependencies & Data Flow
- [ ] External API versions documented
- [ ] Data sources listed (which Cloud SQL tables? which APIs?)
- [ ] Network requirements (service account, VPC, firewall)
- [ ] Timeout per external call specified
**Score: ___ / 4**

### T2-5: Error Modes (5+ scenarios)
- [ ] Timeout error → fallback
- [ ] Auth error → refresh/escalate
- [ ] Rate limit → backoff/queue
- [ ] Validation error → 400 + hint
- [ ] Internal error → logging + alert
- [ ] Upstream agent error → fallback
**Score: ___ / 6**

### T2-6: Secrets Management
- [ ] No secrets hardcoded
- [ ] Secrets injection method specified (env var / KMS / service account)
- [ ] Secret rotation policy referenced
- [ ] PII redaction for logs documented
**Score: ___ / 4**

### T2-7: Test Scenarios
- [ ] Happy path documented
- [ ] Edge case documented
- [ ] Error case documented
**Score: ___ / 3**

---

**TIER 2 TOTAL: ___ / 14 points**  
**PASSING THRESHOLD: 12/14 (85%)**

---

## TIER 1 ONLY (If Tier 1, add these 12 items)

### T1-1: Threat Model (STRIDE)
- [ ] Spoofing addressed (auth bypass?)
- [ ] Tampering addressed (data modification?)
- [ ] Repudiation addressed (audit trail strong?)
- [ ] Information Disclosure addressed (PII/secrets leak?)
- [ ] Denial of Service addressed (starvation/crash?)
- [ ] Elevation of Privilege addressed (permission overstep?)
**Score: ___ / 6**

### T1-2: Prompt Injection Prevention
- [ ] User input never flows directly to prompts
- [ ] Prompt structure documented (system msg, examples, user slot)
- [ ] 5+ prompt injection tests documented + results
- [ ] Output filtering applied (no raw LLM output)
- [ ] Jailbreak attempts considered
**Score: ___ / 5**

### T1-3: Model Output Filtering
- [ ] Output parsed (JSON/structured) before use
- [ ] Model instructed on format (system msg + examples)
- [ ] Forbidden outputs blocked (no code injection, no credential generation)
- [ ] Confidence/uncertainty quantified
- [ ] Hallucination detection documented
**Score: ___ / 5**

### T1-4: Supply Chain & External API Risk
- [ ] All external APIs listed with owning company
- [ ] API endpoint is production-safe
- [ ] Rate limiting on external calls enforced
- [ ] API response validated (not blindly trusted)
- [ ] Timeout/circuit breaker logic implemented
- [ ] Model version pinned (not "latest")
- [ ] Vendor lock-in risk documented
**Score: ___ / 7**

### T1-5: Secrets & Credential Management
- [ ] No secrets in code/logs/errors
- [ ] Secrets from Vault/KMS only
- [ ] Secret rotation automated + policy exists
- [ ] Break-glass/emergency access documented
- [ ] Audit trail for secret access
- [ ] Credential refresh strategy for token expiry
**Score: ___ / 6**

### T1-6: Compliance Mapping
- [ ] NIST AI RMF alignment documented
- [ ] CIS Controls v8 (3, 5, 6) mapped
- [ ] ISO 27001 Annex A alignment
- [ ] OWASP Top 10 for LLM Apps mitigations
- [ ] DOT/FMCSA compliance (if safety-critical)
**Score: ___ / 5**

### T1-7: Comprehensive Error Scenarios (8+)
- [ ] Model timeout → fallback to cached result
- [ ] Model rate limit → backoff + queue
- [ ] Invalid model output → retry
- [ ] Upstream agent fails → stop/alternate
- [ ] Circuit breaker → manual escalation
- [ ] Vault unreachable → cached secret
- [ ] DB connection exhausted → graceful degradation
- [ ] Cost quota exceeded → hard stop + alert
**Score: ___ / 8**

### T1-8: Incident Response & Disaster Recovery
- [ ] Runbook for unexpected agent behavior
- [ ] Rollback procedure documented
- [ ] Kill switch (manual disable) accessible
- [ ] Canary/shadow mode before rollout
- [ ] Data recovery strategy (if agent modifies data)
**Score: ___ / 5**

### T1-9: Red-Team Report or Threat Assessment
- [ ] Evidence of adversarial testing (internal or third-party)
- [ ] Prompt injection results documented
- [ ] Model evasion testing done
- [ ] Findings + mitigations tracked
**Score: ___ / 4**

### T1-10: SLO/SLA & Cost Model
- [ ] Availability SLO defined (99%, 99.9%)
- [ ] Latency SLO defined (p50, p95, p99)
- [ ] Cost per invocation calculated
- [ ] Cost trend tracked
- [ ] Budget alert thresholds set
**Score: ___ / 5**

### T1-11: Distributed Tracing & Observability
- [ ] Trace context propagated (W3C or similar)
- [ ] Spans created for major steps
- [ ] Log correlation ID consistent
- [ ] Metrics dashboards exist
- [ ] Alert rules configured
**Score: ___ / 5**

### T1-12: Composition & Agent Dependency Graph
- [ ] All downstream agents documented
- [ ] All upstream agents documented
- [ ] Data flow clear
- [ ] No circular dependencies
- [ ] Composition risk assessed
**Score: ___ / 5**

---

**TIER 1 TOTAL: ___ / 19 points**  
**PASSING THRESHOLD: 19/19 (100%)**

---

## BLOCKING ISSUES (Any Tier)

**STOP if any of these are missing:**

```
[ ] Owner/maintainer documented
[ ] Input schema specified
[ ] Error handling documented
[ ] Audit logging enabled
[ ] Rate limits enforced
[ ] Fallback strategy documented
```

**If any box unchecked → CANNOT DEPLOY. Fix before production.**

---

## COMPOSITION RISK (All Tiers)

**For this agent, check:**

- [ ] Does it feed into a Tier 1 agent? (If yes, must be Tier 1)
- [ ] Does it depend on a Tier 1 agent? (If yes, validate integration)
- [ ] Is data flow clear? (upstream → this agent → downstream)
- [ ] No circular dependencies?
- [ ] Output format matches downstream input schema?

---

## FINAL SCORING

### Baseline + Tier-Specific
```
TIER 3:
  Baseline (B1-B7): ___ / 36
  Tier 3 (T3-1 to T3-4): ___ / 11
  TOTAL: ___ / 47
  PERCENTAGE: ___ %
  PASS THRESHOLD: 70% (33/47)

TIER 2:
  Baseline (B1-B7): ___ / 36
  Tier 2 (T2-1 to T2-7): ___ / 14
  TOTAL: ___ / 50
  PERCENTAGE: ___ %
  PASS THRESHOLD: 85% (42.5/50)

TIER 1:
  Baseline (B1-B7): ___ / 36
  Tier 1 (T1-1 to T1-12): ___ / 19
  TOTAL: ___ / 55
  PERCENTAGE: ___ %
  PASS THRESHOLD: 100% (55/55) — No compromise
```

---

## VERDICT

```
[ ] PASS — Ready for production
[ ] CONDITIONAL — Acceptable with documented exceptions; reassess in 30 days
[ ] FAIL — Blocking issues; cannot deploy until fixed
```

---

## GAPS IDENTIFIED

| Gap | Severity | Owner | Due Date |
|-----|----------|-------|----------|
| | | | |
| | | | |
| | | | |

---

## NOTES

```
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
```

---

## ASSESSOR SIGN-OFF

```
Assessor: ____________________________

Signature: ____________________________  Date: __________

Reviewed by (peer): ____________________________  Date: __________
```

---

**Next Reassessment Date: __________**

**Related Skills (dependencies): ______________________________**
