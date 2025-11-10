import { NextResponse } from "next/server";
import { findFact, readMemory, upsertFact, writeMemory } from "@/lib/memory";

type RequestBody = {
  message?: unknown;
};

type MemoryEvent = {
  type: "stored" | "retrieved" | "unknown";
  subject?: string;
  description?: string;
};

const defaultUnknown =
  "I cannot find that in my memory yet. Teach me a new fact with “New fact: ...”.";

export async function POST(request: Request) {
  let body: RequestBody;

  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const rawMessage = typeof body.message === "string" ? body.message.trim() : "";

  if (!rawMessage) {
    return NextResponse.json(
      { error: "Request must include a message string." },
      { status: 400 },
    );
  }

  const store = await readMemory();

  const fact = extractFact(rawMessage);
  if (fact) {
    upsertFact(store, fact.subject, fact.description);
    await writeMemory(store);

    const content = [
      "⏳ Consolidating memory...",
      "Level 3 update committed.",
      `Stored: ${fact.subject} → ${fact.description}.`,
      "This fact will persist beyond this chat window.",
    ].join("\n");

    const event: MemoryEvent = {
      type: "stored",
      subject: fact.subject,
      description: fact.description,
    };

    return NextResponse.json(
      {
        message: { role: "assistant", content },
        memoryEvent: event,
      },
      { status: 200 },
    );
  }

  const subject = extractSubject(rawMessage);

  if (subject) {
    const stored = findFact(store, subject);

    if (stored) {
      const content = `${stored.subject} is ${stored.description}`;
      const event: MemoryEvent = {
        type: "retrieved",
        subject: stored.subject,
        description: stored.description,
      };
      return NextResponse.json(
        {
          message: { role: "assistant", content },
          memoryEvent: event,
        },
        { status: 200 },
      );
    }
  }

  const event: MemoryEvent = {
    type: "unknown",
  };

  return NextResponse.json(
    {
      message: { role: "assistant", content: defaultUnknown },
      memoryEvent: event,
    },
    { status: 200 },
  );
}

type FactExtraction = {
  subject: string;
  description: string;
};

function extractFact(message: string): FactExtraction | null {
  const factCue = /new fact\s*:?(.*)/i;
  const match = message.match(factCue);

  if (!match) {
    return null;
  }

  const remainder = match[1]?.trim();
  if (!remainder) {
    return null;
  }

  const quoted = remainder.match(/["']([^"']+)["']/);

  let subject: string | undefined;
  let description: string | undefined;

  if (quoted) {
    subject = quoted[1];
    description = remainder.split(quoted[0])[1]?.trim();
  }

  if (!subject) {
    const pieces = remainder.split(/\bis\b|\bmeans\b|\brefers to\b/i);
    if (pieces.length >= 2) {
      subject = pieces[0]?.replace(/^(a|an|the)\s+/i, "").trim();
      description = pieces.slice(1).join(" is ").trim();
    }
  }

  if (!subject || !description) {
    return null;
  }

  const cleanedDescription = description
    .replace(/^[.:\s]+/, "")
    .replace(/^(is|means|refers to)\s+/i, "")
    .trim();

  return {
    subject,
    description: cleanedDescription,
  };
}

function extractSubject(message: string): string | null {
  const questionMatch = message.match(/what\s+is\s+(?:a|an|the)?\s*(["'][^"']+["']|[^?]+)/i);

  if (!questionMatch) {
    return null;
  }

  const candidate = questionMatch[1]?.trim();

  if (!candidate) {
    return null;
  }

  return candidate.replace(/[?!.]+$/, "");
}
