import { useEffect, useState } from 'react';
import type { Question, ResearchResult } from '@folkledger/contracts';
import { submitResearch } from '../api/submit-research.functions';
import { readOutcome } from '../lib/outcome';

export function useQuestion(treeId: string, questionId: string) {
  const [result, setResult] = useState<ResearchResult>();
  useEffect(() => {
    const controller = new AbortController();
    void submitResearch({
      data: { kind: 'readQuestion', treeId, questionId },
      signal: controller.signal,
    })
      .then(readOutcome)
      .catch(() => ({ status: 'unavailable' }) as const)
      .then((value) => {
        if (controller.signal.aborted) return;
        if (
          value.status === 'read' &&
          value.question.questionId !== questionId
        ) {
          setResult({ status: 'denied' });
          return;
        }
        setResult(value);
      });
    return () => controller.abort();
  }, [treeId, questionId]);

  return {
    result,
    onChange: (question: Question) => setResult({ status: 'read', question }),
    onDenied: () => setResult({ status: 'denied' }),
  };
}
