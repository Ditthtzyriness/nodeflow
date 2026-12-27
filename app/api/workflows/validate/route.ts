import { jsonError, jsonSuccess } from "@/src/server/http/responses";
import { validateWorkflowInput } from "@/src/server/workflows/service";
export const runtime = "nodejs";
export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return jsonError("Request body must be valid JSON."); }
  const result = validateWorkflowInput(body);
  if (!result.valid) return jsonSuccess(result, 422);
  return jsonSuccess(result);
}