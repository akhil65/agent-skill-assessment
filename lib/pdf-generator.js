import PDFDocument from 'pdfkit';
import { calculateGaps, getMDRemediationRecommendations } from './assessor.js';
import { BASELINE_CRITERIA, TIER1_CRITERIA, TIER2_CRITERIA, TIER3_CRITERIA } from './criteria.js';

export function generatePDFReport(assessmentResult, skillName, tier) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      let pdfBuffer = Buffer.alloc(0);

      // Collect PDF chunks
      doc.on('data', (chunk) => {
        pdfBuffer = Buffer.concat([pdfBuffer, chunk]);
      });

      doc.on('end', () => {
        resolve(pdfBuffer);
      });

      doc.on('error', (err) => {
        reject(err);
      });

      // Cover Page
      doc.fontSize(24).font('Helvetica-Bold').text('Agent Skills Assessment Report', { align: 'center' });
      doc.fontSize(12).font('Helvetica').text('');

      doc.fontSize(14).font('Helvetica-Bold').text('Agent Name:', { continued: false });
      doc.fontSize(12).font('Helvetica').text(skillName);

      doc.fontSize(12).text('');
      doc.fontSize(14).font('Helvetica-Bold').text('Tier:', { continued: false });
      doc.fontSize(12).font('Helvetica').text(String(tier));

      doc.fontSize(12).text('');
      doc.fontSize(14).font('Helvetica-Bold').text('Overall Score:', { continued: false });
      doc.fontSize(12).font('Helvetica').text(`${assessmentResult.overallScore} / ${assessmentResult.overallMaxPoints} (${assessmentResult.overallPercentage}%)`);

      doc.fontSize(12).text('');
      doc.fontSize(14).font('Helvetica-Bold').text('Verdict:', { continued: false });
      const verdictColor =
        assessmentResult.verdict === 'PASS'
          ? '#008000'
          : assessmentResult.verdict === 'CONDITIONAL'
            ? '#FF8C00'
            : '#FF0000';
      doc.fontSize(12).font('Helvetica').fillColor(verdictColor).text(assessmentResult.verdict);
      doc.fillColor('#000000');

      doc.fontSize(12).text('');
      doc.fontSize(14).font('Helvetica-Bold').text('Date:', { continued: false });
      doc.fontSize(12).font('Helvetica').text(new Date().toISOString().split('T')[0]);

      doc.addPage();

      // Executive Summary
      doc.fontSize(16).font('Helvetica-Bold').text('Executive Summary');
      doc.fontSize(12).text('');

      const gaps = calculateGaps(assessmentResult, tier);
      const blockingIssues = gaps.filter((g) => g.severity === 'CRITICAL');
      const highIssues = gaps.filter((g) => g.severity === 'HIGH');

      doc.fontSize(11).font('Helvetica').text(`Total Criteria: ${assessmentResult.overallMaxPoints}`);
      doc.text(`Criteria Met: ${Math.round(assessmentResult.overallScore)}`);
      doc.text(`Pass Threshold: ${tier === 1 ? '100%' : tier === 2 ? '85%' : '70%'}`);
      doc.text('');
      doc.text(`Blocking Issues: ${blockingIssues.length}`);
      doc.text(`High Priority Gaps: ${highIssues.length}`);
      doc.text('');

      doc.fontSize(11).font('Helvetica-Bold').text('Verdict Details:');
      doc.fontSize(11).font('Helvetica');
      if (assessmentResult.verdict === 'PASS') {
        doc.text('✓ All criteria met for this tier. Agent is ready for production.');
      } else if (assessmentResult.verdict === 'CONDITIONAL') {
        doc.text('⚠ Agent can be deployed with additional monitoring and constraints.');
        doc.text('Must address HIGH and CRITICAL gaps within specified timeline.');
      } else {
        doc.text('✗ Cannot deploy. Critical gaps must be resolved first.');
      }

      doc.addPage();

      // Detailed Findings - Baseline Criteria
      doc.fontSize(16).font('Helvetica-Bold').text('Detailed Assessment Findings');
      doc.fontSize(12).text('');

      doc.fontSize(14).font('Helvetica-Bold').text('Baseline Criteria (B1–B7)');
      doc.fontSize(11).text('');

      Object.entries(assessmentResult.baselineResults || {}).forEach(([key, result]) => {
        const criterion = BASELINE_CRITERIA[key];
        const criterionName = criterion ? criterion.name : key;
        const criterionDesc = criterion ? criterion.description : '';

        const color =
          result.status === 'FOUND' ? '#008000' : result.status === 'PARTIAL' ? '#FF8C00' : '#FF0000';

        doc.fontSize(11).font('Helvetica-Bold').fillColor(color).text(`${key}: ${criterionName}`);
        doc.fillColor('#000000').font('Helvetica');

        if (criterionDesc) {
          doc.fontSize(9).text(criterionDesc);
        }

        doc.fontSize(10).text(`Status: ${result.status}`);
        doc.text(`Confidence: ${result.confidence}%`);

        if (result.evidenceLines && result.evidenceLines.length > 0) {
          doc.text(`Evidence found on lines: ${result.evidenceLines.join(', ')}`);
        }

        const findings = Object.entries(result.findings || {})
          .filter(([, v]) => v)
          .map(([k]) => k)
          .join(', ');
        if (findings) {
          doc.text(`Detected: ${findings}`);
        }

        doc.text(`Score: ${Math.round(result.score * 10) / 10} / 5`);
        doc.text('');
      });

      doc.addPage();

      // Detailed Findings - Tier-Specific Criteria
      const tierCriteriaMap = {
        1: TIER1_CRITERIA,
        2: TIER2_CRITERIA,
        3: TIER3_CRITERIA,
      };

      const tierCriteria = tierCriteriaMap[assessmentResult.tier] || {};

      doc.fontSize(14).font('Helvetica-Bold').text(`Tier ${assessmentResult.tier} Criteria`);
      doc.fontSize(11).text('');

      Object.entries(assessmentResult.tierResults || {}).forEach(([key, result]) => {
        const criterion = tierCriteria[key];
        const criterionName = criterion ? criterion.name : key;
        const criterionDesc = criterion ? criterion.description : '';

        const color =
          result.status === 'FOUND' ? '#008000' : result.status === 'PARTIAL' ? '#FF8C00' : '#FF0000';

        doc.fontSize(11).font('Helvetica-Bold').fillColor(color).text(`${key}: ${criterionName}`);
        doc.fillColor('#000000').font('Helvetica');

        if (criterionDesc) {
          doc.fontSize(9).text(criterionDesc);
        }

        doc.fontSize(10).text(`Status: ${result.status}`);
        doc.text(`Confidence: ${result.confidence}%`);

        if (result.evidenceLines && result.evidenceLines.length > 0) {
          doc.text(`Evidence found on lines: ${result.evidenceLines.join(', ')}`);
        }

        const findings = Object.entries(result.findings || {})
          .filter(([, v]) => v)
          .map(([k]) => k)
          .join(', ');
        if (findings) {
          doc.text(`Detected: ${findings}`);
        }

        doc.text(`Score: ${Math.round(result.score * 10) / 10} / 5`);
        doc.text('');
      });

      doc.addPage();

      // Gap Register
      if (gaps.length > 0) {
        doc.fontSize(16).font('Helvetica-Bold').text('Gap Register');
        doc.fontSize(12).text('');

        // Table header
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('Criterion', 50, doc.y, { width: 80 });
        doc.text('Name', 140, doc.y, { width: 120 });
        doc.text('Severity', 280, doc.y, { width: 80 });
        doc.moveTo(50, doc.y + 5).lineTo(550, doc.y + 5).stroke();
        doc.moveDown();

        // Gaps
        doc.fontSize(9).font('Helvetica');
        gaps.forEach((gap) => {
          // Get criterion name from criteria maps
          let criterionName = gap.criterion;
          if (gap.criterion.startsWith('B')) {
            const bc = BASELINE_CRITERIA[gap.criterion];
            criterionName = bc ? bc.name : gap.criterion;
          } else if (gap.criterion.startsWith('T1')) {
            const tc = TIER1_CRITERIA[gap.criterion];
            criterionName = tc ? tc.name : gap.criterion;
          } else if (gap.criterion.startsWith('T2')) {
            const tc = TIER2_CRITERIA[gap.criterion];
            criterionName = tc ? tc.name : gap.criterion;
          } else if (gap.criterion.startsWith('T3')) {
            const tc = TIER3_CRITERIA[gap.criterion];
            criterionName = tc ? tc.name : gap.criterion;
          }

          const color =
            gap.severity === 'CRITICAL'
              ? '#FF0000'
              : gap.severity === 'HIGH'
                ? '#FF8C00'
                : gap.severity === 'MEDIUM'
                  ? '#FFC700'
                  : '#0000FF';
          doc.fillColor(color);
          doc.text(gap.criterion, 50, doc.y, { width: 80 });
          doc.text(criterionName, 140, doc.y, { width: 120 });
          doc.text(gap.severity, 280, doc.y, { width: 80 });
          doc.fillColor('#000000');
          doc.moveTo(50, doc.y + 3).lineTo(550, doc.y + 3).stroke();
          doc.moveDown(5);
        });
      }

      doc.addPage();

      // Remediation Recommendations
      const recommendations = getMDRemediationRecommendations(gaps, assessmentResult);
      if (Object.keys(recommendations).length > 0) {
        doc.fontSize(16).font('Helvetica-Bold').text('MD File Remediation Recommendations');
        doc.fontSize(12).text('');

        Object.entries(recommendations).forEach(([criterion, recommendation]) => {
          // Get criterion name
          let criterionName = criterion;
          if (criterion.startsWith('B')) {
            const bc = BASELINE_CRITERIA[criterion];
            criterionName = bc ? `${criterion}: ${bc.name}` : criterion;
          } else if (criterion.startsWith('T1')) {
            const tc = TIER1_CRITERIA[criterion];
            criterionName = tc ? `${criterion}: ${tc.name}` : criterion;
          } else if (criterion.startsWith('T2')) {
            const tc = TIER2_CRITERIA[criterion];
            criterionName = tc ? `${criterion}: ${tc.name}` : criterion;
          } else if (criterion.startsWith('T3')) {
            const tc = TIER3_CRITERIA[criterion];
            criterionName = tc ? `${criterion}: ${tc.name}` : criterion;
          }

          doc.fontSize(12).font('Helvetica-Bold').text(criterionName);
          doc.fontSize(10).font('Helvetica').text(recommendation);
          doc.text('');
        });
      }

      // End the document
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}