declare namespace Cloudflare {
  interface Env {
    TEST_MIGRATIONS: import("cloudflare:test").D1Migration[];
    TEST_PRIVATE_KEY: string;
    TEST_OTHER_PRIVATE_KEY: string;
  }
}
