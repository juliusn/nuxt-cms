declare module '#auth-utils' {
  interface User {
    id: number
    githubId: string
    login: string
  }

  interface SecureSessionData {
    setupExpiresAt?: number
  }
}

export {}
