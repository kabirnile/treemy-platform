import {type DidDocument, getPdsEndpoint} from '@atproto/common-web'
import {type HandleString} from '@atproto/syntax'

import {DEFAULT_SERVICE} from '#/lib/constants'
import {isNetworkError} from '#/lib/strings/errors'
import {logger} from '#/logger'
import {getPublicAppviewClient} from '#/state/session/clients'
import {com} from '#/lexicons'

const RQKEY_ROOT = 'pds-detection'
export const RQKEY = (identifier: string) => [RQKEY_ROOT, identifier]

function normalizeIdentifier(identifier: string): string {
  return identifier.trim().toLowerCase().replace(/^@/, '')
}

const RESOLVE_TIMEOUT = 20e3

async function withResolveTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), RESOLVE_TIMEOUT)
  try {
    return await run(controller.signal)
  } catch (err) {
    if (controller.signal.aborted) {
      throw new Error('Network request failed: resolution timed out')
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

function isTransientHttpStatus(status: number): boolean {
  return status >= 500 || status === 429
}

async function resolveDidDoc(
  did: string,
  signal?: AbortSignal,
): Promise<DidDocument | null> {
  if (did.startsWith('did:plc:')) {
    const plcBase =
      process.env.EXPO_PUBLIC_PLC_URL || 'https://plc.treemy.online'
    const res = await fetch(`${plcBase}/${did}`, {signal})
    if (!res.ok) {
      logger.debug('pds-detection: plc.treemy.online returned non-ok status', {
        did,
        status: res.status,
      })
      if (isTransientHttpStatus(res.status)) {
        throw new Error(
          `Network request failed: plc.treemy.online returned ${res.status}`,
        )
      }
      return null
    }
    return (await res.json()) as DidDocument
  }
  if (did.startsWith('did:web:')) {
    const domain = did.slice('did:web:'.length)
    if (domain.includes(':')) return null
    const res = await fetch(
      `https://${decodeURIComponent(domain)}/.well-known/did.json`,
      {signal},
    )
    if (!res.ok) {
      logger.debug(
        'pds-detection: did:web .well-known returned non-ok status',
        {
          did,
          status: res.status,
        },
      )
      if (isTransientHttpStatus(res.status)) {
        throw new Error(
          `Network request failed: did:web .well-known returned ${res.status}`,
        )
      }
      return null
    }
    return (await res.json()) as DidDocument
  }
  logger.debug('pds-detection: unsupported DID method', {did})
  return null
}

/**
 * Resolve the identity behind a given identifier on the closed Treemy network.
 */
export async function resolvePdsForIdentifier(
  identifier: string,
): Promise<{did: string; pdsUrl: string | null} | null> {
  const norm = normalizeIdentifier(identifier)
  const client = getPublicAppviewClient()
  try {
    let did: string
    if (norm.startsWith('did:')) {
      did = norm
    } else {
      const data = await withResolveTimeout(signal =>
        client.call(
          com.atproto.identity.resolveHandle,
          {handle: norm as HandleString},
          {signal},
        ),
      )
      did = data.did
    }
    const doc = await withResolveTimeout(signal => resolveDidDoc(did, signal))
    if (!doc) return null
    const pds = getPdsEndpoint(doc)
    return {did, pdsUrl: pds ?? DEFAULT_SERVICE}
  } catch (err) {
    if (isNetworkError(err)) throw err
    return null
  }
}

export type HostingProviderState =
  | {status: 'idle'}
  | {status: 'email'}
  | {status: 'detecting'}
  | {status: 'detected'; pdsUrl: string}
  | {status: 'unresolved'}
  | {status: 'error'}
  | {status: 'overridden'; pdsUrl: string}

/**
 * Locked hosting provider hook: strictly targets pds.treemy.online with zero
 * federation or external server overrides.
 */
export function useHostingProvider({
  defaultService = DEFAULT_SERVICE,
}: {
  identifier: string
  defaultService?: string
}): {
  state: HostingProviderState
  service: string
  override: (url: string) => void
  clearOverride: () => void
  resolveService: (
    currentIdentifier: string,
  ) => Promise<{service: string; did: string | null}>
} {
  return {
    state: {status: 'idle'},
    service: defaultService,
    override: () => {},
    clearOverride: () => {},
    resolveService: async () => ({
      service: defaultService,
      did: null,
    }),
  }
}
