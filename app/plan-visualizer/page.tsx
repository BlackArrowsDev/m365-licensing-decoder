import { permanentRedirect } from "next/navigation";
import { VISUALIZE_HREF } from "@/lib/routes";

/** Fallback redirect when edge rules are unavailable (e.g. local dev). */
export default function PlanVisualizerRedirectPage() {
  permanentRedirect(VISUALIZE_HREF);
}
