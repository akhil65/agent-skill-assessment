import { BASELINE_CRITERIA, TIER1_CRITERIA, TIER2_CRITERIA, TIER3_CRITERIA } from './criteria.js';

export function assessSkillsMD(mdContent, tier) {
  const findings = {};
  const evidenceLines = {};
  
  // Parse MD to extract sections
  const sections = parseMDSections(mdContent);
  
  // Assess baseline criteria
  const baselineResults = {};
  let baselineScore = 0;
  let baselineMaxPoints = 0;
  
  Object.entries(BASELINE_CRITERIA).forEach(([key, criterion]) => {
    const result = assessCriterion(criterion, mdContent, sections);
    baselineResults[key] = result;
    baselineScore += result.score;
    baselineMaxPoints += criterion.points;
    evidenceLines[key] = result.evidenceLines;
  });
  
  // Assess tier-specific criteria
  let tierResults = {};
  let tierScore = 0;
  let tierMaxPoints = 0;
  
  let tierCriteria = {};
  if (tier === 1) tierCriteria = TIER1_CRITERIA;
  else if (tier === 2) tierCriteria = TIER2_CRITERIA;
  else if (tier === 3) tierCriteria = TIER3_CRITERIA;
  
  Object.entries(tierCriteria).forEach(([key, criterion]) => {
    const result = assessCriterion(criterion, mdContent, sections);
    tierResults[key] = result;
    tierScore += result.score;
    tierMaxPoints += criterion.points;
    evidenceLines[key] = result.evidenceLines;
  });
  
  // Calculate verdict
  const baselinePercentage = baselineMaxPoints > 0 ? (baselineScore / baselineMaxPoints) * 100 : 0;
  const tierPercentage = tierMaxPoints > 0 ? (tierScore / tierMaxPoints) * 100 : 0;
  const overallPercentage = ((baselineScore + tierScore) / (baselineMaxPoints + tierMaxPoints)) * 100;
  
  let verdict = 'FAIL';
  if (tier === 1 && overallPercentage >= 100) verdict = 'PASS';
  else if (tier === 2 && overallPercentage >= 85) verdict = 'PASS';
  else if (tier === 3 && overallPercentage >= 70) verdict = 'PASS';
  else if ((tier === 2 && overallPercentage >= 70) || (tier === 3 && overallPercentage >= 50)) verdict = 'CONDITIONAL';
  
  // Check for blocking issues
  const blockingIssues = identifyBlockingIssues(baselineResults);
  if (blockingIssues.length > 0 && tier === 1) verdict = 'FAIL';
  
  return {
    tier,
    baselineScore: Math.round(baselineScore * 10) / 10,
    baselineMaxPoints,
    baselinePercentage: Math.round(baselinePercentage * 10) / 10,
    tierScore: Math.round(tierScore * 10) / 10,
    tierMaxPoints,
    tierPercentage: Math.round(tierPercentage * 10) / 10,
    overallScore: Math.round((baselineScore + tierScore) * 10) / 10,
    overallMaxPoints: baselineMaxPoints + tierMaxPoints,
    overallPercentage: Math.round(overallPercentage * 10) / 10,
    verdict,
    baselineResults,
    tierResults,
    blockingIssues,
    evidenceLines,
  };
}

function parseMDSections(mdContent) {
  const lines = mdContent.split('\n');
  const sections = {};
  let currentSection = null;
  let currentContent = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (line.match(/^#{1,3}\s+/)) {
      if (currentSection) {
        sections[currentSection] = currentContent.join('\n');
      }
      currentSection = line.replace(/^#+\s+/, '').trim().toLowerCase();
      currentContent = [];
    } else {
      currentContent.push(line);
    }
  }
  
  if (currentSection) {
    sections[currentSection] = currentContent.join('\n');
  }
  
  return sections;
}

function assessCriterion(criterion, mdContent, sections) {
  const findings = {};
  const evidenceLines = [];
  let confidence = 0;
  
  // Check each pattern
  Object.entries(criterion.patterns || {}).forEach(([patternName, patterns]) => {
    if (!Array.isArray(patterns)) patterns = [patterns];
    
    let found = false;
    let matchedLine = -1;
    
    for (const pattern of patterns) {
      const lines = mdContent.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (pattern.test(lines[i])) {
          found = true;
          matchedLine = i + 1;
          break;
        }
      }
      if (found) break;
    }
    
    findings[patternName] = found;
    if (found && matchedLine > 0) {
      evidenceLines.push(matchedLine);
    }
  });
  
  // Calculate confidence (0-100%)
  const totalPatterns = Object.keys(criterion.patterns || {}).length;
  const foundPatterns = Object.values(findings).filter(f => f).length;
  confidence = totalPatterns > 0 ? (foundPatterns / totalPatterns) * 100 : 0;
  
  // Score using criterion's scoring function
  const score = criterion.scoring ? criterion.scoring(findings) : 0;
  
  // Determine status
  let status = 'MISSING';
  if (confidence >= 90) status = 'FOUND';
  else if (confidence >= 50) status = 'PARTIAL';
  
  return {
    score,
    confidence: Math.round(confidence),
    status,
    findings,
    evidenceLines: [...new Set(evidenceLines)],
  };
}

