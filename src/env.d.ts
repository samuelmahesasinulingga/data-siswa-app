declare global {
  namespace NodeJS {
    interface ProcessEnv {
      DB: import("@cloudflare/workers-types").D1Database;
      JWT_SECRET?: string;
    }
  }
}

export {};
