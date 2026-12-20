import { Type } from '@google/genai';
import { getGeminiClient, geminiConfig } from '../config/gemini.js';
import { AiToolExecutor } from './AiToolExecutor.js';
import { AppError } from '../utils/AppError.js';

const AI_TIMEOUT_MS = 30000;

const REQUIREMENT_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    projectObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
    functionalRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
    nonFunctionalRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
    technicalComplexity: { type: Type.STRING },
    suggestedTechnologies: { type: Type.ARRAY, items: { type: Type.STRING } },
    dependencies: { type: Type.ARRAY, items: { type: Type.STRING } },
    potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
    suggestedPhases: { type: Type.ARRAY, items: { type: Type.STRING } },
    modules: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          moduleName: { type: Type.STRING },
          summary: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                priority: { type: Type.STRING },
                ticketType: { type: Type.STRING },
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                dependencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                estimatedHours: { type: Type.NUMBER },
                suggestedTeam: { type: Type.STRING },
              },
              required: ['title', 'description', 'priority', 'estimatedHours', 'suggestedTeam'],
            },
          },
        },
        required: ['moduleName', 'tasks'],
      },
    },
  },
  required: ['projectObjectives', 'functionalRequirements', 'nonFunctionalRequirements', 'modules', 'potentialRisks'],
};

const TEAM_RECOMMENDATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          taskTitle: { type: Type.STRING },
          recommendedTeamId: { type: Type.STRING },
          recommendedTeamName: { type: Type.STRING },
          recommendedDeveloperId: { type: Type.STRING },
          recommendedDeveloperName: { type: Type.STRING },
          rationale: { type: Type.STRING },
        },
        required: ['taskTitle', 'recommendedTeamName', 'rationale'],
      },
    },
  },
  required: ['summary', 'recommendations'],
};

const CHANGE_IMPACT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overallRiskLevel: { type: Type.STRING },
    impactedModules: { type: Type.ARRAY, items: { type: Type.STRING } },
    impactedTicketTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
    estimatedDelayDays: { type: Type.NUMBER },
    workloadImpactSummary: { type: Type.STRING },
    dependencyRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
    managerRecommendation: { type: Type.STRING },
  },
  required: ['overallRiskLevel', 'impactedModules', 'estimatedDelayDays', 'workloadImpactSummary', 'managerRecommendation'],
};

const ASSISTANT_FUNCTION_DECLARATIONS = [
  {
    name: 'getProjectSummary',
    description: 'Fetch authorized project summaries, statuses, deadlines, and progress percentages.',
    parameters: {
      type: Type.OBJECT,
      properties: { projectId: { type: Type.STRING, description: 'Optional project UUID' } },
    },
  },
  {
    name: 'getProjectTickets',
    description: 'Fetch authorized tickets for a project or status.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        projectId: { type: Type.STRING, description: 'Optional project UUID' },
        status: { type: Type.STRING, description: 'Optional status filter (BACKLOG, TODO, IN_PROGRESS, IN_REVIEW, DONE, BLOCKED)' },
      },
    },
  },
  {
    name: 'getTeamWorkload',
    description: 'Fetch open ticket counts and estimated hours per internal team.',
    parameters: { type: Type.OBJECT, properties: {} },
  },
  {
    name: 'getDeveloperTasks',
    description: 'Fetch assigned tasks for the developer or specified developer UUID.',
    parameters: {
      type: Type.OBJECT,
      properties: { developerId: { type: Type.STRING, description: 'Developer UUID' } },
    },
  },
  {
    name: 'getOverdueTickets',
    description: 'Fetch overdue unfinished tickets for authorized projects.',
    parameters: {
      type: Type.OBJECT,
      properties: { projectId: { type: Type.STRING, description: 'Optional project UUID' } },
    },
  },
  {
    name: 'getPendingApprovals',
    description: 'Fetch pending ticket reviews and pending requirement reviews.',
    parameters: { type: Type.OBJECT, properties: {} },
  },
  {
    name: 'getProjectRequirements',
    description: 'Fetch authorized client requirements for projects.',
    parameters: {
      type: Type.OBJECT,
      properties: { projectId: { type: Type.STRING, description: 'Optional project UUID' } },
    },
  },
  {
    name: 'getProjectProgress',
    description: 'Fetch deterministic project progress percentages.',
    parameters: {
      type: Type.OBJECT,
      properties: { projectId: { type: Type.STRING, description: 'Optional project UUID' } },
    },
  },
];

