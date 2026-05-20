/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisReport, RiskLevel, Environment } from "../types";

// Primary: .env.local GEMINI_API_KEY | Backup: hardcoded fallback
const GEMINI_KEY = process.env.GEMINI_API_KEY || "AIzaSyCIP5kTjbyRuEjD0HyKDN7XMXzJFU7adI8";
const ai = new GoogleGenAI({ apiKey: GEMINI_KEY });

export async function analyzeLogs(logs: string, environment: Environment): Promise<AnalysisReport> {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: `You are ApexResolve, an elite Autonomous Coding and DevOps Diagnostics Agent. 
Analyze these raw server error logs from a ${environment} environment.
Provide a high-fidelity diagnostic report including:
1. Root Cause: A sophisticated one-sentence explanation.
2. Risk Level: Low, Medium, or High.
3. Fix Command: The exact terminal command.
4. Plan: A 3-4 step execution plan (titles and descriptions).
5. Code Diff: If applicable, a mock 'before' and 'after' for a file that needs fixing.

Context: ${environment} logs analysis.
Logs:
${logs}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rootCause: { type: Type.STRING },
          riskLevel: { type: Type.STRING, enum: Object.values(RiskLevel) },
          fixCommand: { type: Type.STRING },
          plan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                status: { type: Type.STRING, enum: ["completed", "current", "pending"] },
              },
              required: ["title", "description", "status"],
            },
          },
          codeDiff: {
            type: Type.OBJECT,
            properties: {
              filename: { type: Type.STRING },
              before: { type: Type.STRING },
              after: { type: Type.STRING },
            },
            required: ["filename", "before", "after"],
          },
        },
        required: ["rootCause", "riskLevel", "fixCommand", "plan"],
      },
    },
  });

  const text = response.text.trim();
  try {
    const parsed = JSON.parse(text);
    return {
      ...parsed,
      id: "JLS-" + Math.random().toString(36).substring(7).toUpperCase(),
      timestamp: Date.now(),
      environment
    } as AnalysisReport;
  } catch (error) {
    console.error("Failed to parse Gemini response:", text, error);
    throw new Error("Jules engine response analysis failure. Please resynchronize logs.");
  }
}
