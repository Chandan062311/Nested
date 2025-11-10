import { NextResponse } from "next/server";

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL ?? "deepseek/deepseek-chat";
  const configuredMaxTokens = Number.parseInt(
    process.env.OPENROUTER_MAX_OUTPUT_TOKENS ?? "512",
    10,
  );
  const maxTokens = Number.isFinite(configuredMaxTokens) && configuredMaxTokens > 0
    ? Math.min(configuredMaxTokens, 2048)
    : 512;
  const maxConversationMessages = Number.parseInt(
    process.env.OPENROUTER_MAX_HISTORY ?? "12",
    10,
  );
  const historyWindow = Number.isFinite(maxConversationMessages) && maxConversationMessages > 0
    ? maxConversationMessages
    : 12;

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "OPENROUTER_API_KEY is not configured. Add it to your environment to enable the amnesiac model.",
      },
      { status: 500 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !Array.isArray((body as { messages?: unknown }).messages)
  ) {
    return NextResponse.json(
      { error: "Request must include a messages array." },
      { status: 400 },
    );
  }

  const { messages, prompt } = body as {
    messages: { role: string; content: string }[];
    prompt?: string;
  };

  const conversation = [...messages];
  const trimmedConversation = conversation.slice(-historyWindow);

  const payload = {
    model,
    max_tokens: maxTokens,
    messages: [
      {
        role: "system",
        content:
          prompt ??
          "You emulate a standard transformer model with no ability to remember facts beyond this session.",
      },
      ...trimmedConversation,
    ],
  };

  try {
    const response = await fetch(OPENROUTER_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.OPENROUTER_SITE_URL ?? "http://localhost:3000",
        "X-Title": process.env.OPENROUTER_APP_TITLE ?? "Nested Learning Demo",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.text();

      try {
        const parsed = JSON.parse(errorBody) as { error?: { message?: string } };
        if (parsed?.error?.message) {
          return NextResponse.json(
            { error: parsed.error.message },
            { status: response.status },
          );
        }
      } catch {
        // fall through if response is not JSON
      }

      return NextResponse.json(
        { error: `OpenRouter request failed: ${response.status} ${errorBody}` },
        { status: response.status },
      );
    }

    const data = (await response.json()) as {
      choices?: { message?: { role: string; content: string } }[];
    };

    const assistantMessage = data.choices?.[0]?.message;

    return NextResponse.json(
      { message: assistantMessage },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to contact OpenRouter", error);
    return NextResponse.json(
      { error: "Failed to contact OpenRouter. Check your network and credentials." },
      { status: 502 },
    );
  }
}
