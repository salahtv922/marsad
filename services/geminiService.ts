
import { GoogleGenAI, Type } from "@google/genai";
import type { Report, Source } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const reportSchema = {
    type: Type.OBJECT,
    properties: {
        dailyBriefing: {
            type: Type.STRING,
            description: "A concise, well-written executive summary (1-2 paragraphs) of the overall security situation. It must start with a 1-sentence 'bottom line up front' (BLUF) stating the most critical development. Written in the language of the user's prompt.",
        },
        incidents: {
            type: Type.ARRAY,
            description: "A list of unique, significant security incidents, treated as 'Key Intelligence Points'.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "An action-oriented, specific headline (e.g., 'JNIM Ambush on Military Convoy near Gao'). Language should match the user's prompt." },
                    location: { type: Type.STRING, description: "Specific location of the incident (e.g., 'Gao, Mali')." },
                    date: { type: Type.STRING, description: "The date of the incident in YYYY-MM-DD format." },
                    summary: { type: Type.STRING, description: "A concise, factual narrative of the incident, detailing what happened. Language should match the user's prompt." },
                    impact: { type: Type.STRING, description: "Reported casualties, losses, or other consequences. Quantify where possible. State 'Not specified' if unknown." },
                    actors: { type: Type.STRING, description: "The specific group or entity attributed with the attack. State 'Unclaimed' or 'Unknown' if not specified." },
                    category: { type: Type.STRING, description: "Categorize the incident (e.g., 'Armed Attack', 'IED Explosion', 'Clash', 'Political Statement')." },
                    significance: { type: Type.STRING, description: "CRITICAL: A brief analytical assessment of why this incident is significant (e.g., 'First major attack in this area in 6 months', 'Indicates a new tactic by the group', 'Potential to escalate ethnic tensions'). Language should match the user's prompt." },
                    sources: {
                        type: Type.ARRAY,
                        description: "A list of specific source objects (title and URI) that directly corroborate the information for this particular incident.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                uri: { type: Type.STRING, description: "The direct URL to the source article." },
                                title: { type: Type.STRING, description: "The title of the source article." }
                            },
                             required: ["uri", "title"],
                        }
                    }
                },
                required: ["title", "location", "date", "summary", "impact", "actors", "category", "significance", "sources"],
            },
        },
    },
    required: ["dailyBriefing", "incidents"],
};

const extractJson = (text: string): any => {
    const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
    const match = text.match(jsonRegex);
    if (match && match[1]) {
        try {
            return JSON.parse(match[1]);
        } catch (e) {
            console.error("Failed to parse JSON from markdown:", match[1], e);
        }
    }
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON from response text:", text);
      throw new Error("Invalid JSON response from model");
    }
};

export const generateSecurityReport = async (
    startDate: string,
    endDate: string,
    countries: string[],
    keyThemes: string,
    language: 'en' | 'ar'
): Promise<Report | null> => {
    const langInstruction = language === 'ar' ? 'استجب باللغة العربية.' : 'Respond in English.';
    const jsonSchemaString = JSON.stringify(reportSchema, null, 2);

    const prompt = `
        **MISSION:** Your function is that of a senior intelligence analyst for a specialized press agency covering the Sahel. Your output must be a concise, factual, and highly structured intelligence report, NOT a general news summary.

        **Report Parameters:**
        - Time Period: ${startDate} to ${endDate}.
        - Countries of Focus: ${countries.join(', ')}.
        - User-Specified Themes: ${keyThemes || 'None specified'}.

        **Mandatory Operating Procedure:**
        1.  **Multi-Vector Intelligence Gathering:** Conduct a wide-ranging search based on both user themes and the following 'Standing Intelligence Requirements' (SIRs):
            - **Extremist/Jihadist Activity:** Attacks, movements, claims from JNIM, ISGS, and affiliates.
            - **State & International Security Operations:** Counter-terrorism actions, arrests, official military statements.
            - **Political & Governance Stability:** Major government decisions, protests, coup-related activities, political instability indicators.
            - **Inter-communal & Ethnic Conflict:** Violent clashes between community or ethnic groups.
            - **Major Criminal Activity:** Significant kidnappings, large-scale banditry (coupeurs de route).
            - **Humanitarian Crises:** Mass displacement due to violence, attacks on humanitarian workers.

        2.  **Analysis & Synthesis:** Critically analyze all retrieved information. Synthesize findings into distinct intelligence points. Discard low-value or unverified information. Focus only on events with strategic or tactical implications.

        3.  **Report Formatting:** The entire final output must be a single, valid JSON object, enclosed in \`\`\`json markdown, strictly adhering to the schema below.
            // FIX: Removed backticks from field descriptions to prevent potential parsing errors.
            - **dailyBriefing (Executive Summary):** Must begin with a 1-sentence "bottom line up front" (BLUF) stating the most critical development in the period. Follow with a concise paragraph summarizing the overall security landscape and key trends.
            - **incidents (Key Intelligence Points):** Each object is a distinct, significant event.
                - title: Must be an action-oriented, specific headline.
                - summary: A factual narrative of what happened.
                - significance: **This is CRITICAL.** Provide a brief analytical assessment of WHY this event matters. What does it indicate? (e.g., shift in tactics, geographic expansion, potential for escalation).
                - sources: Provide specific, verifiable source URLs for THIS incident alone.

        **Schema:**
        ${jsonSchemaString}

        **Language Compliance:** ${langInstruction} The entire JSON response, including all keys and string values, must be in the specified language.

        **Zero Results:** If no significant incidents are found matching ANY criteria, return a valid JSON with an empty 'incidents' array and a 'dailyBriefing' stating that no significant events were found.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const reportData = extractJson(response.text);
        
        if (!reportData.incidents) {
             reportData.incidents = [];
        }

        return reportData as Report;

    } catch (error) {
        console.error("Error generating security report:", error);
        return null;
    }
};
