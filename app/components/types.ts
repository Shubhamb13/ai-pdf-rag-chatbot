export interface UploadSuccess {
  message: string;
  documentId: string;
  fileName: string;
  totalChunks: number;
  totalEmbeddings: number;
  totalRecords: number;
}

export interface ChatSource {
  id: string;
  fileName: string;
}

export interface ChatApiResponse {
  message: string;
  question: string;
  answer: string;
  sources: ChatSource[];
}

export interface ApiErrorResponse {
  error?: string;
  details?: string;
}

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  sources?: ChatSource[];
  createdAt: string;
  status?: "error";
}
