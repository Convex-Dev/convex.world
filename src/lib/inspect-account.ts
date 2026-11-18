import type { Convex, ConvexResponse } from './convex-api';

export interface InspectedAccount {
  address: string;
  cnsName: string | null;
  balance: number;
  memoryAllowance: number | null;
  environment: string | null;
}

function checkResult(result: ConvexResponse): void {
  if (result.errorCode) {
    throw new Error(`${result.errorCode}: ${typeof result.value === 'string' ? result.value : 'Account lookup failed'}`);
  }
}

export async function inspectAccount(client: Pick<Convex, 'query'>, input: string): Promise<InspectedAccount | null> {
  const trimmed = input.trim();
  let address = trimmed.replace(/^#/, '');
  let cnsName: string | null = null;
  if (!/^\d+$/.test(address)) {
    cnsName = trimmed.replace(/^@/, '');
    // Accept a CNS name, never arbitrary Lisp inserted into a lookup query.
    if (!/^[a-zA-Z][a-zA-Z0-9_-]*(?:\.[a-zA-Z0-9_-]+)*$/.test(cnsName)) {
      throw new Error('Enter an account number or CNS name (e.g. convex.core).');
    }
    const result = await client.query(`@${cnsName}`);
    checkResult(result);
    if (result.value == null) return null;
    address = String(result.value).replace(/^#/, '');
    if (!/^\d+$/.test(address)) throw new Error('This CNS name does not resolve to an account address.');
  }

  const result = await client.query(`[(balance #${address}) (account #${address})]`);
  checkResult(result);
  if (!Array.isArray(result.value) || result.value.length !== 2) throw new Error('Unexpected account response from peer.');
  const [balance, account] = result.value;
  if (account == null) return null;
  if (typeof balance !== 'number' || !Number.isFinite(balance) || typeof account !== 'object' || Array.isArray(account)) {
    throw new Error('Unexpected account response from peer.');
  }
  return {
    address,
    cnsName,
    balance,
    // CAD004: :allowance is unused memory, not total account storage size.
    memoryAllowance: typeof account.allowance === 'number' && Number.isFinite(account.allowance) ? account.allowance : null,
    environment: account.environment != null ? JSON.stringify(account.environment, null, 2) : null,
  };
}
