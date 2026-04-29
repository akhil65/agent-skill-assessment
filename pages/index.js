'use client';

import { useState } from 'react';
import { suggestTier } from '../lib/assessor.js';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [file, setFile] = useState(null);
  const [tier, setTier] = useState(1);
  const [suggestedTier, setSuggestedTier] = useState(null);
  const [loading, setLoading] = useState(false);
  const [assessment, setAssessment] = useState(null);
  const [showOverrideForm, setShowOverrideForm] = useState(null);
  const [overrideValue, setOverrideValue] = useState('FOUND');
  const [overrideReason, setOverrideReason] = useState('');
  const [pdfBlob, setPdfBlob] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
      setSuggestedTier(null); // Reset suggestion
    }
  };

  const handleAutoSuggestTier = async () => {
    if (!file) {
      alert('Please select a file first');
      return;
    }

    try {
      const content = await file.text();
      const suggested = suggestTier(content);
      setSuggestedTier(suggested);
      setTier(suggested); // Auto-set the tier
    } catch (error) {
      alert('Error reading file: ' + error.message);
    }
  };

  const handleAssess = async () => {
    if (!file) {
      alert('Please select a file');
      return;
    }

    setLoading(true);

    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target.result.split(',')[1];

        const response = await fetch('/api/assess', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            file: base64,
            skillName: file.name,
            tier: tier,
          }),
        });

        const data = await response.json();

        if (data.success) {
          setAssessment(data.assessment);
          // Convert base64 PDF to blob
          const binary = atob(data.pdf);
          const array = [];
          for (let i = 0; i < binary.length; i++) {
            array.push(binary.charCodeAt(i));
          }
          setPdfBlob(
            new Blob([new Uint8Array(array)], { type: 'application/pdf' })
          );
        } else {
          alert('Assessment failed: ' + data.error);
        }
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert('Error: ' + error.message);
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!pdfBlob) return;
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${assessment.skillName}-assessment.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    if (!assessment || !assessment.gaps) return;

    let csv = 'Skill,Criterion,Severity,Description\n';
    assessment.gaps.forEach((gap) => {
      csv += `"${assessment.skillName}","${gap.criterion}","${gap.severity}","${gap.description}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${assessment.skillName}-gaps.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOverride = (criterion, newStatus) => {
    if (!assessment) return;

    const updatedAssessment = { ...assessment };
    const criteria = {
      ...updatedAssessment.baselineResults,
      ...updatedAssessment.tierResults,
    };
    if (criteria[criterion]) {
      criteria[criterion].status = newStatus;
      criteria[criterion].overridden = true;
      criteria[criterion].overrideReason = overrideReason;
    }

    setAssessment(updatedAssessment);
    setShowOverrideForm(null);
    setOverrideValue('FOUND');
    setOverrideReason('');
  };

  if (assessment) {
    return (
      <div className={styles.container}>
        <h1 className={styles.heading1}>Assessment Results</h1>
        <h2 className={styles.heading2}>
          {assessment.skillName} (Tier {assessment.tier})
        </h2>

        <div className={styles.scoreCard}>
          <div className={styles.scoreItem}>
            <span className={styles.scoreItemLabel}>Overall Score:</span>
            <strong className={styles.scoreItemValue}>
              {assessment.overallScore}/{assessment.overallMaxPoints} (
              {assessment.overallPercentage}%)
            </strong>
          </div>
          <div className={styles.scoreItem}>
            <span className={styles.scoreItemLabel}>Verdict:</span>
            <strong
              className={styles.scoreItemValue}
              style={{
                color:
                  assessment.verdict === 'PASS'
                    ? '#008000'
                    : assessment.verdict === 'CONDITIONAL'
                      ? '#FF8C00'
                      : '#FF0000',
              }}
            >
              {assessment.verdict}
            </strong>
          </div>
        </div>

        <h3 className={styles.heading3}>Baseline Criteria (B1–B7)</h3>
        <div className={styles.criteriaGrid}>
          {Object.entries(assessment.baselineResults || {}).map(([key, result]) => (
            <div key={key} className={styles.criterionCard}>
              <div className={styles.criterionHeader}>
                <span
                  className={
                    result.status === 'FOUND'
                      ? styles.criterionStatusFound
                      : result.status === 'PARTIAL'
                        ? styles.criterionStatusPartial
                        : styles.criterionStatusMissing
                  }
                >
                  {result.status}
                </span>
                <strong className={styles.criterionHeaderText}>{key}</strong>
              </div>
              <div className={styles.criterionScore}>
                Score: {Math.round(result.score * 10) / 10}/5
              </div>
              <div className={styles.criterionConfidence}>
                Confidence: {result.confidence}%
              </div>
              {result.evidenceLines && result.evidenceLines.length > 0 && (
                <div className={styles.evidenceLines}>
                  Lines: {result.evidenceLines.join(', ')}
                </div>
              )}
              <button
                onClick={() => {
                  setShowOverrideForm(key);
                  setOverrideValue(result.status);
                }}
                className={styles.overrideBtn}
              >
                Override
              </button>
              {showOverrideForm === key && (
                <div className={styles.overrideForm}>
                  <select
                    value={overrideValue}
                    onChange={(e) => setOverrideValue(e.target.value)}
                    className={styles.overrideFormSelect}
                  >
                    <option value="FOUND">Found</option>
                    <option value="PARTIAL">Partial</option>
                    <option value="MISSING">Missing</option>
                  </select>
                  <textarea
                    placeholder="Reason for override"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    className={styles.overrideFormTextarea}
                  />
                  <button
                    onClick={() => handleOverride(key, overrideValue)}
                    className={styles.overrideFormBtn}
                  >
                    Save Override
                  </button>
                  <button
                    onClick={() => setShowOverrideForm(null)}
                    className={`${styles.overrideFormBtn} ${styles.overrideFormBtnCancel}`}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <h3 className={styles.heading3}>Tier {assessment.tier} Criteria</h3>
        <div className={styles.criteriaGrid}>
          {Object.entries(assessment.tierResults || {}).map(([key, result]) => (
            <div key={key} className={styles.criterionCard}>
              <div className={styles.criterionHeader}>
                <span
                  className={
                    result.status === 'FOUND'
                      ? styles.criterionStatusFound
                      : result.status === 'PARTIAL'
                        ? styles.criterionStatusPartial
                        : styles.criterionStatusMissing
                  }
                >
                  {result.status}
                </span>
                <strong className={styles.criterionHeaderText}>{key}</strong>
              </div>
              <div className={styles.criterionScore}>
                Score: {Math.round(result.score * 10) / 10}/5
              </div>
              <div className={styles.criterionConfidence}>
                Confidence: {result.confidence}%
              </div>
              {result.evidenceLines && result.evidenceLines.length > 0 && (
                <div className={styles.evidenceLines}>
                  Lines: {result.evidenceLines.join(', ')}
                </div>
              )}
              <button
                onClick={() => {
                  setShowOverrideForm(key);
                  setOverrideValue(result.status);
                }}
                className={styles.overrideBtn}
              >
                Override
              </button>
            </div>
          ))}
        </div>

        {assessment.gaps && assessment.gaps.length > 0 && (
          <>
            <h3 className={styles.heading3}>Gaps Identified</h3>
            <table className={styles.gapTable}>
              <thead>
                <tr>
                  <th className={styles.gapTableHeader}>Criterion</th>
                  <th className={styles.gapTableHeader}>Severity</th>
                  <th className={styles.gapTableHeader}>Description</th>
                </tr>
              </thead>
              <tbody>
                {assessment.gaps.map((gap, idx) => (
                  <tr
                    key={idx}
                    className={
                      gap.severity === 'CRITICAL'
                        ? styles.gapTableRowCritical
                        : gap.severity === 'HIGH'
                          ? styles.gapTableRowHigh
                          : gap.severity === 'MEDIUM'
                            ? styles.gapTableRowMedium
                            : styles.gapTableRowLow
                    }
                  >
                    <td className={styles.gapTableCell}>{gap.criterion}</td>
                    <td className={styles.gapTableCell}>{gap.severity}</td>
                    <td className={styles.gapTableCell}>{gap.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <div className={styles.actions}>
          <button onClick={downloadPDF} className={styles.primaryBtn}>
            Download PDF Report
          </button>
          <button onClick={downloadCSV} className={styles.primaryBtn}>
            Download CSV (Gaps Only)
          </button>
          <button
            onClick={() => {
              setAssessment(null);
              setFile(null);
              setSuggestedTier(null);
            }}
            className={styles.secondaryBtn}
          >
            Assess Another File
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.heading1}>Agent Skills Assessment Tool</h1>
      <p className={styles.paragraph}>
        Upload your skills.md file and we'll automatically assess it against industry standards.
      </p>

      <div className={styles.uploadSection}>
        <h2 className={styles.heading2}>Upload Skills.md File</h2>

        <div className={styles.fileInput}>
          <label className={styles.label} htmlFor="file">
            Select File (.md only, max 8MB):
          </label>
          <input
            id="file"
            type="file"
            accept=".md,.txt"
            onChange={handleFileChange}
            disabled={loading}
            className={styles.fileInputField}
          />
          {file && <p className={styles.fileName}>Selected: {file.name}</p>}
        </div>

        {/* Auto-Suggest Tier Button */}
        {file && !suggestedTier && (
          <button onClick={handleAutoSuggestTier} className={styles.primaryBtn}>
            🤖 Auto-Suggest Tier
          </button>
        )}

        {suggestedTier && (
          <div className={styles.tierInfo}>
            <p className={styles.tierInfoText}>
              ✅ <strong>Suggested Tier: {suggestedTier}</strong>
            </p>
            <p className={styles.tierInfoText}>
              (You can change it below if you disagree)
            </p>
          </div>
        )}

        <div className={styles.tierSelect}>
          <label className={styles.label} htmlFor="tier">
            Agent Tier:
          </label>
          <select
            id="tier"
            value={tier}
            onChange={(e) => setTier(parseInt(e.target.value))}
            disabled={loading}
            className={styles.selectField}
          >
            <option value={1}>Tier 1 (High Risk: executes changes)</option>
            <option value={2}>Tier 2 (Medium Risk: proposes changes)</option>
            <option value={3}>Tier 3 (Low Risk: parses/aggregates)</option>
          </select>
        </div>

        <div className={styles.tierInfo}>
          {tier === 1 && (
            <p className={styles.tierInfoText}>
              <strong>Tier 1:</strong> High-risk agents that execute changes, handle
              safety-critical operations, or touch sensitive data. Requires 100%
              completeness (all criteria must be documented).
            </p>
          )}
          {tier === 2 && (
            <p className={styles.tierInfoText}>
              <strong>Tier 2:</strong> Medium-risk agents that propose changes or handle
              sensitive data (read-only). Requires 85% completeness.
            </p>
          )}
          {tier === 3 && (
            <p className={styles.tierInfoText}>
              <strong>Tier 3:</strong> Low-risk agents that aggregate, parse, or format
              data. Requires 70% completeness.
            </p>
          )}
        </div>

        <button
          onClick={handleAssess}
          disabled={!file || loading}
          className={styles.primaryBtn}
        >
          {loading ? 'Assessing...' : 'Run Assessment'}
        </button>
      </div>
    </div>
  );
}