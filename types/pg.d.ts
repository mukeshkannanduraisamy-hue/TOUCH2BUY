/* The small part of node-postgres this project uses. */
declare module "pg" {
  type Config = { connectionString: string; max?: number; idleTimeoutMillis?: number; connectionTimeoutMillis?: number; query_timeout?: number };
  export class Pool {
    constructor(config: Config);
    query<R>(text: string, values?: unknown[]): Promise<{ rows: R[] }>;
    on(event: "error", listener: (error: Error) => void): this;
    end(): Promise<void>;
  }
  const pg: { Pool: typeof Pool };
  export default pg;
}
