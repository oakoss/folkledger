type RecordRevision = {
  node: string;
  inputs: readonly string[];
  subject: string | null;
};

export function withdrawalImpact(link: {
  linkKey: string;
  left: string;
  right: string;
  connections: readonly { left: string; right: string }[];
  records: readonly RecordRevision[];
}) {
  const affected = new Set([link.linkKey]);
  const neighbors = new Map<string, string[]>();
  function connect(from: string, to: string) {
    const next = neighbors.get(from) ?? [];
    next.push(to);
    neighbors.set(from, next);
  }
  for (const { left: from, right: to } of link.connections) {
    connect(from, to);
    connect(to, from);
  }
  const paths = new Map([[link.left, [link.left]]]);
  for (const [id, path] of paths) {
    for (const next of neighbors.get(id) ?? []) {
      if (!paths.has(next)) paths.set(next, [...path, next]);
    }
  }
  for (const input of affected) {
    for (const record of link.records) {
      if (record.inputs.includes(input)) affected.add(record.node);
    }
  }
  return {
    remainingPath: paths.get(link.right),
    effects: link.records.map(
      (
        record,
      ): {
        node: string;
        outcome: 'review' | 'private' | 'keep';
        surviving: string[];
      } => ({
        node: record.node,
        outcome: !affected.has(record.node)
          ? 'keep'
          : record.subject === null
            ? 'private'
            : 'review',
        surviving: record.inputs.filter((id) => !affected.has(id)),
      }),
    ),
  };
}
