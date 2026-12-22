import { useState } from 'react';
import { Button } from '#/components/ui/inputs/button';
import type { ComparisonCase } from '../api/comparison.functions';
import type { ComparisonActions } from '../hooks/use-comparison';
import { bell } from '../messages';

type Profile = ComparisonCase['profiles'][number];

function Editor({
  profile,
  save,
  saving,
}: ComparisonActions & { profile: Profile }) {
  const [restrict, setRestrict] = useState(false);
  const [name, setName] = useState(profile.names.at(-1) ?? '');
  return (
    <details className="mt-4 print:hidden">
      <summary className="cursor-pointer py-2 text-sm underline underline-offset-4">
        {bell.profile()}
        <span className="sr-only">
          {' '}
          · {profile.parent} · {profile.birth}
        </span>
      </summary>
      <div className="grid min-w-0 gap-3 pt-3">
        <label className="grid gap-2">
          {bell.rename()}
          <input
            className="min-w-0 rounded border bg-white p-2"
            dir="auto"
            maxLength={200}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <Button
          isDisabled={
            saving || !name.trim() || name.trim() === profile.names.at(-1)
          }
          onPress={() =>
            save({ kind: 'rename', subject: profile.id, detail: name })
          }
        >
          {bell.save()}
        </Button>
        {restrict ? (
          <>
            <p>{bell.warning()}</p>
            <Button
              isDisabled={saving}
              onPress={() => save({ kind: 'restrict', subject: profile.id })}
            >
              {bell.confirmRestrict()}
            </Button>
            <Button variant="outline" onPress={() => setRestrict(false)}>
              {bell.cancel()}
            </Button>
          </>
        ) : (
          <Button variant="outline" onPress={() => setRestrict(true)}>
            {bell.restrict()}
          </Button>
        )}
      </div>
    </details>
  );
}

export function Profiles({
  record,
  view,
  ...actions
}: ComparisonActions & {
  record: ComparisonCase;
  view: 'research' | 'tree' | 'family' | 'preview';
}) {
  return (
    <ul
      className={
        view === 'family' ? 'grid gap-4' : 'grid gap-4 @xl:grid-cols-2'
      }
    >
      {record.profiles.map((person) => (
        <li
          key={person.id}
          className="min-w-0 break-inside-avoid border-t-2 border-current/50 py-4"
        >
          {view === 'tree' && (
            <div className="mb-3 border-s ps-4">{person.parent}</div>
          )}
          <h2 className="font-serif text-2xl">
            <bdi>{person.names.at(-1)}</bdi>
          </h2>
          <p className="mt-2">
            {bell.son()} {person.parent} · {bell.born()} {person.birth}
          </p>
          {view !== 'preview' && person.names.length > 1 && (
            <p className="mt-2 text-sm">
              {bell.prior()} ·{' '}
              <bdi>{person.names.slice(0, -1).join(' · ')}</bdi>
            </p>
          )}
          {view !== 'preview' && <Editor profile={person} {...actions} />}
        </li>
      ))}
    </ul>
  );
}
