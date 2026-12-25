# プロジェクト品質チェック方針

## 1. 目的

ソフトウェア、運用ルール、ドキュメント、インフラの変更を、実装前からプッシュ前まで段階的に確認する。各工程の実行順と完了報告は [CLAUDE.md の「開発中の確認」](../../CLAUDE.md#開発中の確認) に従う。

品質チェックは、汎用的なフロントエンド、バックエンド、ドキュメント、セキュリティ、依存関係確認と、プロジェクト固有の設計方針、機能別の受け入れ条件を分けて扱う。

### 導入コース

選択中のコースは **Standard** です。ほかの人が使い始める段階2の前に Production へ上げる。コースを替えるときは、この行のコース名だけを書き換える。全コースで同じスキルを使え、コースを変えても既存の設定やプロジェクト固有の必須条件は維持する。

| 工程 | Light（試作） | Standard（通常の開発） | Production（本番運用） |
| --- | --- | --- | --- |
| 基本ルール・変更に応じた品質とセキュリティの確認・回帰と再レビュー | 必須 | 必須 | 必須 |
| Git・機密情報保護フック | 任意 | 推奨 | 推奨 |
| [外部公開・本番反映前の機密情報スキャンとSAST](../operations/release-checklist.md#公開前のセキュリティ検査) | 必須 | 必須 | 必須 |
| CI・その他のリリース確認・監視・復旧計画 | 任意 | 推奨 | 必須 |
| 性能確認 | 任意 | 任意 | 必須 |

コースは導入する工程を選ぶ目安。下の実行モードは今回の変更をどこまで調べるかを決める。Light でも権限変更は広く調べ、Production でも誤字だけの修正で負荷試験を繰り返さない。

公開の有無は[リリース確認表](../operations/release-checklist.md)で判断する。両検査には手元の有効な結果も使える。Production では別途CIの成功も必要になる。プロジェクト固有の必須条件は維持する。コース選択や検査の合格は設定変更や外部操作の許可を兼ねない。

## 2. チェック階層

| 階層 | 役割 |
| --- | --- |
| フロントエンド汎用チェック | ユーザー接点、画面、操作、クライアント側状態管理、共有UI、表示確認を扱う。 |
| バックエンド汎用チェック | サーバーサイド処理、データ永続化、データ移行、認証、認可、外部連携境界、シークレット境界を扱う。 |
| ドキュメント汎用チェック | Markdown、リンク、Mermaid、README、仕様docs、運用docsの整合性を扱う。 |
| セキュリティ汎用チェック | 認証、認可、secret、PII、ログ、入力境界、外部サービス境界、特権操作を扱う。 |
| 依存関係汎用チェック | 依存定義ファイル、lockfile、runtime、package manager、license、脆弱性、supply chainを扱う。 |
| プロジェクト固有チェック | 対象プロジェクトのアーキテクチャ、依存境界、外部環境、GitHub運用、リリース運用を扱う。 |
| 機能別チェック | 各機能の受け入れ条件、回帰観点、結合テスト観点を扱う。 |
| 機能結合チェック | ローカル環境で複数層をまたぐ主要フローを確認する。 |

## 3. Skill関係図

この図はMermaid対応のMarkdownビューアで描画される。raw表示ではコードブロックとして表示される。

```mermaid
flowchart TD
  P["実装前・機能結合時"] --> F["feature-quality-check"]
  Q["実装中の変更単位ごと"] --> B["frontend-quality-check"]
  Q --> C["backend-quality-check"]
  A["pre-push-quality-gate"] --> B
  A --> C
  A --> D["docs-quality-check"]
  A --> E["project-quality-check"]
  A --> F
  A --> K["security-quality-check"]
  A --> L["dependency-quality-check"]
  A -->|性能に影響| T["performance-quality-check"]
  S["CIの導入・更新"] --> U["ci-setup"]
  A -->|公開を伴う場合| V["release-quality-check"]
  V -->|公開前の両検査| K
  K -->|不足時の導入案| U
  R["公開前後"] --> V
  V -->|測定が必要| T
  F --> G["docs/quality/feature-template.md"]
  F --> H["docs/quality/features/<slug>.md"]
  E --> I["CLAUDE.md"]
  E --> J["docs/quality/project.md"]
  E --> M["docs/architecture.md"]
  F --> N["docs/feature-template.md"]
  L --> K
```

各工程で変更に関係するスキルを選ぶ。機能別品質仕様が未導入でも、[`feature-quality-check`](../../.claude/skills/feature-quality-check/SKILL.md) で合意済みの受け入れ条件を確認する。

## 4. 実行モード

| モード | 用途 | 内容 |
| --- | --- | --- |
| `changed` | 実装中の変更単位ごと・通常のプッシュ前確認 | 変更に関係するチェックと、影響する利用側の確認を実行する。 |
| `all` | 大きめの変更、共有契約変更、リリース前 | 設定済み領域全体の静的チェック、単体テスト、ビルド、docs確認を実行する。 |
| `full` | 認証、権限、永続化、主要フロー、外部連携、依存基盤変更時 | `all` に加え、ローカル実行環境、結合テスト、E2E / スモーク確認を実行する。 |

通常は `changed` を標準にする。ただし、共通契約、認証、権限、永続化、CI、依存関係、実行時設定、アーキテクチャ方針を変更した場合は、差分が小さくても確認範囲を広げる。

| 変更例 | 選択と確認先 |
| --- | --- |
| 誤字、画面の余白だけ | `changed` で関連リンク、または該当画面の表示と操作 |
| 局所的な不具合修正 | `changed` で再現、修正後の結果、同じ原因が及ぶ箇所 |
| 複数の利用先を持つ共通処理、CI設定 | `all` で利用側、関連テストと設定の整合性 |
| 認証、決済、データ移行、主要フローや依存基盤の変更 | `full` でローカルの結合・回帰確認まで |

複数に該当すれば必要な範囲を合わせ、同じ確認は一度にまとめる。影響が不明なら利用先を調べて範囲を広げる。検証履歴の再利用は[プッシュ前の確認手順](../../.claude/skills/pre-push-quality-gate/SKILL.md)に従う。

## 5. 変更範囲ごとの確認

| 変更範囲 | 主な確認 |
| --- | --- |
| フロントエンド / ユーザー接点 | 構文、型、静的解析、単体/コンポーネントテスト、ビルド、主要画面の表示、アクセシビリティ、レスポンシブ、デバッグ出力。 |
| サーバーサイド / データ | 入出力契約、validation、永続化スキーマ、データ移行、認証認可、権限境界、外部連携失敗時、シークレット露出。 |
| 共有モジュール | public interface / API、型、schema、生成物、利用側への影響、互換性。 |
| セキュリティ | 認証、認可、secret、PII、入力検証、ログ、監査、webhook、外部サービス境界、特権credential。 |
| 依存関係 | 依存定義ファイル、lockfile、runtime、package manager、license、脆弱性、postinstall、registry、binary download。 |
| ドキュメント | Markdown、リンク、Mermaid、README、仕様間の整合性、実装との矛盾。 |
| `.github/` | PRテンプレート、Issue / PR運用、レビュー運用、シークレットや外部サービス前提の混入。 |
| 依存関係 / 設定 | lockfile、build設定、runtime version、実行時設定、CI、配布/反映前提、既存コマンドへの影響。 |

## 6. プロジェクト固有のルール

michinode の部品の境界、ログイン、外部サービス、保存するデータ、公開の決まりは、[アーキテクチャ](../architecture.md)を正とする。確認のときは、次の章と照らし合わせる。

| 確認すること | 見る場所 |
| --- | --- |
| 部品の分け方と、使ってよいもの | [3章](../architecture.md#3-部品の分け方) |
| 記録の同期、端末の控え | [4章](../architecture.md#4-データの流れ) |
| ログイン、本人の確認 | [5章](../architecture.md#5-ログインと本人の確認) |
| 外部サービス、0円に保つ決まり | [6章](../architecture.md#6-外部のサービスとの境界) |
| 保存するデータ、表の変更 | [7章](../architecture.md#7-保存するデータ) |
| 秘密の値、公開リポジトリに入れないもの、ログ | [8章](../architecture.md#8-安全のための決まり) |
| 環境、公開、戻し方 | [10章](../architecture.md#10-環境と公開) |

## 7. 機能別品質仕様

機能を実装するときは、[品質仕様テンプレート](feature-template.md) を `docs/quality/features/<slug>.md` にコピーし、同じslugの機能定義と1対1で管理する。

## 8. 品質チェックSkill定義

品質チェックに使うClaude Code Skillの正本は `.claude/skills/` に置く。

| Skill | 役割 |
| --- | --- |
| [`frontend-quality-check`](../../.claude/skills/frontend-quality-check/SKILL.md) | ユーザー接点汎用の静的解析、型検査（該当する場合）、test、ビルド、UIスモーク確認、アクセシビリティ観点を扱う。 |
| [`backend-quality-check`](../../.claude/skills/backend-quality-check/SKILL.md) | サーバーサイド/データ汎用の永続化、データ移行、認証、権限、インターフェース、外部サービス、シークレット境界を扱う。 |
| [`docs-quality-check`](../../.claude/skills/docs-quality-check/SKILL.md) | Markdown、リンク、Mermaid、README、仕様docsの整合性を扱う。 |
| [`security-quality-check`](../../.claude/skills/security-quality-check/SKILL.md) | 認証、認可、secret、PII、ログ、入力境界、特権credential、外部サービス境界を扱い、公開前の機密情報スキャンとSASTの結果を確認する。 |
| [`dependency-quality-check`](../../.claude/skills/dependency-quality-check/SKILL.md) | 依存関係、lockfile、runtime、package manager、license、脆弱性、supply chainを扱う。 |
| [`pre-push-quality-gate`](../../.claude/skills/pre-push-quality-gate/SKILL.md) | 変更全体を基に確認漏れと後続変更の影響を調べ、プッシュ前の最終確認をまとめる。 |
| [`project-quality-check`](../../.claude/skills/project-quality-check/SKILL.md) | プロジェクト固有の設計方針、依存境界、運用ルールを扱う。 |
| [`feature-quality-check`](../../.claude/skills/feature-quality-check/SKILL.md) | 受け入れ条件に基づく期待値、共通の検証基準、機能単位の結合・回帰確認を扱う。 |
| [`ci-setup`](../../.claude/skills/ci-setup/SKILL.md) | 既存検査の不足を調べ、手元やCIでの導入方法を提案する。依頼と承認の範囲で設定する。 |
| [`performance-quality-check`](../../.claude/skills/performance-quality-check/SKILL.md) | 性能への影響が見込まれる変更やリリースで、同じ条件での測定と目標の照合を行う。 |
| [`release-quality-check`](../../.claude/skills/release-quality-check/SKILL.md) | 公開前後の必須確認と未確認事項を整理し、段階ごとに判定する。 |

Claude Code は `.claude/skills/` のスキルをこのプロジェクトで自動的に読み込む。Skillを変更する場合は、repo内の `.claude/skills/` を更新してレビュー対象にする。

## 9. ローカルで優先するテスト

`package.json` の `scripts` に登録してある。

| コマンド | 確かめること | 道具 |
| --- | --- | --- |
| `pnpm lint` | 書き方。使ってはいけない部品を読み込んでいないこと。`pnpm format` で直せる | Biome |
| `pnpm typecheck` | 型。`core` と `content` がブラウザの機能を、`api` がCloudflareの機能を使っていないこと | TypeScript |
| `pnpm test` | 図の計算、教材、端末の記録、API、設定。APIはNode.jsとWorkersの両方で動かす | Vitest |
| `pnpm build` | 公開用のファイルを作れること。仮の利用者が入っていないこと | Vite |
| `pnpm e2e` | 主な流れ、全122話と動かす図、オフライン、2つの画面の間の同期。鍵でのログインから、PCとiPhoneの大きさで動かす。最初に1回 `pnpm e2e:install` がいる | Playwright |

PRでは、`pnpm e2e` 以外を[GitHub Actions](../../.github/workflows/ci.yml)が実行する。`pnpm e2e` は、プッシュ前に手元で実行する。

対象ごとに何を確かめるかは、アーキテクチャの[品質の確認](../architecture.md#9-品質の確認)に、道具の版は[技術スタックと版](../architecture.md#技術スタックと版)にある。

ローカル実行環境、E2E、実機確認、外部サービス連携を実行しない場合は、未実行理由と残るリスクを報告する。

### 公開前の検査コマンド

このリポジトリは公開のため、すべての push の前に、リポジトリのルートで次の2つを実行する。作業ブランチの push も対象。

前提は gitleaks と Semgrep（`brew install gitleaks semgrep`）。確認した版は[技術スタックと版](../architecture.md#技術スタックと版)にある。

```sh
gitleaks git --redact --log-opts="--all" .
semgrep scan --config p/default --metrics=off --disable-version-check --error .
```

- 送信するコミットを作ってから、未コミットの変更がない状態で実行する。どちらかが失敗または未実行なら push しない。
- gitleaks はコミット履歴を検査する。未コミットの内容は対象外。
- Semgrep は Git 管理下のファイルを検査する。ルールの取得に通信が必要で、利用統計の送信は止めている。
- Semgrep は無料のコミュニティルールを使う。言語を追加したときは、対象ファイルが解析されたことを出力の件数と対象言語で確認する。
- 結果は[リリース確認表](../operations/release-checklist.md#検査結果の記録)の項目に沿って PR に記録する。
