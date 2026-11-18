import { afterEach, describe, expect, it, vi } from 'vitest';
import { Convex, KeyPair } from './convex-api';

afterEach(() => vi.unstubAllGlobals());

describe('Convex account state', () => {
  function mockPeer() {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () =>
      Response.json({ value: 12 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  }

  it('stops sending the old query address after clearing it', async () => {
    const fetchMock = mockPeer();
    const client = new Convex();
    client.setAddress('12');
    await client.query('*address*');
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string).address).toBe(12);

    client.setAddress(null);
    await client.query('*address*');
    expect(JSON.parse(fetchMock.mock.calls[1][1]!.body as string)).toEqual({ source: '*address*' });
  });

  it('keeps the selected address when disconnecting the key and refuses transactions', async () => {
    const fetchMock = mockPeer();
    const client = new Convex();
    client.setAddress('12');
    client.setKeyPair(KeyPair.fromSeed('01'.repeat(32)));
    client.setKeyPair(null);

    expect(await client.transact('(+ 1 2)')).toMatchObject({ errorCode: 'NO_KEY' });
    expect(fetchMock).not.toHaveBeenCalled();
    await client.query('*address*');
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string).address).toBe(12);
  });

  it('does not restore a cleared address after switching peers', async () => {
    const fetchMock = mockPeer();
    const client = new Convex();
    client.setAddress('12');
    client.setAddress(null);
    client.setPeerUrl('https://peer.example');
    await client.query('*address*');

    expect(fetchMock.mock.calls[0][0]).toBe('https://peer.example/api/v1/query');
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toEqual({ source: '*address*' });
    expect(await client.transact('(+ 1 2)')).toMatchObject({ errorCode: 'NO_ADDRESS' });
  });
});

describe('Convex peer errors', () => {
  it.each(['query', 'transact'] as const)('preserves peer explanations and execution details for %s', async method => {
    const result = { errorCode: 'FUNDS', value: 'Insufficient balance', info: { juice: 42 } };
    const fetchMock = vi.fn<typeof fetch>();
    if (method === 'transact') fetchMock.mockResolvedValueOnce(Response.json({ hash: '01'.repeat(32) }));
    fetchMock.mockResolvedValueOnce(Response.json(result));
    vi.stubGlobal('fetch', fetchMock);
    const client = new Convex();
    client.setAddress('12');
    client.setKeyPair(KeyPair.fromSeed('01'.repeat(32)));
    expect(await client[method]('(+ 1 2)')).toEqual({ ...result, latencyMs: expect.any(Number) });
  });
});
