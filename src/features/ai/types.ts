export type AiSettings = {
  baseUrl: string;
  model: string;
  apiKey: string;
  enabled: boolean;
};

export type AiAnalysisKind = "persona" | "matches";

export type AiAnalysisRequest = {
  kind: AiAnalysisKind;
  systemPrompt: string;
  userPrompt: string;
};

export type AiAnalysisResult = {
  kind: AiAnalysisKind;
  summary: string;
  bullets: string[];
  model: string;
  generatedAt: string;
  rawText: string;
};

export type AiClient = {
  analyze(request: AiAnalysisRequest, settings: AiSettings): Promise<AiAnalysisResult>;
};

export type AiClientErrorCode =
  | "disabled"
  | "missing-config"
  | "network"
  | "invalid-response";

export class AiClientError extends Error {
  code: AiClientErrorCode;

  constructor(code: AiClientErrorCode, message: string) {
    super(message);
    this.name = "AiClientError";
    this.code = code;
  }
}
