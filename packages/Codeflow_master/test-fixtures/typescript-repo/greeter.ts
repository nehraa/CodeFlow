export interface Greeter {
  greet(name: string): string;
}

export class FriendlyGreeter implements Greeter {
  private readonly prefix: string;

  constructor(prefix = 'Hello') {
    this.prefix = prefix;
  }

  greet(name: string): string {
    return `${this.prefix}, ${name}!`;
  }
}

export function buildGreeter(prefix?: string): Greeter {
  return new FriendlyGreeter(prefix);
}
