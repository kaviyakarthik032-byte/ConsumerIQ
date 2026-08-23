import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { spawn } from 'child_process';
import { GoogleGenAI, Type } from '@google/genai';
import { generateLocalAnalysis } from './src/data/analysisEngine.js';
import { ProductInput } from './src/types.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI client lazily if key is provided
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', app: 'ConsumerIQ AI Validation Engine', timestamp: new Date().toISOString() });
});

// Helper function to query SERP API securely from Node.js backend
async function fetchSerpMarketData(query: string): Promise<any> {
  const apiKey = process.env.SERP_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return null;
  }

  try {
    const url = `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&api_key=${apiKey}&engine=google&num=5`;
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (response.ok) {
      const data = await response.json();
      return {
        organic_results: (data.organic_results || []).slice(0, 4).map((r: any) => ({
          title: r.title,
          snippet: r.snippet,
          link: r.link,
          source: r.source || 'Market Search'
        })),
        related_searches: (data.related_searches || []).slice(0, 4).map((s: any) => s.query),
        knowledge_graph: data.knowledge_graph || null
      };
    }
  } catch (err) {
    console.warn('Market search query timeout or error:', err);
  }
  return null;
}

// Helper to invoke Python AI/NLP Backend via child_process
function invokePythonAiEngine(payload: any): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const pyProcess = spawn('python3', [path.join(process.cwd(), 'python_backend', 'ai_engine.py')]);
      let stdoutData = '';
      let stderrData = '';

      pyProcess.stdin.write(JSON.stringify(payload));
      pyProcess.stdin.end();

      pyProcess.stdout.on('data', (chunk) => {
        stdoutData += chunk.toString();
      });

      pyProcess.stderr.on('data', (chunk) => {
        stderrData += chunk.toString();
      });

      pyProcess.on('close', (code) => {
        if (code === 0 && stdoutData.trim()) {
          try {
            const parsed = JSON.parse(stdoutData);
            resolve(parsed);
          } catch (parseErr) {
            reject(parseErr);
          }
        } else {
          reject(new Error(`Python process exited with code ${code}: ${stderrData}`));
        }
      });

      // 8-second safety timeout
      setTimeout(() => {
        pyProcess.kill();
        reject(new Error('Python AI execution timed out'));
      }, 8000);
    } catch (err) {
      reject(err);
    }
  });
}

