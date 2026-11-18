import { describe, expect, it, vi } from 'vitest';
import { inspectAccount } from './inspect-account';
import type { ConvexResponse } from './convex-api';

const peer = (...results: ConvexResponse[]) => ({
  query: vi.fn().mockImplementation(async () => results.shift()),
});

describe('account inspection', () => {
  it('reads balance and unused memory allowance from a real account response', async () => {
    const client = peer({ value: [123, { allowance: 2597, environment: { foo: 1 } }] });
    expect(await inspectAccount(client, '#12')).toEqual({
      address: '12', cnsName: null, balance: 123, memoryAllowance: 2597,
      environment: JSON.stringify({ foo: 1 }, null, 2),
    });
    expect(client.query).toHaveBeenCalledWith('[(balance #12) (account #12)]');
  });

  it('resolves CNS addresses before looking up the account', async () => {
    const client = peer({ value: '#12' }, { value: [0, { allowance: 0 }] });
    expect(await inspectAccount(client, '@convex.core')).toMatchObject({ address: '12', cnsName: 'convex.core', balance: 0 });
    expect(client.query).toHaveBeenNthCalledWith(1, '@convex.core');
  });

  it('distinguishes unavailable memory data from zero', async () => {
    expect(await inspectAccount(peer({ value: [0, {}] }), '12')).toMatchObject({ memoryAllowance: null });
  });

  it.each(['12', 'convex.core'])('reports peer failures for %s instead of a zero account', async input => {
    await expect(inspectAccount(peer({ errorCode: 'NETWORK', value: 'Offline' }), input)).rejects.toThrow('NETWORK: Offline');
  });

  it.each([{ value: [0, null] }, { value: null }])('reports missing accounts or names', async response => {
    expect(await inspectAccount(peer(response), response.value === null ? 'convex.missing' : '99')).toBeNull();
  });

  it.each(['#12) (balance #13', 'convex.core) (transfer #12 1)', '0x12'])('rejects malformed input %s without querying', async input => {
    const client = peer();
    await expect(inspectAccount(client, input)).rejects.toThrow('Enter an account number or CNS name');
    expect(client.query).not.toHaveBeenCalled();
  });

  it('rejects CNS values that are not addresses', async () => {
    await expect(inspectAccount(peer({ value: { foo: 1 } }), 'convex.core')).rejects.toThrow('does not resolve');
  });

  it.each([{}, { value: [] }, { value: [0, []] }, { value: ['invalid', {}] }])('rejects malformed account responses', async result => {
    await expect(inspectAccount(peer(result), '12')).rejects.toThrow('Unexpected account response');
  });
});
