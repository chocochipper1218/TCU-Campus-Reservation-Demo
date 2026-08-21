import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the reservation demo shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /東京基督教大学 施設貸出・宿泊予約 β版デモ/);
  assert.match(html, /施設貸出・宿泊予約システム β版デモ/);
  assert.match(html, /キャンパス利用のお申し込み/);
  assert.match(html, /キャンパス内の施設利用/);
  assert.match(html, /キャンパス内での宿泊/);
  assert.match(html, /キャンパスマップ/);
  assert.match(html, /利用規約・プライバシーポリシー/);
  assert.match(html, /管理者ログイン/);
  assert.doesNotMatch(html, /予約リスト/);
  assert.doesNotMatch(html, /予約確認・キャンセル/);
  assert.doesNotMatch(html, /リセットする/);
});

test("keeps the demo-specific data and README instructions", async () => {
  const [page, readme, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../README.md", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /玉井氏/);
  assert.match(page, /総務課 金氏/);
  assert.match(page, /教務課 根岸氏/);
  assert.match(page, /localStorage/);
  assert.match(page, /予約申請をする/);
  assert.match(page, /予約申請ページに戻る/);
  assert.match(page, /この施設の予約申請をする/);
  assert.match(page, /予約リストに追加/);
  assert.match(page, /予約申請を完了する/);
  assert.match(page, /Myアカウント/);
  assert.match(page, /予約確認・変更/);
  assert.match(page, /予約確認・キャンセル/);
  assert.match(page, /施設利用・宿泊の予約申請をする/);
  assert.match(page, /isAgreementView/);
  assert.match(page, /ログアウト/);
  assert.match(page, /loginTerms/);
  assert.match(page, /finalTerms/);
  assert.match(page, /同意して予約申請へ進む/);
  assert.match(page, /同意して予約申請を完了する/);
  assert.match(page, /プライバシーポリシー・個人情報の取扱い/);
  assert.match(page, /StatusTracker/);
  assert.match(page, /予約確定済み/);
  assert.match(page, /変更を保存/);
  assert.match(page, /変更をやめる/);
  assert.match(page, /item-overview-button/);
  assert.match(page, /Availability/);
  assert.match(page, /月の切り替え/);
  assert.match(page, /Campus Map/);
  assert.match(page, /campus-map\.jpg/);
  assert.match(page, /施設概要ページへ戻る/);
  assert.match(page, /宿泊施設概要ページへ戻る/);
  assert.match(page, /施設予約ページに進む/);
  assert.match(page, /宿泊予約ページに進む/);
  assert.match(page, /施設予約ページに戻る/);
  assert.match(page, /宿泊予約ページに戻る/);
  assert.match(page, /管理者ログイン/);
  assert.match(page, /これまで予約リストに追加した物を全部リセットしますか/);
  assert.match(page, /Square請求書を後送/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(readme, /demo@user\.jp/);
  assert.match(readme, /admin@tcu\.ac\.jp/);
  assert.match(readme, /会議でのデモ手順/);
  assert.match(readme, /申請者名・団体名・メールを再入力しない/);
  assert.match(readme, /ログイン前の施設概要ページ/);
  assert.match(readme, /予約確認・変更/);
  assert.match(readme, /「予約リスト」「予約確認・キャンセル」「リセットする」を表示しません/);
  assert.match(readme, /予約申請ページに戻る/);
  assert.match(readme, /この施設の予約申請をする/);
  assert.match(readme, /施設リストには、各施設のログイン後概要ページへ移動する「概要」ボタン/);
  assert.match(readme, /Myアカウント/);
  assert.match(readme, /予約確認・キャンセル/);
  assert.match(readme, /施設利用・宿泊の予約申請をする/);
  assert.match(readme, /ログイン直後に「利用規約・プライバシーポリシーへの同意」画面/);
  assert.match(readme, /最終申請前の確認・同意画面/);
  assert.match(readme, /上部メニューを表示しません/);
  assert.match(readme, /ログアウト/);
  assert.match(readme, /同意チェックを入れないと/);
  assert.match(readme, /現在の状態だけをハイライト/);
  assert.match(readme, /変更を保存/);
  assert.match(readme, /変更をやめる/);
  assert.match(readme, /月ごと・日ごと・時間帯ごと/);
  assert.match(readme, /実際の大学キャンパスマップ画像/);
  assert.match(readme, /public\/campus-map\.jpg/);
  assert.match(readme, /施設予約ページに進む/);
  assert.match(readme, /施設予約ページに戻る/);
  assert.match(readme, /宿泊予約ページに進む/);
  assert.match(readme, /宿泊予約ページに戻る/);
  assert.match(readme, /TOPページにだけ管理者ログイン/);
});
