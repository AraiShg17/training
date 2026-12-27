# Lift Log

スマートフォン向けのトレーニング記録アプリ。現地日付と種目名で一意に保存し、同日の再登録で重量と補助を置き換える。増減は2〜10 kgまで2 kg刻み、10 kgから先は5 kg刻み。直接入力は0.01〜1000 kg。種目タグは記録削除後も残る。

## ローカル起動

Node.js 24 以上を推奨。npm ci の後、.env.example を .env.local にコピーし、Firebase Web アプリの apiKey と appId を設定する。npm run dev で http://localhost:3000 を開く。通常起動は本番データに接続する。

Firebase プロジェクト home-items-app（714015956955）の Authentication で Google を有効化し、localhost と公開先のホストを承認済みドメインに追加する。Firestore は Native モードの名前付き DB training を使用する。trainingUsers/{uid} の下に exercises と workoutRecords を保存する。

公開前に training の既存ルールを確認し、firestore.rules と統合して training のみに適用する。別 DB や他アプリのルールを上書きしない。実機でログイン、再読み込み後の記録、未許可アカウントの拒否を確認する。

## テスト

npm run lint、npm run typecheck、npm test、npm run build を実行する。初回は npx playwright install chromium --only-shell 後に npm run e2e を実行する。E2E は専用の開発サーバーと sessionStorage を使う。接続前のプレビューは NEXT_PUBLIC_E2E=1 npm run dev -- -H 127.0.0.1 で起動できる。Google ボタンは模擬ログインになる。

## Cloud Run 公開準備

- home-items-app の Cloud Build に GitHub の AraiShg17/training を接続し、ブランチ `^master$` への push に `cloudbuild.yaml` を指定する。
- 東京リージョンの専用 Artifact Registry（Docker、可変タグ）と Cloud Run サービス名は training を仮設定。必要なら _REGION、_REPO、_SERVICE を変更する。
- トリガーに _FIREBASE_API_KEY と _FIREBASE_APP_ID を設定する。ビルド用アカウントには対象リポジトリへの書き込み、ログ出力、対象サービスへのデプロイと公開設定、実行用アカウントの使用に必要な権限を付与する。
- 初回デプロイ完了後、対象イメージの live タグを確認する。専用リポジトリだけに cleanup.json のポリシーをドライランで検証してから適用する。成功時のみ live を付け替え、他のイメージは1日経過後に定期削除する。同時デプロイは避ける。

## 利用者を本人に限定する

firestore.rules はテンプレート。firestore.local.rules にコピーし、OWNER_EMAIL を許可する Google メールアドレス（小文字）に置き換える。Git 管理外のこのファイルを training DB のルールとして公開する。既存の包括的な許可が残っていると制限が効かないので確認する。共有プロジェクトの新規登録設定は変更しない。

認証後に trainingConfig/owner の取得権限を確認する。ドキュメントの作成は不要。権限がない場合や通信失敗時にはログイン画面へ戻る。記録も同じメール確認と本人 UID の条件で保護する。
