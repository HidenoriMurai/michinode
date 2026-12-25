# michinode

情報処理試験の勉強を始めたばかりの人が、過去問に取りかかる前に、用語と仕組みを理解するためのWebアプリ。

身近な例えと図で読み、**図を自分で動かして**、結果が変わるのを見ながら仕組みをつかむ。対象は、基本情報技術者試験と情報処理安全確保支援士試験。前提知識は求めない。

## 今の状態

**段階1の機能は、質問を除いてひととおり作った。** 11章122話の教材と動かす図、概要、目次、言葉、記録、試験日程、端末どうしの同期がある。手元のPCとiPhoneの大きさで確かめた。確認用の環境にも出した。同期は実機でも確かめた。オフラインの実機での確認と、本番の環境づくりはこれから（2026年12月25日時点）。

画面見本は [`docs/design/mockups/screens.html`](docs/design/mockups/screens.html) にある。手元に保存してブラウザで開くと、7つの画面と、4話分の動かす図を試せる。見た目と操作を確かめるためのもので、記録は保存しない。

## できること、しないこと

| できること | しないこと |
| --- | --- |
| 11章122話を、1話4〜6コマの図と短い文で読む | 問題演習、模擬試験、点数の記録 |
| すべての話で、図を動かして試す | 正解・不正解の判定 |
| 用語を引き、その言葉が出てくる話を開く | 1日の目標、連続日数、学習の催促 |
| スマートフォンとPCで、同じ続きから読む | |
| 通信がなくても読み、図を動かす | |
| 試験の日程を見る | |

Claudeへの質問は、費用がかかるため最初は入れず、後で足すかを決める。

## 提供の段階

| 段階 | 使う人 | 形 |
| --- | --- | --- |
| 1（今はここ） | 自分だけ | Webアプリ。0円で運用する |
| 2 | 登録した人 | Webアプリ |
| 3 | 登録した人 | Webアプリと、App Storeのアプリ |

段階1の間も、後でほかの人に使ってもらえるよう、ログイン、保存先、教材、画面を切り離して作る。一般公開するときは、公開先をCloudflareからAWSなどに移す見込み。替わりそうな部分と直す場所は、アーキテクチャの[段階2と段階3への備え](docs/architecture.md#11-段階2と段階3への備え)にまとめてある。

## 技術

| 役割 | 使うもの |
| --- | --- |
| 画面 | React、TypeScript、Vite |
| API | Hono |
| 公開先と保存先（段階1） | Cloudflare Workers、D1 |
| ログイン | 長い鍵を端末ごとに1回入れる（段階1だけ） |
| オフライン | Service Worker、IndexedDB |
| 検査 | Biome、Vitest、Playwright |

版の番号と、ほかに使うものは、アーキテクチャの[技術スタックと版](docs/architecture.md#技術スタックと版)にある。

## 動かし方

[pnpm](https://pnpm.io/) がいる。Node.jsとpnpmの決まった版は、このプロジェクトの中だけに取り込まれる。

```sh
pnpm install
pnpm dev
```

`http://localhost:5173` を開く。手元では、仮の利用者でログインした状態になる。検査のコマンドは[品質チェック方針](docs/quality/project.md#9-ローカルで優先するテスト)にある。

## 文書

| 知りたいこと | 文書 |
| --- | --- |
| 目的、対象、範囲、未決定事項 | [要件定義書](docs/requirements/README.md) |
| 機能ごとの要件 | [機能要件](docs/requirements/functional.md) |
| 見た目、速さ、個人情報、費用の要件 | [非機能要件](docs/requirements/non-functional.md) |
| 画面、動き、扱う情報 | [基本設計書](docs/design/basic-design.md) |
| 色、文字、余白 | [デザイン方針](docs/design/visual-design.md) |
| 1話の作り方と、全122話の一覧 | [教材設計](docs/design/content-design.md) |
| 試験範囲と話の対応 | [シラバスとの対応表](docs/design/content-coverage.md) |
| 技術、部品の分け方、データ、ログイン、公開 | [アーキテクチャ](docs/architecture.md) |
| 機能の動きと受け入れ条件 | [概要](docs/feature/overview.md)、[目次](docs/feature/toc.md)、[言葉](docs/feature/words.md)、[学習](docs/feature/lesson.md)、[記録と同期](docs/feature/records.md)、[試験日程](docs/feature/exams.md) |
| 確認のしかたと検査コマンド | [品質チェック方針](docs/quality/project.md) |
| 公開の前後に確かめること | [リリース確認表](docs/operations/release-checklist.md) |
| 開発のルール | [CLAUDE.md](CLAUDE.md)、[レビュー手順](code_review.md)、[Gitフック](docs/hooks.md)、[AIの利用手順](docs/operations/ai-safety.md) |

## 公開と権利

- このリポジトリは公開している。認証情報、サービスのID、公開先のアドレス、個人情報は入れない。詳しくは[公開リポジトリに入れないもの](docs/architecture.md#公開リポジトリに入れないもの)を参照。
- 利用条件（ライセンス）は、まだ決めていない。決めるまでは、教材とコードの転載や再利用を許可していない。
- IPA（情報処理推進機構）、過去問道場、Anthropic、Appleとは関係のない、個人のプロジェクト。
