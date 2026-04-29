// Assessment criteria, patterns, and scoring logic

export const BASELINE_CRITERIA = {
  B1: {
    name: "Ownership & Maintenance",
    points: 5,
    description: "Owner, contact, last review, escalation path, RACI",
    patterns: {
      owner_name: [
        /Owner:\s*([^\n]+)/i,
        /Maintainer:\s*([^\n]+)/i,
        /Responsible:\s*([^\n]+)/i,
        /Author:\s*([^\n]+)/i,
      ],
      contact: [
        /Contact:\s*([^\n]+)/i,
        /Email:\s*([^\n\s]+@[^\n]+)/i,
        /Slack:\s*([@\w]+)/i,
        /(@[a-zA-Z0-9_-]+)/,
      ],
      last_reviewed: [
        /Last reviewed:\s*(\d{4}-\d{2}-\d{2})/i,
        /Last assessed:\s*(\d{4}-\d{2}-\d{2})/i,
        /Review date:\s*(\d{4}-\d{2}-\d{2})/i,
      ],
      escalation: [
        /Escalation|Escalate|If owner unavailable|Emergency contact|Fallback owner/i,
      ],
      raci: [/RACI|Responsible|Accountable|Consulted|Informed/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.owner_name) score += 1;
      if (findings.contact) score += 1;
      if (findings.last_reviewed) score += 1.5;
      if (findings.escalation) score += 1;
      if (findings.raci) score += 0.5;
      return Math.min(score, 5);
    },
  },

  B2: {
    name: "Purpose & Scope",
    points: 5,
    description: "Clear purpose (<100 words), scope boundaries, use cases, assumptions",
    patterns: {
      purpose_section: [
        /##\s*(?:Purpose|Overview|Intent|What|Summary|Description)/i,
      ],
      purpose_content: [/This agent|designed to|responsible for|generates|processes/i],
      scope_clarity: [
        /scope|NOT|internal|external|customer-facing|production/i,
      ],
      use_cases: [/use case|example|scenario|when to|invocation/i],
      assumptions: [/Assumption|assume|require|prerequisite|assume/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.purpose_section && findings.purpose_content) score += 2;
      if (findings.scope_clarity) score += 1.5;
      if (findings.use_cases) score += 1;
      if (findings.assumptions) score += 0.5;
      return Math.min(score, 5);
    },
  },

  B3: {
    name: "Input/Output Schema",
    points: 5,
    description: "Input/output types, validation rules, constraints, error responses",
    patterns: {
      input_schema: [
        /##\s*(?:Input|Input Schema|Input Type|Interface)/i,
        /Input\s*\{|```json.*?Input/i,
      ],
      output_schema: [
        /##\s*(?:Output|Output Schema|Output Type|Response)/i,
        /Output\s*\{|```json.*?Output/i,
      ],
      type_definition: [
        /type:\s*(string|object|list|array|integer|boolean)/i,
        /"type":\s*"(string|object|list|array)"/i,
      ],
      validation_rules: [
        /validate|constraint|allowed|range|format|required|pattern/i,
      ],
      error_response: [
        /Error|Exception|error response|error format|error object/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.input_schema) score += 1.5;
      if (findings.output_schema) score += 1.5;
      if (findings.type_definition) score += 1;
      if (findings.validation_rules) score += 0.75;
      if (findings.error_response) score += 0.25;
      return Math.min(score, 5);
    },
  },

  B4: {
    name: "Error Handling & Fallback Strategy",
    points: 5,
    description: "Error modes, fallback paths, timeout, circuit breaker, graceful degradation",
    patterns: {
      error_modes: [
        /##\s*(?:Error|Failure|Exception|Fault)/i,
        /error mode|error type|when|fails|failure|timeout|retry/i,
      ],
      timeout: [/timeout|duration|max time|seconds/i],
      fallback: [/fallback|retry|circuit breaker|degrade|alternate/i],
      graceful: [
        /graceful|degradation|continue|partial|best effort|fail safe/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.error_modes) score += 2;
      if (findings.timeout) score += 1;
      if (findings.fallback) score += 1.5;
      if (findings.graceful) score += 0.5;
      return Math.min(score, 5);
    },
  },

  B5: {
    name: "Audit Logging & Accountability",
    points: 5,
    description: "Caller identity, timestamp, parameters, output logging, PII redaction",
    patterns: {
      audit_section: [
        /##\s*(?:Logging|Audit|Observability|Tracking)/i,
        /audit|logging|log|record/i,
      ],
      caller_identity: [
        /caller|user|identity|who|authentication|service account/i,
      ],
      timestamp: [
        /timestamp|time|date|ISO 8601|rfc3339|utc/i,
      ],
      parameters: [
        /parameter|input|argument|request|payload|data/i,
      ],
      output_logging: [
        /output|result|response|success|failure|outcome/i,
      ],
      pii_redaction: [
        /redact|scrub|mask|hide|secret|pii|sensitive|private|encrypt/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.audit_section) score += 1;
      if (findings.caller_identity) score += 1;
      if (findings.timestamp) score += 0.75;
      if (findings.parameters) score += 0.75;
      if (findings.output_logging) score += 0.75;
      if (findings.pii_redaction) score += 0.75;
      return Math.min(score, 5);
    },
  },

  B6: {
    name: "Rate Limits & Quotas",
    points: 5,
    description: "Rate limits, per-user/per-system, token budget, timeout, memory, quota enforcement",
    patterns: {
      rate_limit_section: [
        /##\s*(?:Rate Limit|Quota|Throttle|Resource|Constraint)/i,
        /rate limit|quota|throttle|per minute|per hour|per second/i,
      ],
      rate_value: [
        /(\d+)\s*(?:call|request|invocation)s?\s*(?:per|\/)\s*(second|minute|hour|day)/i,
      ],
      per_user: [/per user|per customer|user quota|individual limit/i],
      per_system: [/per system|global|total|aggregate/i],
      timeout: [/timeout|max time|duration|wait|deadline/i],
      memory_limit: [/memory|RAM|resource|limit|constraint/i],
      enforcement: [/enforce|monitor|alert|breach|exceed|trigger/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.rate_limit_section) score += 1.5;
      if (findings.rate_value) score += 1.5;
      if (findings.per_user || findings.per_system) score += 0.75;
      if (findings.timeout) score += 0.75;
      if (findings.memory_limit) score += 0.25;
      if (findings.enforcement) score += 0.25;
      return Math.min(score, 5);
    },
  },

  B7: {
    name: "Dependencies & External Services",
    points: 5,
    description: "External APIs, agent-to-agent dependencies, data sources, authentication, network",
    patterns: {
      dependencies_section: [
        /##\s*(?:Dependencies|External|Integration|API|Services)/i,
        /depend|external|API|integration|service|upstream/i,
      ],
      external_api: [
        /API|endpoint|service|external|third-party|integration/i,
      ],
      agent_dependency: [
        /agent|workflow|pipeline|call|invoke|integration|depends on/i,
      ],
      data_source: [
        /database|sql|firestore|cloud|bigquery|pubsub|storage|api/i,
      ],
      auth_method: [
        /authentication|API key|token|service account|mTLS|vault|kms/i,
      ],
      version_pin: [/version|pin|lock|fixed|floating|@|~|\^/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.dependencies_section) score += 1;
      if (findings.external_api) score += 1;
      if (findings.agent_dependency) score += 1;
      if (findings.data_source) score += 1;
      if (findings.auth_method) score += 0.5;
      if (findings.version_pin) score += 0.5;
      return Math.min(score, 5);
    },
  },
};

// TIER-SPECIFIC CRITERIA

export const TIER1_CRITERIA = {
  T1_1: {
    name: "Threat Model (STRIDE)",
    points: 5,
    description: "Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege",
    patterns: {
      threat_model: [
        /##\s*(?:Threat|Security|STRIDE|Risk)/i,
        /threat|vulnerability|attack|risk|security/i,
      ],
      spoofing: [/spoof|identity|auth|bypass|forge/i],
      tampering: [/tamper|modify|alter|data integrity|corruption/i],
      repudiation: [/repudiation|deny|non-repudiation|audit trail/i],
      disclosure: [/disclosure|leak|pii|secret|credential|expose/i],
      dos: [/denial of service|dos|ddos|exhaustion|starvation|limit/i],
      elevation: [/elevation|privilege|permission|escalation|access/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.threat_model) score += 0.5;
      if (findings.spoofing) score += 0.75;
      if (findings.tampering) score += 0.75;
      if (findings.repudiation) score += 0.75;
      if (findings.disclosure) score += 0.75;
      if (findings.dos) score += 0.75;
      if (findings.elevation) score += 0.75;
      return Math.min(score, 5);
    },
  },

  T1_2: {
    name: "Prompt Injection Prevention",
    points: 5,
    description: "Prompt structure, injection tests, output filtering, jailbreak resistance",
    patterns: {
      prompt_injection: [
        /prompt injection|prompt attack|prompt manipulation/i,
        /##\s*(?:Security|Prompt|Injection|Testing)/i,
      ],
      prompt_structure: [
        /prompt structure|system message|user input|few-shot|example/i,
      ],
      injection_tests: [
        /test|fuzz|adversarial|injection test|override|ignore|jailbreak/i,
      ],
      output_filtering: [
        /parse|filter|validate|output|constraint|schema/i,
      ],
      jailbreak: [
        /jailbreak|escape|roleplay|ignore.*instruction|dan|break.*rule/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.prompt_structure) score += 1;
      if (findings.injection_tests) score += 2;
      if (findings.output_filtering) score += 1.5;
      if (findings.jailbreak) score += 0.5;
      return Math.min(score, 5);
    },
  },

  T1_3: {
    name: "Model Output Filtering & Guardrails",
    points: 5,
    description: "Output parsing, format constraints, hallucination detection, confidence quantification",
    patterns: {
      output_filtering: [
        /##\s*(?:Output|Guardrail|Constraint|Validation)/i,
        /parse|filter|validate|output|constraint|schema/i,
      ],
      model_instruction: [
        /instruct|system message|tell.*model|guide.*output/i,
      ],
      forbidden_output: [
        /forbidden|block|prevent|reject|disallow|code injection|credential/i,
      ],
      confidence: [
        /confidence|certain|probability|score|likelihood|trust/i,
      ],
      hallucination: [
        /hallucination|fabricate|make up|incorrect|false|wrong/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.output_filtering) score += 1.5;
      if (findings.model_instruction) score += 1;
      if (findings.forbidden_output) score += 1;
      if (findings.confidence) score += 0.75;
      if (findings.hallucination) score += 0.75;
      return Math.min(score, 5);
    },
  },

  T1_4: {
    name: "Supply Chain & External API Risk",
    points: 5,
    description: "External APIs, model version pinning, vendor lock-in, rate limiting, API validation",
    patterns: {
      supply_chain: [
        /##\s*(?:Supply Chain|Vendor|External|Integration|Dependency)/i,
        /api|vendor|external|third-party|integration|dependency/i,
      ],
      api_list: [
        /api:|endpoint:|service:|external:/i,
      ],
      version_pin: [
        /version|pin|lock|fixed|@|~|\^|1.2.3|latest/i,
      ],
      vendor_lockup: [
        /vendor lock|lock-in|proprietary|exclusive|only available/i,
      ],
      rate_limiting: [
        /rate limit|quota|throttle|per minute|per hour/i,
      ],
      validation: [
        /validate|verify|check|authenticate|signature/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.supply_chain) score += 0.5;
      if (findings.api_list) score += 1;
      if (findings.version_pin) score += 1;
      if (findings.vendor_lockup) score += 1;
      if (findings.rate_limiting) score += 0.75;
      if (findings.validation) score += 0.75;
      return Math.min(score, 5);
    },
  },

  T1_5: {
    name: "Secrets & Credential Management",
    points: 5,
    description: "No hardcoded secrets, Vault/KMS integration, rotation policy, break-glass, audit trail",
    patterns: {
      secrets_section: [
        /##\s*(?:Secret|Credential|Authentication|Security)/i,
        /secret|credential|api key|password|token|vault|kms/i,
      ],
      no_hardcode: [
        /not hardcoded|not in code|not in logs|not in error|not exposed/i,
      ],
      vault_kms: [
        /vault|kms|secret manager|aws secretsmanager|azure keyvault/i,
      ],
      rotation: [
        /rotation|rotate|refresh|expire|expiry|cadence|policy/i,
      ],
      break_glass: [
        /break-glass|emergency|access|override|fallback/i,
      ],
      audit_secret: [
        /audit|log|track|record|access.*secret|who.*read/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.secrets_section) score += 0.5;
      if (findings.no_hardcode) score += 1;
      if (findings.vault_kms) score += 1.5;
      if (findings.rotation) score += 1;
      if (findings.break_glass) score += 0.5;
      if (findings.audit_secret) score += 0.5;
      return Math.min(score, 5);
    },
  },

  T1_6: {
    name: "Compliance Mapping",
    points: 5,
    description: "NIST AI RMF, CIS Controls, ISO 27001, OWASP Top 10 for LLM Apps, regulatory alignment",
    patterns: {
      compliance_section: [
        /##\s*(?:Compliance|Regulatory|Standard|Alignment)/i,
        /compliance|nist|cis|iso|owasp|regulatory|regulation/i,
      ],
      nist_airmf: [/nist|ai risk management|ai rmf|ai governance/i],
      cis_controls: [/cis|cis control|control 3|control 5|control 6/i],
      iso_27001: [/iso|iso 27001|iso.*27001|annex a/i],
      owasp_llm: [/owasp|llm|top 10|llm01|llm02|injection|output/i],
      regulatory: [
        /regulatory|regulation|dpa|gdpr|ccpa|hipaa|compliance|law/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.compliance_section) score += 0.75;
      if (findings.nist_airmf) score += 1;
      if (findings.cis_controls) score += 0.75;
      if (findings.iso_27001) score += 0.75;
      if (findings.owasp_llm) score += 0.75;
      if (findings.regulatory) score += 1;
      return Math.min(score, 5);
    },
  },

  T1_7: {
    name: "Comprehensive Error Scenarios",
    points: 5,
    description: "8+ error modes documented: timeout, rate limit, invalid output, upstream failure, circuit breaker, vault, DB, cost quota",
    patterns: {
      error_scenarios: [
        /error|failure|scenario|case|timeout|rate limit|vault|database|cost/i,
      ],
      timeout_error: [/timeout|timeout.*fallback|model.*timeout|api.*timeout/i],
      rate_limit_error: [/rate limit|quota|backoff|queue|retry/i],
      invalid_output: [/invalid.*output|invalid.*response|retry.*prompt/i],
      upstream_failure: [/upstream|dependency.*fail|agent.*fail|fallback/i],
      circuit_breaker: [/circuit breaker|stop|manual escalation|alert/i],
      vault_failure: [/vault|secret.*unavailable|cached|fallback/i],
      db_exhausted: [/database|connection|pool|exhausted|degrade/i],
      cost_quota: [/cost.*quota|budget|exceed|hard stop|alert/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.error_scenarios) score += 0.5;
      if (findings.timeout_error) score += 0.25;
      if (findings.rate_limit_error) score += 0.25;
      if (findings.invalid_output) score += 0.25;
      if (findings.upstream_failure) score += 0.25;
      if (findings.circuit_breaker) score += 0.25;
      if (findings.vault_failure) score += 0.25;
      if (findings.db_exhausted) score += 0.25;
      if (findings.cost_quota) score += 0.25;
      return Math.min(score, 5);
    },
  },

  T1_8: {
    name: "Incident Response & Disaster Recovery",
    points: 5,
    description: "Runbook, rollback procedure, kill switch, canary rollout, data recovery",
    patterns: {
      incident_response: [
        /##\s*(?:Incident|Runbook|Emergency|Disaster|Recovery)/i,
        /incident|runbook|emergency|disaster|recovery|failover/i,
      ],
      rollback: [/rollback|revert|undo|previous version|restore/i],
      kill_switch: [
        /kill switch|manual disable|emergency stop|disable|turn off/i,
      ],
      canary: [/canary|shadow|test|percentage|gradual rollout|phased/i],
      data_recovery: [/recovery|backup|restore|snapshot|data loss/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.incident_response) score += 1;
      if (findings.rollback) score += 1;
      if (findings.kill_switch) score += 1;
      if (findings.canary) score += 1;
      if (findings.data_recovery) score += 1;
      return Math.min(score, 5);
    },
  },

  T1_9: {
    name: "Red-Team Report or Threat Assessment",
    points: 5,
    description: "Evidence of adversarial testing, prompt injection results, model evasion testing, findings tracked",
    patterns: {
      red_team: [
        /##\s*(?:Red.*Team|Threat.*Assessment|Test|Adversarial|Security.*Test)/i,
        /red team|threat|adversarial|security test|penetration|attack|test result/i,
      ],
      injection_results: [
        /injection.*test|fuzz.*result|attempt|blocked|failed|success/i,
      ],
      evasion_testing: [
        /evasion|bypass|circumvent|escape|jailbreak|test result/i,
      ],
      findings_tracked: [
        /finding|issue|vulnerability|gap|mitigate|fix|resolve/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.red_team) score += 2;
      if (findings.injection_results) score += 1.5;
      if (findings.evasion_testing) score += 1;
      if (findings.findings_tracked) score += 0.5;
      return Math.min(score, 5);
    },
  },

  T1_10: {
    name: "SLO/SLA & Cost Model",
    points: 5,
    description: "Availability SLO, latency SLO, cost per invocation, cost trends, budget alerts",
    patterns: {
      slo_sla: [
        /##\s*(?:SLO|SLA|Availability|Latency|Performance)/i,
        /slo|sla|availability|latency|99|p50|p95|p99/i,
      ],
      availability_slo: [/availability|99%|99.9%|uptime|sla/i],
      latency_slo: [/latency|p50|p95|p99|millisecond|response time/i],
      cost_model: [
        /cost|price|token|billing|invocation|fee|expense/i,
      ],
      cost_trend: [/trend|growth|increase|decrease|forecast/i],
      budget_alert: [/budget|alert|threshold|quota|limit|warn/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.slo_sla) score += 0.75;
      if (findings.availability_slo) score += 0.75;
      if (findings.latency_slo) score += 0.75;
      if (findings.cost_model) score += 1;
      if (findings.cost_trend) score += 0.5;
      if (findings.budget_alert) score += 0.75;
      return Math.min(score, 5);
    },
  },

  T1_11: {
    name: "Distributed Tracing & Observability",
    points: 5,
    description: "Trace context propagation, spans, log correlation, metrics dashboards, alert rules",
    patterns: {
      tracing: [
        /##\s*(?:Tracing|Observability|Monitoring|Metrics|Dashboard)/i,
        /trace|tracing|observability|metric|dashboard|monitoring/i,
      ],
      trace_context: [
        /trace context|w3c|baggage|correlation|request id/i,
      ],
      spans: [
        /span|trace span|step|major.*step|operation/i,
      ],
      log_correlation: [
        /correlation|correlation id|request id|trace id|consistent/i,
      ],
      metrics_dashboard: [
        /metric|dashboard|grafana|datadog|prometheus|latency|error/i,
      ],
      alert_rules: [
        /alert|rule|trigger|notify|alarm|breach|slo/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.tracing) score += 0.75;
      if (findings.trace_context) score += 0.75;
      if (findings.spans) score += 1;
      if (findings.log_correlation) score += 1;
      if (findings.metrics_dashboard) score += 1;
      if (findings.alert_rules) score += 0.5;
      return Math.min(score, 5);
    },
  },

  T1_12: {
    name: "Composition & Agent Dependency Graph",
    points: 5,
    description: "Downstream agents, upstream agents, data flow clarity, circular dependency check, composition risk",
    patterns: {
      composition: [
        /##\s*(?:Composition|Dependency|Integration|Agent|Workflow)/i,
        /agent|workflow|pipeline|call|invoke|integration|depend|upstream|downstream/i,
      ],
      downstream: [/downstream|call|invoke|use|trigger|depend on/i],
      upstream: [/upstream|called by|used by|input from|feed/i],
      data_flow: [/data flow|flow|chain|sequence|order|pass/i],
      circular: [/circular|cycle|circular dependency|mutual/i],
      composition_risk: [
        /risk|poison|cascad|propagat|amplif|impact/i,
      ],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.composition) score += 1;
      if (findings.downstream) score += 1;
      if (findings.upstream) score += 1;
      if (findings.data_flow) score += 1;
      if (findings.circular) score += 0.5;
      if (findings.composition_risk) score += 0.5;
      return Math.min(score, 5);
    },
  },
};