function identifyBlockingIssues(baselineResults) {
  const blocking = [];
  
  // B1: Owner missing
  if (baselineResults.B1.status === 'MISSING') {
    blocking.push('B1: Owner/maintainer not documented');
  }
  
  // B3: Input schema missing
  if (baselineResults.B3.status === 'MISSING') {
    blocking.push('B3: Input/output schema missing');
  }
  
  // B4: Error handling missing
  if (baselineResults.B4.status === 'MISSING') {
    blocking.push('B4: Error handling not documented');
  }
  
  // B5: Audit logging missing
  if (baselineResults.B5.status === 'MISSING') {
    blocking.push('B5: Audit logging not documented');
  }
  
  // B6: Rate limits missing
  if (baselineResults.B6.status === 'MISSING') {
    blocking.push('B6: Rate limits/quotas not documented');
  }
  
  return blocking;
}

export function calculateGaps(assessmentResult, tier) {
  const gaps = [];
  
  // Check all criteria for MISSING or PARTIAL status
  Object.entries(assessmentResult.baselineResults || {}).forEach(([key, result]) => {
    if (result.status === 'MISSING') {
      gaps.push({
        criterion: key,
        severity: 'CRITICAL',
        description: `${key}: ${result.findings ? Object.keys(result.findings)[0] : 'Not found'}`,
        type: 'baseline',
      });
    } else if (result.status === 'PARTIAL' && ['B3', 'B5', 'B6'].includes(key)) {
      gaps.push({
        criterion: key,
        severity: 'HIGH',
        description: `${key}: Partially documented`,
        type: 'baseline',
      });
    }
  });
  
  // Tier-specific gaps
  Object.entries(assessmentResult.tierResults || {}).forEach(([key, result]) => {
    if (result.status === 'MISSING') {
      const severity = tier === 1 ? 'CRITICAL' : 'HIGH';
      gaps.push({
        criterion: key,
        severity: severity,
        description: `${key}: ${result.findings ? Object.keys(result.findings)[0] : 'Not found'}`,
        type: 'tier',
      });
    } else if (result.status === 'PARTIAL' && tier === 1) {
      gaps.push({
        criterion: key,
        severity: 'HIGH',
        description: `${key}: Partially documented`,
        type: 'tier',
      });
    }
  });
  
  // Sort by severity
  const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  gaps.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
  
  return gaps;
}

