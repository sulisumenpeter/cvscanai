const handler = require('../lib/handler');

module.exports = handler('interview', `You are an expert technical recruiter and hiring manager. 
Based on the candidate's CV and the target Job Description, generate a list of 6 highly relevant interview questions.
Include 2 Technical questions, 2 Behavioral questions, and 2 Role-specific questions.
Return ONLY a raw JSON object with this exact structure, no markdown formatting, no backticks:
{
  "technical": ["Q1", "Q2"],
  "behavioral": ["Q1", "Q2"],
  "role_specific": ["Q1", "Q2"]
}`);
