import { NextRequest } from 'next/server';
import { handleAiScan } from '@/lib/scan-handler';

export async function POST(req: NextRequest) {
  return handleAiScan(req, 'architecture');
}
