import type { Brand } from 'arktype';
import { v7 } from 'uuid';

export type OperationId = Brand<string, 'OperationId'>;

export const newOperationId = () => v7() as OperationId;
export const newCorrelationId = () => v7() as Brand<string, 'CorrelationId'>;
export const newUserId = () => v7() as Brand<string, 'UserId'>;
export const newAccountId = () => v7() as Brand<string, 'AccountId'>;
export const newActorId = () => v7() as Brand<string, 'ActorId'>;
export const newQuestionId = () => v7() as Brand<string, 'QuestionId'>;
export const newFragmentId = () => v7() as Brand<string, 'FragmentId'>;
export const newIdentityId = () => v7() as Brand<string, 'IdentityId'>;
export const newAuthRecordId = () => v7() as Brand<string, 'AuthRecordId'>;
