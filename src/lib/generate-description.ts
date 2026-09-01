"use server";

import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";

export interface GenerateDescriptionInput {
  notes: string;
  neighborhood?: string;
  priceMonthly?: string;
  bedrooms?: string;
  bathrooms?: string;
}

export interface GenerateDescriptionResult {
  status: "success" | "error";
  description?: string;
  message?: string;
}

const SYSTEM_PROMPT = `You write short listing descriptions for Vanity, a sublet marketplace connecting NYC summer interns and new grads. A host gives you rough, informal notes about their place; turn them into a polished, warm, and professional 2-4 sentence description a prospective renter would find inviting.

Rules:
- Stay strictly grounded in what the host actually wrote. Never invent amenities, an address, a building name, roommates, or any other detail they didn't mention.
- No emoji, no exclamation-point spam, no generic real-estate filler ("won't last long", "won't want to leave").
- Write in third person, describing the place itself — not "I" or "we".
- Return only the description text. No preamble, no quotation marks, no markdown.`;

// Called directly from a client component (not bound to a <form action>) —
// this fills in the description textarea in place, before the listing form
// itself is ever submitted.
export async function generateDescription(
  input: GenerateDescriptionInput,
): Promise<GenerateDescriptionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { status: "error", message: "Your session expired — sign in again." };
  }

  const notes = input.notes.trim();
  if (!notes) {
    return { status: "error", message: "Jot a few quick notes first — what's the place like?" };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { status: "error", message: "AI description generation isn't set up yet." };
  }

  const details = [
    input.neighborhood && `Neighborhood: ${input.neighborhood}`,
    input.priceMonthly && `Price: $${input.priceMonthly}/month`,
    input.bedrooms && `Bedrooms: ${input.bedrooms}`,
    input.bathrooms && `Bathrooms: ${input.bathrooms}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 600,
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `${details ? `${details}\n\n` : ""}Host's rough notes:\n${notes}`,
        },
      ],
    });

    const textBlock = response.content.find(
      (block): block is Anthropic.TextBlock => block.type === "text",
    );

    if (!textBlock?.text) {
      return { status: "error", message: "Couldn't generate a description — try again." };
    }

    return { status: "success", description: textBlock.text.trim() };
  } catch (error) {
    console.error("generateDescription failed:", error);
    return { status: "error", message: "Something went wrong generating a description — try again." };
  }
}
