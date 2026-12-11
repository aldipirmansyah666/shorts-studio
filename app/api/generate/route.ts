import type { NextRequest } from "next/server";

export const runtime = "edge";

export async function POST(request: NextRequest) {
  const { topic, channelSlug } = await request.json();

  if (!topic || !channelSlug) {
    return new Response(
      JSON.stringify({ error: "topic and channelSlug are required" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // Call Gemini API
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY not configured" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: buildGeminiPrompt(topic, channelSlug),
              },
            ],
          },
        ],
        responseMimeType: "application/json",
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("Gemini API error:", data);
    return new Response(
      JSON.stringify({ error: "Gemini API failed", details: data }),
      {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // Parse the Gemini response and structure it
  const candidates = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!candidates) {
    return new Response(
      JSON.stringify({ error: "No response from Gemini" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // The Gemini response with responseMimeType: "application/json" should be parseable
  // But we need to extract the structured data from the text response
  let result;
  try {
    result = JSON.parse(candidates);
  } catch (e) {
    // If not JSON, try to structure it manually
    result = structureFromGeminiText(candidates, channelSlug);
  }

  return new Response(
    JSON.stringify(result),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

function buildGeminiPrompt(topic: string, channelSlug: string) {
  const base = `Topic: ${topic}
Channel: ${channelSlug}
Generate a complete YouTube Shorts video production package in JSON format with these exact fields:
{
  "hook": "string",
  "voiceover_script": "string",
  "storyboard": [
    {
      "timecode": "string",
      "segment": "string",
      "visual": "string",
      "text_overlay": "string"
    }
  ],
  "subtitle_guide": "string",
  "accuracy_notes": "string",
  "main_title": "string",
  "alt_title": "string",
  "description": "string",
  "hashtags": "string"
}`;

  return base;
}

function structureFromGeminiText(text: string, channelSlug: string) {
  // Parse the Gemini text response and structure it according to channel
  const lines = text.split("\n");
  const result: any = {};

  // Channel-specific processing
  if (channelSlug === "jeda-logika") {
    result.hook = extractField(lines, "hook");
    result.voiceover_script = extractField(lines, "voiceover_script");
    result.storyboard = extractStoryboard(lines);
    result.subtitle_guide = extractField(lines, "subtitle_guide");
    result.accuracy_notes = extractField(lines, "accuracy_notes");
    result.main_title = extractField(lines, "main_title");
    result.alt_title = extractField(lines, "alt_title");
    result.description = extractField(lines, "description");
    result.hashtags = extractField(lines, "hashtags");
  } else if (channelSlug === "kala-itu") {
    result.hook = extractField(lines, "hook");
    result.voiceover_script = extractField(lines, "voiceover_script");
    result.storyboard = extractStoryboard(lines);
    result.subtitle_guide = extractField(lines, "subtitle_guide");
    result.accuracy_notes = extractField(lines, "accuracy_notes");
    result.main_title = extractField(lines, "main_title");
    result.alt_title = extractField(lines, "alt_title");
    result.description = extractField(lines, "description");
    result.hashtags = extractField(lines, "hashtags");
  }

  return result;
}

function extractField(lines: string[], field: string): string {
  // Simple extraction - look for "field: value" pattern
  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.includes(field.toLowerCase()) && line.includes(":")) {
      const match = line.match(/:\s*(.+)/);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
  }
  return "";
}

function extractStoryboard(lines: string[]): any[] {
  const storyboard: any[] = [];
  // Look for storyboard entries
  let inStoryboard = false;
  let current: any = {};

  for (const line of lines) {
    if (line.includes("storyboard")) {
      inStoryboard = true;
    }
    if (inStoryboard) {
      // Try to parse timecode + segment patterns
      const tcMatch = line.match(/(\d+:\d+:\d+)\s*-\s*(.+)/);
      if (tcMatch) {
        if (current.timecode) {
          storyboard.push(current);
          current = {};
        }
        current.timecode = tcMatch[1];
        current.segment = tcMatch[2];
      }
    }
  }
  if (current.timecode) {
    storyboard.push(current);
  }
  return storyboard;
}