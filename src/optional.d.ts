declare module 'dsh-tool-prowlarr/links' {
  export function takeReleaseLinks(ref: string): { downloadUrl?: string; magnetUrl?: string } | undefined
}
