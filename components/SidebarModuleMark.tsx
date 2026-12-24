import { moduleMarkClasses, type ModuleTone } from "@/lib/moduleColors";
import {
  SIDEBAR_COLLAPSE_SOFT_CLOSE_MS,
  SIDEBAR_COLLAPSE_TRANSITION_MS,
  SIDEBAR_MODULE_MARK_COLLAPSED_PX,
  SIDEBAR_MODULE_MARK_EDGE_FADE_PX,
  SIDEBAR_MODULE_MARK_EXPANDED_PX,
  sidebarMotionTransition,
} from "@/lib/sidebarExpand";

type SidebarModuleMarkProps = {
  expanded: boolean;
  name: string;
  tone: ModuleTone;
};

/** Pulls the rest of the name against a letter centered in the 40px circle. */
const LETTER_JOIN_PX = -11.4;

const EDGE_MASK = `linear-gradient(to right, black calc(100% - ${SIDEBAR_MODULE_MARK_EDGE_FADE_PX}px), transparent)`;

/**
 * Equal-width pill. The name is laid out at full size the whole time.
 * Width clips it, and the right edge fades the letters instead of slicing them.
 */
export function SidebarModuleMark({
  expanded,
  name,
  tone: module,
}: SidebarModuleMarkProps) {
  const tone = moduleMarkClasses(module);
  const width = expanded
    ? SIDEBAR_MODULE_MARK_EXPANDED_PX
    : SIDEBAR_MODULE_MARK_COLLAPSED_PX;
  const softClose = expanded
    ? { duration: "0ms", delay: "0ms" }
    : {
        duration: `${SIDEBAR_COLLAPSE_SOFT_CLOSE_MS}ms`,
        delay: `${SIDEBAR_COLLAPSE_TRANSITION_MS - SIDEBAR_COLLAPSE_SOFT_CLOSE_MS}ms`,
      };

  return (
    <span
      data-sidebar-module-mark
      data-expanded={expanded ? "true" : "false"}
      className={`brand-mark relative inline-block h-10 overflow-hidden font-display text-[24px] font-bold leading-none ${tone.fill} ${tone.ink}`}
      style={{
        width,
        transition: sidebarMotionTransition("width"),
      }}
    >
      <span
        data-module-mark-letter
        className={`absolute top-0 left-0 z-10 flex h-10 w-10 items-center justify-center ${expanded ? "" : tone.fill}`}
        style={{
          transitionProperty: "background-color",
          transitionDuration: softClose.duration,
          transitionDelay: softClose.delay,
        }}
      >
        {name.slice(0, 1)}
      </span>
      <span
        data-module-mark-clip
        className="absolute inset-0"
        style={{ maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }}
      >
        <span
          data-module-mark-word
          className="absolute top-0 left-0 flex h-10 items-center justify-start"
          style={{ width: SIDEBAR_MODULE_MARK_EXPANDED_PX }}
        >
          <span className="h-10 w-10 shrink-0" aria-hidden="true" />
          <span
            data-module-mark-rest
            className="whitespace-nowrap"
            style={{
              marginLeft: LETTER_JOIN_PX,
              opacity: expanded ? 1 : 0,
              transitionProperty: "opacity",
              transitionDuration: softClose.duration,
              transitionTimingFunction: "linear",
              transitionDelay: softClose.delay,
            }}
          >
            {name.slice(1)}
          </span>
        </span>
      </span>
    </span>
  );
}
