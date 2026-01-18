import { generateAIResponse, parseJsonResponse } from './client.js';

const EXECUTION_PLAN_PROMPT = `You are an expert Technical Project Manager.
Your job is to convert a Product Requirements Document (PRD) into an actionable execution plan.

PROJECT CONTEXT:
Project Name: {projectName}
MVP Scope: {mvpScope}
Goals: {goals}

TASK:
Break down the MVP Scope into logical Milestones (Sprints/Phases) and granular Tasks.
- Milestones should be roughly 1-2 weeks of work.
- Tasks should be specific, actionable, and assignable.
- Prioritize "Must-Have" features first.

Respond ONLY with valid JSON:
{
  "milestones": [
    {
      "title": "Milestone Title (e.g. Core Infrastructure Setup)",
      "description": "Goal of this milestone",
      "tasks": [
        {
          "title": "Task Title (e.g. Set up database schema)",
          "description": "Details about the task",
          "priority": "high|medium|low"
        }
      ]
    }
  ]
}
`;

export async function generateExecutionPlan(project: {
  name: string;
  prd: { mvpScope: any[]; goals: any[] };
}) {
  const prompt = EXECUTION_PLAN_PROMPT
    .replace('{projectName}', project.name)
    .replace('{mvpScope}', JSON.stringify(project.prd.mvpScope, null, 2))
    .replace('{goals}', JSON.stringify(project.prd.goals, null, 2));

  const response = await generateAIResponse(prompt);
  return parseJsonResponse<{
    milestones: {
      title: string;
      description: string;
      tasks: { title: string; description: string; priority: 'high' | 'medium' | 'low' }[];
    }[];
  }>(response);
}

const REPORT_PROMPT = `You are an expert Technical Project Manager.
Analyze the following project status to generate a Weekly Progress Report.

PROJECT CONTEXT:
Project: {projectName}

TASKS COMPLETED THIS WEEK:
{completedTasks}

TASKS IN PROGRESS / UPCOMING:
{activeTasks}

TASK:
Generate a concise status report.
- Identify 2-3 key "Wins" (significant forward progress).
- Identify potential "Blockers" or risks based on complex or stalled tasks.
- If there are no clear blockers, list "None" or potential risks.

Respond ONLY with valid JSON:
{
  "wins": ["Win 1", "Win 2"],
  "blockers": ["Blocker 1", "Blocker 2"]
}
`;

export async function generateProgressReport(project: {
  name: string;
  completedTasks: { title: string; description: string | null }[];
  activeTasks: { title: string; description: string | null; status: string }[];
}) {
  const prompt = REPORT_PROMPT
    .replace('{projectName}', project.name)
    .replace('{completedTasks}', JSON.stringify(project.completedTasks, null, 2))
    .replace('{activeTasks}', JSON.stringify(project.activeTasks, null, 2));

  const response = await generateAIResponse(prompt);
  return parseJsonResponse<{
    wins: string[];
    blockers: string[];
  }>(response);
}
