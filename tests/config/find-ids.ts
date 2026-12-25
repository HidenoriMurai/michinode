/** 手元用の仮のID。実際のデータベースには結び付かない。 */
const LOCAL_D1_ID = "00000000-0000-4000-8000-000000000000";

const D1_ID = /\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi;
const ACCOUNT_ID = /\b[0-9a-f]{32}\b/gi;

/** 設定の文から、D1のIDとアカウントのIDの形をした値を取り出す。 */
export function findCloudflareIds(text: string): string[] {
  return [...text.matchAll(D1_ID), ...text.matchAll(ACCOUNT_ID)]
    .map(([id]) => id)
    .filter((id) => id !== LOCAL_D1_ID);
}