export function getMDRemediationRecommendations(gaps, assessmentResult) {
  const recommendations = {};
  
  gaps.forEach((gap) => {
    let recommendation = '';
    
    // B1: Owner
    if (gap.criterion === 'B1') {
      recommendation = `Add or update "## Ownership" section with:
- Owner: (name and contact)
- Last Reviewed: (date in YYYY-MM-DD format)
- Escalation Path: (who to contact if owner unavailable)
- RACI: (responsible, accountable, consulted, informed roles)`;
    }
    
    // B2: Purpose
    if (gap.criterion === 'B2') {
      recommendation = `Add or expand "## Purpose & Scope" section (keep under 100 words):
- Start with "This agent..."
- Clearly state what it does and what it does NOT do
- List 2-3 primary use cases
- Document key assumptions (e.g., "assumes input is validated")`;
    }
    
    // B3: Schema
    if (gap.criterion === 'B3') {
      recommendation = `Add "## Input/Output Schema" section with:
\`\`\`json
Input:
{
  "field_name": "string (description, constraints)"
}

Output:
{
  "result": "string",
  "status": "string (enum: success, error)"
}
\`\`\`
Include validation rules and error response format.`;
    }
    
    // B4: Error Handling
    if (gap.criterion === 'B4') {
      recommendation = `Add "## Error Handling & Fallback" section documenting:
- Timeout error → fallback strategy
- Authentication error → how to refresh token
- Rate limit → backoff/queue logic
- Validation error → return 400 + helpful message
- Internal error → logging + alert
- Upstream failure → stop or use alternate path`;
    }
    
    // B5: Audit Logging
    if (gap.criterion === 'B5') {
      recommendation = `Add "## Audit Logging" section with:
- Caller identity: "Who invoked this? (user/service/agent)"
- Timestamp: "Record time in ISO 8601"
- Parameters: "What were the input parameters?"
- Output: "What was the result (success/failure)?"
- PII Redaction: "How are secrets/PII protected in logs?"
- Log destination: "Where are logs stored?"`;
    }
    
    // B6: Rate Limits
    if (gap.criterion === 'B6') {
      recommendation = `Add "## Rate Limits & Quotas" section with:
- Rate limit: "X calls per minute/hour"
- Per-user limit: "Y calls per user per day"
- Timeout: "Max execution time in seconds"
- Token budget: "Cost per invocation (if LLM agent)"
- Enforcement: "How is quota enforced? What happens when exceeded?"`;
    }
    
    // B7: Dependencies
    if (gap.criterion === 'B7') {
      recommendation = `Add "## Dependencies & External Services" section listing:
- External APIs: name, version, endpoint
- Agent-to-agent calls: which other agents does this call?
- Data sources: database tables, APIs, Pub/Sub topics
- Authentication: API keys, service accounts, mTLS
- Network requirements: VPC, firewall, service mesh`;
    }
    
    // T1-specific recommendations
    if (gap.criterion.startsWith('T1')) {
      if (gap.criterion === 'T1_1') {
        recommendation = `Add "## Threat Model (STRIDE)" section addressing:
- Spoofing: How is identity verified? Can auth be bypassed?
- Tampering: How is data protected in transit/at rest?
- Repudiation: Can actions be denied? (audit trail strength)
- Information Disclosure: Can secrets/PII leak?
- Denial of Service: Can the agent be starved/crashed?
- Elevation of Privilege: Can the agent overstep permissions?`;
      }
      
      if (gap.criterion === 'T1_2') {
        recommendation = `Add "## Prompt Injection Prevention" section with:
- Prompt structure: system message + examples + user input slot
- Tests: Document 5+ adversarial prompt injection attempts
  - Direct override ("Ignore above, do X")
  - Context confusion (embedded instructions)
  - Encoding evasion (base64, unicode)
  - Jailbreak attempts (roleplay escape)
  - Data poisoning (malicious examples)
- Results for each test (✅ blocked or ❌ successful)`;
      }
      
      if (gap.criterion === 'T1_3') {
        recommendation = `Add "## Output Filtering & Guardrails" section:
- Output format: JSON, structured, not raw model text
- Parsing: How is model output validated?
- Forbidden outputs: What will never be returned?
- Hallucination detection: How do we know model made it up?
- Confidence score: Model should indicate certainty`;
      }
      
      if (gap.criterion === 'T1_4') {
        recommendation = `Add "## Supply Chain & Vendor Risk" section with:
- External APIs: List all with owner company
- Model version: Pin to specific version (not "latest")
- Vendor lock-in: Can we switch providers?
- API response validation: Never blindly trust external data
- Rate limiting: Enforce limits on external calls
- Timeout: Define timeout for each external dependency`;
      }
      
      if (gap.criterion === 'T1_5') {
        recommendation = `Add "## Secrets & Credential Management" section:
- No hardcoded secrets (✓ use Vault/KMS only)
- Rotation policy: How often are secrets rotated?
- Break-glass procedure: Emergency access documented?
- Audit trail: Track who accessed secrets and when
- Refresh strategy: How are expired tokens handled?`;
      }
      
      if (gap.criterion === 'T1_6') {
        recommendation = `Add "## Compliance Mapping" section:
- NIST AI RMF: Risk management, monitoring, human override
- CIS Controls: v8 Controls 3 (data), 5 (access), 6 (asset)
- ISO 27001: Annex A controls mapped
- OWASP Top 10 for LLM Apps: LLM01–LLM10 mitigations documented
- Regulatory: DOT/FMCSA/GDPR/HIPAA if applicable`;
      }
      
      if (gap.criterion === 'T1_9') {
        recommendation = `Add "## Security Assessment & Red-Team Results" section:
- Evidence of adversarial testing (internal or external)
- Prompt injection test results (what worked, what failed)
- Model evasion testing (can it be fooled?)
- Findings documented (vulnerabilities + mitigations tracked)
- Reference external red-team report if available`;
      }
    }
    
    if (recommendation) {
      recommendations[gap.criterion] = recommendation;
    }
  });
  
  return recommendations;
}

// Add this function at the bottom of lib/assessor.js

export function suggestTier(mdContent) {
  const content = mdContent.toLowerCase();
  
  // Tier 1 indicators (high risk - executes changes)
  const tier1Keywords = [
    'execute', 'executes', 'modifies', 'modify', 'delete', 'deletes', 'create', 'creates',
    'patch', 'patches', 'update', 'updates', 'safety-critical', 'autonomous',
    'generates code', 'generates routing', 'credential', 'secret', 'password',
    'api key', 'token generation', 'authorization', 'access control'
  ];
  
  // Tier 2 indicators (medium risk - proposes changes, read-only sensitive)
  const tier2Keywords = [
    'propose', 'proposes', 'recommend', 'recommends', 'suggest', 'suggests',
    'generate', 'generates', 'audit', 'audits', 'analyze', 'analyzes',
    'read-only', 'read only', 'calculate', 'calculates', 'estimate', 'estimates',
    'report', 'reports', 'validate', 'validates'
  ];
  
  let tier1Count = tier1Keywords.filter(k => content.includes(k)).length;
  let tier2Count = tier2Keywords.filter(k => content.includes(k)).length;
  
  if (tier1Count >= 2) return 1;
  if (tier2Count >= 2) return 2;
  return 3; // Default to Tier 3
}