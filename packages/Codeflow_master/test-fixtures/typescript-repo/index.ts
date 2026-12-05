import { buildGreeter } from './greeter';

export const DEFAULT_NAME = 'world';

export function greetWorld(): string {
  return buildGreeter().greet(DEFAULT_NAME);
}
