import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const projectCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  description: z.string().max(2000).optional(),
  language: z.string().max(50).optional(),
  framework: z.string().max(50).optional(),
  repoUrl: z.string().url().max(500).optional().or(z.literal('')),
});

export const projectUpdateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(2000).optional(),
  language: z.string().max(50).optional(),
  framework: z.string().max(50).optional(),
  repoUrl: z.string().url().max(500).optional().or(z.literal('')),
});

export const modelCreateSchema = z.object({
  provider: z.string().min(1).max(50),
  modelName: z.string().min(1).max(100),
  displayName: z.string().min(1).max(100),
  contextWindow: z.number().int().positive().max(10000000).optional(),
  costPer1kInput: z.number().min(0).max(1000).optional(),
  costPer1kOutput: z.number().min(0).max(1000).optional(),
  description: z.string().max(500).optional(),
});

export const promptCreateSchema = z.object({
  name: z.string().min(1).max(120),
  category: z.string().min(1).max(50),
  promptText: z.string().min(1).max(10000),
  isSystem: z.boolean().optional(),
});

export const findingUpdateSchema = z.object({
  status: z.enum(['OPEN', 'FIXED', 'IGNORED', 'IN_PROGRESS']),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
