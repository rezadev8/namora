export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ModelConfig {
  baseUrl: string;
  model: string;
  apiKey?: string | undefined;
}

export async function generateResponse(
  config: ModelConfig,
  messages: ChatMessage[]
): Promise<string> {
  const isOllama = config.baseUrl.includes("localhost");

  if (isOllama) {
    return ollamaChat(config, messages);
  } else {
    return openaiChat(config, messages);
  }
}

async function openaiChat(
  config: ModelConfig,
  messages: ChatMessage[]
): Promise<string> {
  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI request failed: ${res.status} ${await res.text()}`);
  }

  const data: any = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || "";
}

async function ollamaChat(
  config: ModelConfig,
  messages: ChatMessage[]
): Promise<string> {
  const res = await fetch(`${config.baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Ollama request failed: ${res.status} ${await res.text()}`);
  }

  const data: any = await res.json();
  return data.message?.content?.trim() || "";
}
