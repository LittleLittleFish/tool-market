export {}

declare module 'h3' {
  interface H3EventContext {
    user?: {
      id: number
      email: string
      roles: string[]
    }
  }
}
