// Mock implementation of @rork/toolkit-sdk for development
import { z } from 'zod';

export interface RorkTool<T extends z.ZodType> {
  description: string;
  zodSchema: T;
  execute?: (input: z.infer<T>) => void | Promise<void>;
}

export function createRorkTool<T extends z.ZodType>(config: RorkTool<T>): RorkTool<T> {
  return config;
}

export interface UseRorkAgentConfig {
  tools?: Record<string, RorkTool<any>>;
}

export interface RorkMessage {
  id: string;
  role: 'user' | 'assistant';
  parts: {
    type: 'text' | 'tool';
    text?: string;
    toolName?: string;
    state?: 'input-streaming' | 'input-available' | 'output-available' | 'output-error';
    input?: any;
    output?: any;
    errorText?: string;
  }[];
}

export interface UseRorkAgentReturn {
  messages: RorkMessage[];
  error: Error | null;
  sendMessage: (message: string | { text: string; files?: { type: 'file'; mimeType: string; uri: string }[] }) => Promise<void>;
  addToolResult: (toolCallId: string, result: any) => void;
  setMessages: (messages: RorkMessage[]) => void;
}

export function useRorkAgent(config: UseRorkAgentConfig): UseRorkAgentReturn {
  // Mock implementation
  return {
    messages: [],
    error: null,
    sendMessage: async (message) => {
      console.log('Mock sendMessage:', message);
    },
    addToolResult: (toolCallId, result) => {
      console.log('Mock addToolResult:', toolCallId, result);
    },
    setMessages: (messages) => {
      console.log('Mock setMessages:', messages);
    },
  };
}

export interface TextPart {
  type: 'text';
  text: string;
}

export interface ImagePart {
  type: 'image';
  image: string;
}

export interface UserMessage {
  role: 'user';
  content: string | (TextPart | ImagePart)[];
}

export interface AssistantMessage {
  role: 'assistant';
  content: string | TextPart[];
}

export async function generateObject<T extends z.ZodType>(params: {
  messages: (UserMessage | AssistantMessage)[];
  schema: T;
}): Promise<z.infer<T>> {
  console.log('Mock generateObject:', params);
  // Return a mock object that matches the schema
  return {} as z.infer<T>;
}

export async function generateText(
  params: string | { messages: (UserMessage | AssistantMessage)[] }
): Promise<string> {
  console.log('Mock generateText:', params);
  return 'Mock generated text response';
}