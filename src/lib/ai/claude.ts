import 'server-only';
import Anthropic from '@anthropic-ai/sdk';

let client: Anthropic | undefined;

export function claude(): Anthropic {
    client ??= new Anthropic({timeout: 20_000, maxRetries: 1});
    return client;
}