# Release History

このファイルは、内部向けバージョン別リリース履歴である。ユーザー公開用のリリースノートではなく、運用側が「どのバージョンに何が含まれ、どの確認を通したか」を短く把握するために使う。

## 運用ルール

- バージョンを上げるたびに、下の表へ1行追加する。
- 表には要約だけを残す。Issue / Pull Request / runbookには共有可能な根拠を記載し、会話や実行ログの原文は転載しない。
- `Artifact / Build` は対象プロジェクトの成果物番号、build number、artifact ID、release candidate番号などを記録する。未確定時は `TBD` とする。
- `Commit` はrelease artifactや外部提出に使ったsource commitの短縮SHAを記録する。未確定時は `TBD` とする。
- `Status` は `Preparing`, `Testing`, `Submitted`, `Released`, `Superseded` のいずれかを基本にする。
- [リリース確認表](../operations/release-checklist.md) に沿い、Quality Gates に公開前・公開後を分けて判定を記す。必須の場合は機密情報スキャンとSASTの結果を個別に記す。Notes には根拠となる検査の識別子、指摘対応、未確認点を要約する。
- APIキー、シークレット、トークン、パスワード、接続先URLなどの実値、公開可能キーの実値、デモアカウント情報、個人情報は記載しない。

| Version | Artifact / Build | Commit | Release Date | Status | Added / Changed Features | Security / Privacy / Permissions | Data / External Services | Quality Gates | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TBD | TBD | TBD | TBD | Preparing | TBD | TBD | TBD | TBD | TBD |