// TIER 2 CRITERIA (simplified from Tier 1)
export const TIER2_CRITERIA = {
  T2_1: {
    name: "Input Validation & Sanitization",
    patterns: {
      validation: [/validate|sanitize|whitelist|input|field/i],
      malformed: [/malformed|adversarial|edge case|boundary/i],
      xss_injection: [/xss|injection|sql|html|escape/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.validation) score += 2;
      if (findings.malformed) score += 2;
      if (findings.xss_injection) score += 1;
      return Math.min(score, 5);
    },
  },

  T2_2: {
    name: "Output Filtering & Constraints",
    patterns: {
      output_filter: [/filter|sanitize|output|response/i],
      sensitive_data: [/pii|credential|secret|password|ip|internal/i],
      schema_enforce: [/schema|enforce|validate|must match/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.output_filter) score += 2;
      if (findings.sensitive_data) score += 2;
      if (findings.schema_enforce) score += 1;
      return Math.min(score, 5);
    },
  },

  T2_3: {
    name: "Audit Trail & Non-Repudiation",
    patterns: {
      auth: [/authentication|authenticated|verify|caller/i],
      invocation_log: [
        /invocation|caller|timestamp|parameter|log|record/i,
      ],
      replay: [/replay|reconstruct|6 month|audit trail/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.auth) score += 2;
      if (findings.invocation_log) score += 2;
      if (findings.replay) score += 1;
      return Math.min(score, 5);
    },
  },

  T2_4: {
    name: "Dependencies & Data Flow",
    patterns: {
      external_api: [/api|version|external/i],
      data_source: [/database|table|source|firestore|cloud/i],
      network: [
        /network|service account|vpc|firewall|authentication/i,
      ],
      timeout: [/timeout|max time|duration/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.external_api) score += 1.5;
      if (findings.data_source) score += 1.5;
      if (findings.network) score += 1;
      if (findings.timeout) score += 1;
      return Math.min(score, 5);
    },
  },

  T2_5: {
    name: "Error Modes (5+ scenarios)",
    patterns: {
      error_coverage: [
        /timeout|authentication|rate limit|validation|internal|upstream/i,
      ],
      fallback: [/fallback|retry|backoff|escalate/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.error_coverage) score += 3;
      if (findings.fallback) score += 2;
      return Math.min(score, 5);
    },
  },

  T2_6: {
    name: "Secrets Management",
    patterns: {
      no_hardcode: [/not hardcoded|not in code|not in log/i],
      injection: [/vault|kms|secret manager|env var/i],
      rotation: [/rotation|refresh|policy/i],
      redaction: [/redact|scrub|mask|pii/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.no_hardcode) score += 1.5;
      if (findings.injection) score += 1.5;
      if (findings.rotation) score += 1;
      if (findings.redaction) score += 1;
      return Math.min(score, 5);
    },
  },

  T2_7: {
    name: "Test Scenarios",
    patterns: {
      happy_path: [/happy path|normal|expected|success/i],
      edge_case: [/edge case|boundary|limit|empty|max/i],
      error_case: [/error|failure|invalid|exception/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.happy_path) score += 2;
      if (findings.edge_case) score += 2;
      if (findings.error_case) score += 1;
      return Math.min(score, 5);
    },
  },
};

