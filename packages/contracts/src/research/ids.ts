import { type } from 'arktype';

export const uuid7 = type(
  /^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
);
export const operationId = uuid7.brand('OperationId');