// Contextual Questions Endpoint for Screen 6 (AI Chat Discovery)
app.post('/api/generate-context-questions', async (req: Request, res: Response) => {
  const { product_name, category, problem_solved, target_audience, differentiator } = req.body;

  const ai = getAIClient();
  if (ai) {
    try {
      const prompt = `You are ConsumerIQ AI assistant.
A founder submitted their initial product idea:
- Name: ${product_name || 'Untitled Idea'}
- Category: ${category || 'Technology'}
- Problem Solved: ${problem_solved || 'Friction in workflow'}
- Target Customer: ${target_audience || 'Consumers'}
- Differentiator: ${differentiator || 'Unique approach'}

Generate exactly 3 intelligent, contextual follow-up discovery questions tailored specifically to this product's domain (e.g. SaaS vs physical vs food vs healthcare).
Output JSON format:
{
  "questions": [
    {
      "id": "q1",
      "question": "Clear follow-up question regarding current alternatives or distribution",
      "contextHint": "Why this matters for market validation",
      "placeholder": "Type your answer..."
    },
    {
      "id": "q2",
      "question": "Target persona willingness to pay or early adopter trigger",
      "contextHint": "Customer desire indicator",
      "placeholder": "Type your answer..."
    },
    {
      "id": "q3",
      "question": "Operational or defensibility question",
      "contextHint": "Moat & execution feasibility",
      "placeholder": "Type your answer..."
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        if (parsed.questions && Array.isArray(parsed.questions)) {
          return res.json(parsed);
        }
      }
    } catch (aiErr) {
      console.info('Context questions using dynamic fallback:', aiErr);
    }
  }

  // Domain-specific tailored fallback questions
  const cat = (category || '').toLowerCase();
  let questions = [
    {
      id: 'q1',
      question: `What makes ${product_name || 'your product'} significantly better than the existing manual workarounds or tools ${target_audience || 'your customers'} currently rely on?`,
      contextHint: 'Competitive Moat & Customer Switching Cost',
      placeholder: 'E.g., Our solution saves 5 hours per week by automating...'
    },
    {
      id: 'q2',
      question: `Who in the ${target_audience || 'target audience'} would be most desperate to buy this solution on Day 1?`,
      contextHint: 'Early Adopter Persona Trigger',
      placeholder: 'E.g., Independent practitioners who lack dedicated admin staff...'
    },
    {
      id: 'q3',
      question: `Why would customers choose your product over established competitors despite your brand being new?`,
      contextHint: 'Value Proposition & Defensibility',
      placeholder: 'E.g., Native integration, 3x faster setup, and transparent pricing...'
    }
  ];

  if (cat.includes('food') || cat.includes('beverage') || cat.includes('cpg')) {
    questions = [
      {
        id: 'q1',
        question: `How do you plan to handle shelf life, initial manufacturing, and direct-to-consumer vs retail distribution for ${product_name}?`,
        contextHint: 'Physical Production & Distribution Channels',
        placeholder: 'E.g., Starting with small-batch co-packers and online subscriptions...'
      },
      {
        id: 'q2',
        question: `What taste, dietary, or lifestyle trigger will cause ${target_audience} to repurchase repeatedly?`,
        contextHint: 'Retention & Repurchase Velocity',
        placeholder: 'E.g., Zero refined sugar, organic certification, daily morning habit...'
      },
      {
        id: 'q3',
        question: `How does your unit cost compare to the retail price you intend to charge?`,
        contextHint: 'Gross Margin & Unit Economics',
        placeholder: 'E.g., Production cost is 25% of the retail selling price...'
      }
    ];
  } else if (cat.includes('health') || cat.includes('wellness') || cat.includes('med')) {
    questions = [
      {
        id: 'q1',
        question: `Are there specific clinical validations, certifications, or data privacy requirements needed before launch?`,
        contextHint: 'Compliance & Safety Barriers',
        placeholder: 'E.g., ISO certified, HIPAA compliant, vetted by certified dietitians...'
      },
      {
        id: 'q2',
        question: `What primary health outcome or habit change does ${product_name} tangibly measure for ${target_audience}?`,
        contextHint: 'Efficacy & Perceived Value',
        placeholder: 'E.g., 30% reduction in sleep latency within 14 days...'
      },
      {
        id: 'q3',
        question: `Will users pay out of pocket or seek insurance / employer wellness reimbursements?`,
        contextHint: 'Payer Dynamics & Pricing Viability',
        placeholder: 'E.g., Direct consumer out-of-pocket subscription with HSA eligibility...'
      }
    ];
  }

  res.json({ questions });
});

// Primary validation analyze handler
async function handleAnalyze(req: Request, res: Response) {
  try {
    const {
      product_name,
      problem_solved,
      target_audience,
      category,
      price,
      differentiator,
      build_type,
      description,
      target_location,
      monetization_model,
      pricing_strategy,
      knows_competitors,
      competitor_names,
      validation_stage,
      chatResponses
    } = req.body;

    const productInput: ProductInput = {
      product_name: product_name || 'Untitled Startup Idea',
      problem_solved: problem_solved || '',
      target_audience: target_audience || 'Working Professionals',
      category: category || 'Software / SaaS',
      price: price ? String(price) : '$29/mo',
      differentiator: differentiator || '',
      build_type: build_type || (category === 'E-Commerce & CPG' ? 'Product' : 'SaaS'),
      description: description || problem_solved || 'Product validation assessment',
      target_location: target_location || 'North America & Global',
      monetization_model: monetization_model || 'Subscription',
      pricing_strategy: pricing_strategy || 'Value based',
      knows_competitors: knows_competitors || 'no',
      competitor_names: competitor_names || '',
      validation_stage: validation_stage || 'Idea Stage',
      chatResponses: chatResponses || {}
    };

    // Step 1: Query SERP API for market research signals
    const searchQuery = `${productInput.product_name} ${productInput.category} ${productInput.target_audience} alternatives pricing`;
    const serpData = await fetchSerpMarketData(searchQuery);

    // Step 2: Try Python AI Engine execution
    let pythonResult: any = null;
    try {
      pythonResult = await invokePythonAiEngine({ product: productInput, serp: serpData });
    } catch (pyErr) {
      console.info('Python AI invocation fallback to GenAI / Engine:', pyErr);
    }

    // Step 3: Check if Gemini API is available for live intelligent expansion
    const ai = getAIClient();
    if (ai) {
      const prompt = `You are the core intelligence of ConsumerIQ, an AI Product Validation Engine.
Evaluate this product idea thoroughly:
- Product Name: ${productInput.product_name}
- Category: ${productInput.category}
- Problem Solved: ${productInput.problem_solved}
- Target Audience: ${productInput.target_audience}
- Planned Price: ${productInput.price}
- Unique Differentiator: ${productInput.differentiator || 'Not specified'}
- Follow-up Founder Answers: ${JSON.stringify(productInput.chatResponses || {})}
${serpData ? `- Real-time Market Search Findings: ${JSON.stringify(serpData)}` : ''}

Evaluate across:
1. Market Demand (0-100)
2. Customer Desirability (0-100)
3. Competitive Position (0-100)
4. Market Trend (0-100)
5. Pricing Potential (0-100)
6. Scalability (0-100)
7. Execution Feasibility (0-100)

Return a comprehensive JSON adhering strictly to the schema.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.INTEGER, description: 'Overall viability score from 0 to 100' },
          recommendation: { type: Type.STRING, description: 'BUILD, REFINE, PIVOT, or STOP' },
          confidence: { type: Type.INTEGER, description: 'Confidence percentage (80-99)' },
          explanation: { type: Type.STRING, description: 'One-sentence concise summary of recommendation' },
          metrics: {
            type: Type.OBJECT,
            properties: {
              marketDemand: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['score', 'explanation']
              },
              customerDesirability: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['score', 'explanation']
              },
              competitivePosition: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['score', 'explanation']
              },
              marketTrend: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['score', 'explanation']
              },
              pricingPotential: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['score', 'explanation']
              },
              executionFeasibility: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['score', 'explanation']
              },
              scalability: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['score', 'explanation']
              }
            },
            required: ['marketDemand', 'customerDesirability', 'competitivePosition', 'marketTrend', 'pricingPotential', 'executionFeasibility', 'scalability']
          },
          competitors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                price: { type: Type.STRING },
                keyFeature: { type: Type.STRING },
                strength: { type: Type.STRING },
                weakness: { type: Type.STRING }
              },
              required: ['name', 'price', 'keyFeature', 'strength', 'weakness']
            }
          },
          differentiationInsight: { type: Type.STRING },
          insights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { type: Type.STRING, description: 'positive, neutral, or warning' },
                tag: { type: Type.STRING }
              },
              required: ['id', 'title', 'description', 'type', 'tag']
            }
          },
          reasons: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3-4 concise bullet points explaining why ConsumerIQ recommends this'
          },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          risks: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          nextSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3-5 actionable recommendations'
          }
        },
        required: ['overallScore', 'recommendation', 'confidence', 'explanation', 'metrics', 'insights', 'reasons', 'strengths', 'risks', 'nextSteps']
      };

      const candidateModels = ['gemini-2.5-flash', 'gemini-3.7-flash', 'gemini-flash-latest'];

      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              systemInstruction: 'You are ConsumerIQ AI Validation Engine. Output strictly JSON adhering to schema. Return valid scores 0-100, recommendation (BUILD, REFINE, PIVOT, or STOP), confidence (80-99), 7 core metrics, 3 competitor cards, differentiation insights, 4 AI insights, 3-4 reasons, 3 strengths, 2 risks, and 3-5 next steps.',
              responseMimeType: 'application/json',
              responseSchema
            }
          });

          if (response.text) {
            const parsed = JSON.parse(response.text);
            const localFallback = generateLocalAnalysis(productInput);

            let recommendation = parsed.recommendation?.toUpperCase();
            if (!['BUILD', 'REFINE', 'PIVOT', 'STOP'].includes(recommendation)) {
              recommendation = parsed.overallScore >= 78 ? 'BUILD' : parsed.overallScore >= 60 ? 'REFINE' : parsed.overallScore >= 45 ? 'PIVOT' : 'STOP';
            }

            const combinedResult = {
              id: `report-${Date.now()}`,
              product: productInput,
              overallScore: parsed.overallScore || localFallback.overallScore,
              recommendation,
              confidence: parsed.confidence || localFallback.confidence,
              explanation: parsed.explanation || localFallback.explanation,
              metrics: {
                marketDemand: parsed.metrics?.marketDemand || localFallback.metrics.marketDemand,
                customerDesirability: parsed.metrics?.customerDesirability || localFallback.metrics.customerDesirability,
                competitivePosition: parsed.metrics?.competitivePosition || localFallback.metrics.competitivePosition,
                marketTrend: parsed.metrics?.marketTrend || localFallback.metrics.marketTrend,
                pricingPotential: parsed.metrics?.pricingPotential || localFallback.metrics.pricingPotential,
                executionFeasibility: parsed.metrics?.executionFeasibility || localFallback.metrics.executionFeasibility,
                scalability: parsed.metrics?.scalability || localFallback.metrics.scalability,
              },
              competitors: parsed.competitors?.length ? parsed.competitors : localFallback.competitors,
              differentiationInsight: parsed.differentiationInsight || localFallback.differentiationInsight,
              charts: {
                ...localFallback.charts,
                radarViability: [
                  { subject: 'Demand', score: parsed.metrics?.marketDemand?.score || 85, benchmark: 68, fullMark: 100 },
                  { subject: 'Customer Desire', score: parsed.metrics?.customerDesirability?.score || 80, benchmark: 65, fullMark: 100 },
                  { subject: 'Competition', score: parsed.metrics?.competitivePosition?.score || 75, benchmark: 70, fullMark: 100 },
                  { subject: 'Trend', score: parsed.metrics?.marketTrend?.score || 82, benchmark: 62, fullMark: 100 },
                  { subject: 'Pricing', score: parsed.metrics?.pricingPotential?.score || 78, benchmark: 66, fullMark: 100 },
                  { subject: 'Execution', score: parsed.metrics?.executionFeasibility?.score || 78, benchmark: 70, fullMark: 100 },
                  { subject: 'Scalability', score: parsed.metrics?.scalability?.score || 84, benchmark: 65, fullMark: 100 }
                ]
              },
              insights: parsed.insights?.length ? parsed.insights : localFallback.insights,
              reasons: parsed.reasons?.length ? parsed.reasons : localFallback.reasons,
              strengths: parsed.strengths?.length ? parsed.strengths : localFallback.strengths,
              risks: parsed.risks?.length ? parsed.risks : localFallback.risks,
              sources: localFallback.sources,
              nextSteps: parsed.nextSteps?.length ? parsed.nextSteps : localFallback.nextSteps,
              timestamp: new Date().toISOString()
            };

            return res.json(combinedResult);
          }
        } catch (modelError: any) {
          console.info(`Model ${modelName} unavailable, trying fallback...`);
          continue;
        }
      }
    }

    if (pythonResult && pythonResult.overallScore) {
      const localFallback = generateLocalAnalysis(productInput);
      const normalizedPythonResult = {
        ...localFallback,
        ...pythonResult,
        charts: {
          ...localFallback.charts,
          ...pythonResult.charts,
          demandTrend: (pythonResult.charts?.demandTrend || localFallback.charts?.demandTrend)?.map((d: any, idx: number) => ({
            month: d.month || `Month ${idx + 1}`,
            demand: Number(d.demand ?? d.interest ?? d.value ?? 60),
            projected: Number(d.projected ?? d.projection ?? (Number(d.demand ?? d.interest ?? 60) + 5)),
            searches: Number(d.searches ?? (1200 + idx * 500))
          }))
        }
      };
      return res.json(normalizedPythonResult);
    }

    // Fallback to local heuristic engine
    const analysis = generateLocalAnalysis(productInput);
    return res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Failed to complete idea validation analysis' });
  }
}

app.post('/api/analyze', handleAnalyze);
app.post('/analyze', handleAnalyze);

async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ConsumerIQ server running on http://0.0.0.0:${PORT}`);
  });
}

start();