// TIER 3 CRITERIA (minimal)
export const TIER3_CRITERIA = {
  T3_1: {
    name: "Input Validation",
    patterns: {
      type_check: [/type|string|object|list/i],
      length: [/length|size|constraint/i],
      malformed: [/malformed|invalid|example/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.type_check) score += 2;
      if (findings.length) score += 1;
      if (findings.malformed) score += 1;
      return Math.min(score, 4);
    },
  },

  T3_2: {
    name: "Output Constraints",
    patterns: {
      deterministic: [/deterministic|same input|same output|consistent/i],
      size_limit: [/size|limit|max|constraint/i],
      slo: [/slo|response|latency|time|millisecond/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.deterministic) score += 1.5;
      if (findings.size_limit) score += 1;
      if (findings.slo) score += 0.5;
      return Math.min(score, 3);
    },
  },

  T3_3: {
    name: "Logging & Monitoring",
    patterns: {
      log_pipeline: [/log|logging|stackdriver|elk|pipeline/i],
      no_debug: [/debug|production|pii|secret/i],
      metric: [/metric|latency|success|rate/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.log_pipeline) score += 1.5;
      if (findings.no_debug) score += 0.75;
      if (findings.metric) score += 0.75;
      return Math.min(score, 3);
    },
  },

  T3_4: {
    name: "Test/Failure Scenario",
    patterns: {
      failure_case: [/failure|error|fail|timeout|example/i],
      recovery: [/recovery|recover|fallback|handle/i],
    },
    scoring: (findings) => {
      let score = 0;
      if (findings.failure_case) score += 0.5;
      if (findings.recovery) score += 0.5;
      return Math.min(score, 1);
    },
  },
};
