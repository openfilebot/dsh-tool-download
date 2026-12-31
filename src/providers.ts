import type {} from '@deepseek-ai/cordis'
import { randomBytes } from 'node:crypto'
import type { DownloadedFile } from './types.ts'

/** Jobs are issued only by installed plugins, never deserialized from model input. */
export interface Acquisition {
  identity: string
  title: string
  url?: string
  prepare(input: string | undefined, directory: string, signal: AbortSignal): Promise<DownloadedFile[]>
}

export class References {
  private entries = new Map<string, { owner: string | undefined; job: Acquisition; expires: number }>()

  issue(namespace: string, owner: string | undefined, job: Acquisition) {
    if (!/^[a-z][a-z0-9-]{0,30}$/.test(namespace)) throw new Error('Invalid reference namespace')
    const ref = namespace + ':' + randomBytes(12).toString('hex')
    this.entries.set(ref, { owner, job, expires: Date.now() + 3_600_000 })
    if (this.entries.size > 2048) this.entries.delete(this.entries.keys().next().value!)
    return ref
  }

  lookup(ref: string, owner?: string) {
    const item = this.entries.get(ref)
    return item && item.owner === owner && item.expires > Date.now() ? item.job : undefined
  }
}

declare module '@deepseek-ai/cordis' {
  interface Context { acquisitionRefs: References }
}
