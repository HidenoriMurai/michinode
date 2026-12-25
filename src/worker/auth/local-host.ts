const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/** 手元のアドレスへの通信かどうか。 */
export function isLocalHost(url: string): boolean {
  return LOCAL_HOSTS.has(new URL(url).hostname);
}
