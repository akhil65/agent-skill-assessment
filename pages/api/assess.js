import { assessSkillsMD, calculateGaps } from '../../lib/assessor.js';
import { generatePDFReport } from '../../lib/pdf-generator.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '8mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { file, tier } = req.body;
    
    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // file is base64 encoded from frontend
    const mdContent = Buffer.from(file, 'base64').toString('utf-8');
    const skillName = req.body.skillName || 'unknown';
    const tierNum = parseInt(tier || '1');

    // Run assessment
    const assessmentResult = assessSkillsMD(mdContent, tierNum);
    const gaps = calculateGaps(assessmentResult, tierNum);

    // Generate PDF
    const pdfBuffer = await generatePDFReport(assessmentResult, skillName, tierNum);

    // Return assessment + PDF
    return res.status(200).json({
      success: true,
      assessment: {
        skillName,
        ...assessmentResult,
        gaps,
      },
      pdf: pdfBuffer.toString('base64'),
    });
  } catch (error) {
    console.error('Assessment error:', error);
    return res.status(500).json({ error: error.message });
  }
}