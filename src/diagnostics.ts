import { findCrossings, linkText } from './crossings.ts';
import type { Layout } from './layout.ts';
import type { Problem } from './load.ts';
import type { Diagram } from './model.ts';
import { routeContext, type RouteContext } from './route.ts';

export interface Diagnostic extends Problem {
  code: string;
  severity: 'error' | 'warning' | 'note';
}

export function diagnose(
  diagram: Diagram,
  layout: Layout,
  failUnchecked: boolean,
  context: RouteContext = routeContext(diagram.root, layout, diagram.links),
): Diagnostic[] {
  const { crossings, unchecked } = findCrossings(diagram, layout, context);
  const diagnostics: Diagnostic[] = [];
  for (const problem of crossings)
    diagnostics.push({ ...problem, code: problem.code ?? 'crossing', severity: 'warning' });
  for (const link of unchecked)
    diagnostics.push({
      code: 'unchecked-link',
      severity: failUnchecked ? 'warning' : 'note',
      linkId: link.id,
      message:
        link.route === 'drawio'
          ? `link ${linkText(link)} uses native draw.io routing and is not checked for crossings; use route: auto to check it`
          : `link ${linkText(link)} is not checked for crossings; give both ends a side, such as alb.s`,
      ...link.location,
    });
  return diagnostics;
}
