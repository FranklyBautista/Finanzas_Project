import { INITIAL_ASSETS, MINIMUM_SELECTION } from "@/config/assets";

export const runtime = "nodejs";

export function GET() {
  return Response.json({
    assets: INITIAL_ASSETS,
    minimumSelection: MINIMUM_SELECTION,
  });
}