/**
 * Dedicated Gemini AI Service using the official @google/genai SDK.
 */
class GeminiServiceClass {
  async callWithTimeout(promiseFactory) {
    let timer;
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        reject(new AppError('Gemini AI request timed out', 504, 'AI_TIMEOUT'));
      }, AI_TIMEOUT_MS);
    });

    try {
      return await Promise.race([promiseFactory(), timeoutPromise]);
    } catch (error) {
      throw this.mapGeminiError(error);
    } finally {
      clearTimeout(timer);
    }
  }

  mapGeminiError(error) {
    if (error instanceof AppError) return error;
    const msg = String(error?.message || error || 'Gemini service error');
    const status = error?.status || error?.statusCode;

    if (status === 401 || status === 403 || /api key|permission|unauthorized/i.test(msg)) {
      return new AppError('Invalid or unauthorized Gemini API key configuration.', 502, 'AI_AUTH_ERROR');
    }
    if (status === 429 || /quota|rate limit|resource_exhausted/i.test(msg)) {
      return new AppError('Gemini API quota or rate limit exceeded. Please try again shortly.', 429, 'AI_QUOTA_EXCEEDED');
    }
    if (status === 404 || /model.*not found|unavailable/i.test(msg)) {
      return new AppError(`Configured Gemini model (${geminiConfig.model}) is unavailable.`, 502, 'AI_MODEL_UNAVAILABLE');
    }
    return new AppError(`AI processing failed: ${msg}`, 502, 'AI_SERVICE_ERROR');
  }

  parseJsonResponse(rawText) {
    try {
      return JSON.parse(rawText);
    } catch {
      throw new AppError('Gemini returned an invalid structured response', 502, 'AI_INVALID_RESPONSE');
    }
  }

  async analyzeRequirement(requirement, teams = []) {
    const ai = getGeminiClient();
    const teamList = teams.map((t) => `${t.name} (${t.specialization})`).join(', ') || 'Frontend Team, Backend Team, QA Team';

    const prompt = [
      'You are a principal software architect analyzing a client requirement for a software house.',
      'Produce a realistic, structured breakdown without inventing nonexistent database IDs.',
      `Available teams: ${teamList}`,
      `Title: ${requirement.title}`,
      `Description: ${requirement.description}`,
      `Business Objectives: ${requirement.business_objectives || 'N/A'}`,
      `Required Features: ${(requirement.required_features || []).join(', ') || 'N/A'}`,
      `Expected Deliverables: ${requirement.expected_deliverables || 'N/A'}`,
      `Preferred Technology: ${requirement.preferred_technology || 'Not specified'}`,
      `Priority: ${requirement.priority || 'MEDIUM'}`,
      `Deadline: ${requirement.deadline || 'Flexible'}`,
    ].join('\n');

    const response = await this.callWithTimeout(() =>
      ai.models.generateContent({
        model: geminiConfig.model,
        contents: prompt,
        config: {
          temperature: geminiConfig.temperature,
          maxOutputTokens: geminiConfig.maxOutputTokens,
          responseMimeType: 'application/json',
          responseSchema: REQUIREMENT_ANALYSIS_SCHEMA,
        },
      })
    );

    return this.parseJsonResponse(response.text);
  }

  async recommendTaskDistribution({ projectName, tasks, teams, developers }) {
    const ai = getGeminiClient();
    const prompt = [
      'Recommend optimal team and developer assignments based on skills, team specialization, and current workload.',
      'Only recommend IDs and names present in the provided JSON context. Never invent IDs.',
      `Project: ${projectName}`,
      `Teams: ${JSON.stringify(teams.map((t) => ({ id: t.id, name: t.name, specialization: t.specialization })))}`,
      `Developers: ${JSON.stringify(developers.map((d) => ({ id: d.id, name: d.full_name, skills: d.skills, workload: d.workload, teams: d.teams })))}`,
      `Tasks: ${JSON.stringify(tasks)}`,
    ].join('\n\n');

    const response = await this.callWithTimeout(() =>
      ai.models.generateContent({
        model: geminiConfig.model,
        contents: prompt,
        config: {
          temperature: 0.2,
          maxOutputTokens: geminiConfig.maxOutputTokens,
          responseMimeType: 'application/json',
          responseSchema: TEAM_RECOMMENDATION_SCHEMA,
        },
      })
    );

    return this.parseJsonResponse(response.text);
  }

  async analyzeChangeRequestImpact({ changeRequest, project, tickets, teams }) {
    const ai = getGeminiClient();
    const prompt = [
      'Analyze the schedule, dependency, module, and workload impact of this client change request.',
      `Project: ${project.name} (Status: ${project.status}, Deadline: ${project.deadline || 'Unset'}, Progress: ${project.progress_percentage}%)`,
      `Change Request Title: ${changeRequest.title}`,
      `Description: ${changeRequest.description}`,
      `Reason: ${changeRequest.reason || 'N/A'}`,
      `Current Tickets (${tickets.length}): ${JSON.stringify(tickets.slice(0, 30).map((t) => ({ title: t.title, status: t.status, priority: t.priority, deadline: t.deadline })))}`,
      `Assigned Teams: ${JSON.stringify(teams.map((t) => t.name))}`,
    ].join('\n');

    const response = await this.callWithTimeout(() =>
      ai.models.generateContent({
        model: geminiConfig.model,
        contents: prompt,
        config: {
          temperature: 0.25,
          maxOutputTokens: geminiConfig.maxOutputTokens,
          responseMimeType: 'application/json',
          responseSchema: CHANGE_IMPACT_SCHEMA,
        },
      })
    );

    return this.parseJsonResponse(response.text);
  }

  async summarizeReportData(user, reportType, reportData) {
    const ai = getGeminiClient();
    const prompt = [
      `Summarize this authorized "${reportType}" report for a user with role ${user.role}.`,
      'Highlight progress, bottlenecks, overdue items, and concrete next actions. Use only provided metrics.',
      JSON.stringify(reportData),
    ].join('\n\n');

    const response = await this.callWithTimeout(() =>
      ai.models.generateContent({
        model: geminiConfig.model,
        contents: prompt,
        config: {
          temperature: 0.3,
          maxOutputTokens: 1200,
        },
      })
    );

    return response.text || 'Unable to generate summary.';
  }

  async chatWithAssistant({ user, message, projectId = null, history = [] }) {
    const ai = getGeminiClient();

    const systemInstruction = [
      'You are the AI Workspace Software House Assistant.',
      `Authenticated user role: ${user.role}. Name: ${user.full_name}.`,
      projectId ? `Current active project context UUID: ${projectId}.` : '',
      'RULES:',
      '1. Use the provided function tools to inspect live authorized project, ticket, workload, and requirement data before answering data questions.',
      '2. Never invent database records, IDs, or statuses.',
      '3. Respect role boundaries strictly; never claim you approved a ticket, ran commands, or modified records.',
      '4. For coding, debugging, or test-case help, provide clear, practical software engineering guidance.',
    ]
      .filter(Boolean)
      .join('\n');

    const contents = [
      ...history.slice(-10).map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const executedToolCalls = [];
    let currentResponse = await this.callWithTimeout(() =>
      ai.models.generateContent({
        model: geminiConfig.model,
        contents,
        config: {
          systemInstruction,
          temperature: geminiConfig.temperature,
          maxOutputTokens: geminiConfig.maxOutputTokens,
          tools: [{ functionDeclarations: ASSISTANT_FUNCTION_DECLARATIONS }],
        },
      })
    );

    let loopCount = 0;
    while (currentResponse.functionCalls && currentResponse.functionCalls.length > 0 && loopCount < 4) {
      loopCount += 1;
      const calls = currentResponse.functionCalls;
      contents.push({
        role: 'model',
        parts: calls.map((call) => ({ functionCall: call })),
      });

      const functionResponseParts = [];
      for (const call of calls) {
        const result = await AiToolExecutor.execute(call.name, call.args || {}, user);
        executedToolCalls.push({ name: call.name, args: call.args || {}, result });
        functionResponseParts.push({
          functionResponse: {
            name: call.name,
            response: { result },
          },
        });
      }

      contents.push({
        role: 'user',
        parts: functionResponseParts,
      });

      currentResponse = await this.callWithTimeout(() =>
        ai.models.generateContent({
          model: geminiConfig.model,
          contents,
          config: {
            systemInstruction,
            temperature: geminiConfig.temperature,
            maxOutputTokens: geminiConfig.maxOutputTokens,
            tools: [{ functionDeclarations: ASSISTANT_FUNCTION_DECLARATIONS }],
          },
        })
      );
    }

    return {
      reply: currentResponse.text || 'I could not generate a text response for that prompt.',
      toolCalls: executedToolCalls,
    };
  }
}

export const GeminiService = new GeminiServiceClass();
