import { type } from 'arktype';
import { initialDisplay } from './display';
import { m } from '../paraglide/messages.js';

const countInput = type({ '+': 'reject', count: 'number.integer >= 0' }).narrow(
  ({ count }) => Number.isSafeInteger(count),
);
const dateInput = type({ '+': 'reject', date: /^\d{4}-\d{2}-\d{2}$/ }).narrow(
  ({ date }) => {
    const instant = new Date(date + 'T00:00:00Z');
    return (
      Number.isFinite(instant.valueOf()) &&
      instant.toISOString().slice(0, 10) === date
    );
  },
);
type Count = typeof countInput.infer;
type SourceDate = typeof dateInput.infer;
type Inputs = { sourceDate: SourceDate; sourceCount: Count };
type Message = keyof typeof m;
type Keys<K extends Message> = keyof NonNullable<Parameters<(typeof m)[K]>[0]>;
type Checked<K extends Message> = K extends keyof Inputs
  ? [Keys<K>, keyof Inputs[K]] extends [keyof Inputs[K], Keys<K>]
    ? (input: Inputs[K]) => string
    : never
  : Keys<K> extends never
    ? string
    : never;

export function messages(region: string = initialDisplay.region) {
  const dateFormat = new Intl.DateTimeFormat(region, {
    dateStyle: 'medium',
    calendar: initialDisplay.calendar,
    timeZone: 'UTC',
  });
  return {
    updatedPage: m.updatedPage(),
    tree: m.tree(),
    signIn: m.signIn(),
    signOut: m.signOut(),
    password: m.password(),
    preview: m.preview(),
    signInFailed: m.signInFailed(),
    signOutFailed: m.signOutFailed(),
    dashboard: m.dashboard(),
    reedTree: m.reedTree(),
    controlTree: m.controlTree(),
    selectTree: m.selectTree(),
    openQuestion: m.openQuestion(),
    newQuestion: m.newQuestion(),
    checkingDraft: m.checkingDraft(),
    reloadForm: m.reloadForm(),
    restoredDraft: m.restoredDraft(),
    lockedDraft: m.lockedDraft(),
    discardDraft: m.discardDraft(),
    memoryOnly: m.memoryOnly(),
    draftReady: m.draftReady(),
    draftFull: m.draftFull(),
    accessChanged: m.accessChanged(),
    sourceFile: m.sourceFile(),
    sourceHint: m.sourceHint(),
    acquisition: m.acquisition(),
    useRights: m.useRights(),
    privateCopy: m.privateCopy(),
    treeCopy: m.treeCopy(),
    addCopy: m.addCopy(),
    badCopy: m.badCopy(),
    citationReading: m.citationReading(),
    recordName: m.recordName(),
    saveName: m.saveName(),
    studyName: m.studyName(),
    wrongName: m.wrongName(),
    sourceView: m.sourceView(),
    sourceBack: m.sourceBack(),
    sourceLeads: m.sourceLeads(),
    sourceYear: m.sourceYear(),
    sourceUncertain: m.sourceUncertain(),
    sourceDisputed: m.sourceDisputed(),
    sourceUnidentified: m.sourceUnidentified(),
    occupationOnly: m.occupationOnly(),
    sourceUnknown: m.sourceUnknown(),
    sourceDerived: m.sourceDerived(),
    sourceCycle: m.sourceCycle(),
    linkOrigin: m.linkOrigin(),
    sourceLocate: m.sourceLocate(),
    competingDates: m.competingDates(),
    sourceAlias: m.sourceAlias(),
    sourcePlace: m.sourcePlace(),
    sourceInspect: m.sourceInspect(),
    logAttempt: m.logAttempt(),
    attemptLabel: m.attemptLabel(),
    saveAttempt: m.saveAttempt(),
    searchLog: m.searchLog(),
    searchGap: m.searchGap(),
    partialSearch: m.partialSearch(),
    searchNext: m.searchNext(),
    searchTerms: m.searchTerms(),
    discovered: m.discovered(),
    examined: m.examined(),
    inaccessible: m.inaccessible(),
    unexamined: m.unexamined(),
    noResults: m.noResults(),
    correctReading: m.correctReading(),
    correctName: m.correctName(),
    correctReason: m.correctReason(),
    submitCorrection: m.submitCorrection(),
    proposalSaved: m.proposalSaved(),
    invalidCorrection: m.invalidCorrection(),
    correctionTitle: m.correctionTitle(),
    correctionPending: m.correctionPending(),
    correctionAccepted: m.correctionAccepted(),
    correctionDeclined: m.correctionDeclined(),
    correctionStale: m.correctionStale(),
    correctionBefore: m.correctionBefore(),
    correctionAfter: m.correctionAfter(),
    acceptCorrection: m.acceptCorrection(),
    declineCorrection: m.declineCorrection(),
    soloReview: m.soloReview(),
    reviewBy: m.reviewBy(),
    draftSupport: m.draftSupport(),
    refreshSupport: m.refreshSupport(),
    refreshNote: m.refreshNote(),
    occupationDraft: m.occupationDraft(),
    identityDraft: m.identityDraft(),
    supportStale: m.supportStale(),
    supportCurrent: m.supportCurrent(),
    independentSupport: m.independentSupport(),
    anchorReview: m.anchorReview(),
    replaceScan: m.replaceScan(),
    chooseScan: m.chooseScan(),
    confirmScan: m.confirmScan(),
    compareScan: m.compareScan(),
    correctedVersion: m.correctedVersion(),
    unchangedIndex: m.unchangedIndex(),
    anchorStale: m.anchorStale(),
    searchSaved: m.searchSaved(),
    sourceSaved: m.sourceSaved(),
    sourceRefreshed: m.sourceRefreshed(),
    sourcePending: m.sourcePending(),
    sourceRetry: m.sourceRetry(),
    sourceChanged: m.sourceChanged(),
    sourceHistory: m.sourceHistory(),
    imported: m.imported(),
    located: m.located(),
    inspected: m.inspected(),
    checked: m.checked(),
    reviewed: m.reviewed(),
    withdrawn: m.withdrawn(),
    markLocated: m.markLocated(),
    markInspected: m.markInspected(),
    markChecked: m.markChecked(),
    withdrawCopy: m.withdrawCopy(),
    confirmWithdraw: m.confirmWithdraw(),
    keepCopy: m.keepCopy(),
    sourceVersion: m.sourceVersion(),
    noReview: m.noReview(),
    sourceCitation: m.sourceCitation(),
    currentResearcher: m.currentResearcher(),
    questionLabel: m.questionLabel(),
    savingQuestion: m.savingQuestion(),
    retryQuestion: m.retryQuestion(),
    reviewQuestion: m.reviewQuestion(),
    attachEvidence: m.attachEvidence(),
    unavailable: m.unavailable(),
    evidence: m.evidence(),
    reviewEvidence: m.reviewEvidence(),
    revision: m.revision(),
    retry: m.retry(),
    signingIn: m.signingIn(),
    loadQuestion: m.loadQuestion(),
    sourceReading: m.sourceReading(),
    signOutPending: m.signOutPending(),
    cite: m.cite(),
    back: m.back(),
    loading: m.loading(),
    reading: m.reading(),
    reason: m.reason(),
    requiredReading: m.requiredReading(),
    pendingReview: m.pendingReview(),
    sourceDate(input: SourceDate) {
      if (!dateInput.allows(input))
        throw new RangeError('Invalid calendar date');
      return m.sourceDate({
        date: dateFormat.format(new Date(input.date + 'T00:00:00Z')),
      });
    },
    sourceCount(input: Count) {
      if (!countInput.allows(input))
        throw new RangeError('Invalid source count');
      return m.sourceCount(input);
    },
  } satisfies { [K in Message]: Checked<K> };
}
