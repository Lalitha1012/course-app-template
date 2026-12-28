import { Children, isValidElement, type ReactNode } from "react";
import { publishedUnits } from "@/content/course";
import { LabGame, type LabProps } from "@/components/lab/LabGame";

// Lists every lab, for scripts/check-labs.mjs: it runs each solution against its tests after a build.
export const dynamic = "force-static";

function labs(node: ReactNode): LabProps[] {
  return Children.toArray(node).flatMap((x) => {
    if (!isValidElement<{ children?: ReactNode }>(x)) return [];
    return (x.type as unknown) === LabGame ? [x.props as unknown as LabProps] : labs(x.props.children);
  });
}
export function GET() {
  return Response.json(publishedUnits.flatMap((u) => u.steps.flatMap((s) => labs(s.body))).map(({ id, lang, starter, solution, tests, files, helpers }) => ({ id, lang, starter, solution, tests, files, helpers })));
}
