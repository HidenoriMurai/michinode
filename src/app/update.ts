import { registerSW } from "virtual:pwa-register";
import { useEffect } from "react";

/** 新しい版に替えると困る間だけ持つ印。ブラウザのロックなので、別のタブが持つ印も分かる。 */
const BUSY = "michinode.busy";

let isReady = false;

const activate = registerSW({
  onNeedRefresh() {
    isReady = true;
    void switchIfFree();
  },
  onRegisteredSW(_, registration) {
    // iPhoneでは閉じずに使い続けることが多いので、前面に戻ったときにも新しい版を探す。
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      // 通信がなくて探せなければ、次に戻ったときにまた探す。
      registration?.update().catch(() => {});
      void switchIfFree();
    });
  },
});

/** 新しい版を受け取っていて、どのタブも困らなければ、替えて読み込み直す。 */
async function switchIfFree(): Promise<void> {
  if (!isReady) return;
  await navigator.locks.request(BUSY, { ifAvailable: true }, async (lock) => {
    if (!lock) return;
    await activate();
    // 控えがまだ受け持っていない画面には、替わったことが届かない。
    if (!navigator.serviceWorker.controller) location.reload();
  });
}

/** `isBusy` の間は、新しい版に替えない。終わったら、待っていた版に替える。 */
export function useStayOnVersion(isBusy: boolean): void {
  useEffect(() => {
    if (!isBusy) return;
    const { promise, resolve } = Promise.withResolvers<void>();
    void navigator.locks.request(BUSY, { mode: "shared" }, () => promise).then(switchIfFree);
    return () => resolve();
  }, [isBusy]);
}
