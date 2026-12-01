// AI provider abstraction layer — swap models without touching business modules

export type AiModule = "PUBLIC" | "SALES" | "CLIENT" | "RECRUITMENT" | "MANAGEMENT";

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiCompletionRequest {
  messages: AiMessage[];
  maxTokens?: number;
  temperature?: number;
}

export interface AiCompletionResponse {
  content: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
}

export interface AiProvider {
  complete(req: AiCompletionRequest): Promise<AiCompletionResponse>;
  name: string;
}

// Pending action — requires user confirmation before execution
export interface PendingAction {
  type: "SEND_EMAIL" | "CREATE_LEAD" | "UPDATE_LEAD" | "BOOK_APPOINTMENT" | "CREATE_INQUIRY";
  label: string;   // human-readable description shown to user
  payload: Record<string, unknown>;
}

// Context passed to each module handler
export interface AiModuleContext {
  userId: string;
  organizationId: string;
  role: string;
  conversationId: string;
}

export interface AiModuleResponse {
  content: string;
  pendingAction?: PendingAction;
  dataAccessed: string[];
}
