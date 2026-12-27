import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { SupportForm } from './_components/SupportForm';

/**
 * /support/
 *
 * App Store Connect にサポート URL として登録済み。
 * 必ず到達可能な状態を維持する（旧 /support.html からはリダイレクト済み）。
 *
 * 旧 static HTML 版の「サポートフォーム」を踏襲し、
 * ユーザーが入力した内容を `mailto:` で本文に埋めて送信できる構成にする。
 */
export const metadata: Metadata = {
  title: 'サポート・お問い合わせ',
  description:
    'DoubleHub・TrainNote・Book Compass・HubWallet に関するお問い合わせやサポート情報をご案内します。',
  alternates: { canonical: '/support/' },
};

/**
 * 機種変更・バックアップの案内（`#device-transfer`）の中身。
 * 正本は DoubleHub リポジトリの `docs/design/backup-restore-user-guide.md`。
 * 「」の中はアプリの画面に出ている名前なので、空白も画面のとおりに書く。
 */
const transferChoices = [
  {
    situation: '「iCloud に自動で残す」をオンにしている方',
    action:
      '新しいiPhoneで、iCloudの写しから読み戻します。ファイルを作る必要はありません。',
  },
  {
    situation: 'オンにしていない方・iCloudを使わない方',
    action:
      '前のiPhoneで「完全バックアップ」のファイルを書き出し、新しいiPhoneで読み戻します。前のiPhoneが手元にあるうちに書き出してください。',
  },
  {
    situation: 'iPhoneを丸ごと、iCloudバックアップから復元する方',
    action: '日記と写真も一緒に引き継がれます。上の2つはしなくてかまいません。',
  },
];

/** どの方法で何が戻るか（○ = 戻る・– = 戻らない） */
const restoreMatrix: {
  item: string;
  icloud: boolean;
  file: boolean;
  signIn: boolean;
}[] = [
  { item: '日記・写真・気分と充実度', icloud: true, file: true, signIn: false },
  { item: '動画', icloud: true, file: true, signIn: false },
  {
    item: '月の一冊・ふり返り・手づくりアルバム・体験ずかん',
    icloud: true,
    file: true,
    signIn: false,
  },
  { item: '「写真で覚える」の名前', icloud: true, file: true, signIn: false },
  {
    item: 'ダブルとのチャット・ダブルの理解',
    icloud: false,
    file: false,
    signIn: true,
  },
  { item: 'ToDo・メモ・予定・辞書', icloud: false, file: false, signIn: true },
  {
    item: '評議会の議事録（Premiumプランの方）',
    icloud: false,
    file: true,
    signIn: false,
  },
];

const icloudRestoreSteps = [
  '新しいiPhoneで、前のiPhoneと同じApple AccountのiCloudにサインインしておきます。',
  'DoubleHubの設定 →「データを残す」を開き、「iCloud に自動で残す」をオンにして「はじめる」をタップします。',
  '「iCloud の写しから読み戻す」をタップして、「読み込む」を選びます。数分かかるので、終わるまでアプリを開いたままにしてください。',
  '日記の日数と写真の枚数を確かめて、「読み戻す」をタップします。',
];

const fileRestoreSteps = [
  '前のiPhoneで、設定 →「データを残す」→「完全バックアップを書き出す」をタップします。',
  'できたファイルを、新しいiPhoneの「ファイル」アプリで開ける場所に保存します。',
  '新しいiPhoneで、設定 →「データを残す」→「バックアップファイルから読み戻す」をタップし、そのファイルを選びます。',
];

export default function SupportPage() {
  return (
    <>
      {/* Hero */}
      <Section spacing="lg">
        <Container width="narrow">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Support
            </span>
            <h1 className="mt-3 font-display text-[clamp(1.75rem,1rem+2vw,2.5rem)] font-semibold leading-snug">
              サポート・お問い合わせ
            </h1>
            <p className="mt-4 text-text-muted leading-relaxed">
              DoubleHub、TrainNote、Book Compass、HubWallet に関するご質問・不具合の報告・ご要望などを
              受け付けています。下記のフォームから内容を選んで送信してください。
            </p>
          </div>
        </Container>
      </Section>

      {/* フォーム */}
      <Section spacing="md">
        <Container width="narrow">
          <SupportForm />
        </Container>
      </Section>

      {/*
        機種変更・バックアップの案内。
        アプリ内から /support#device-transfer で直接リンクするため、
        アンカー ID `device-transfer` は固定で維持する。
      */}
      <Section spacing="md" id="device-transfer" className="scroll-mt-12">
        <Container width="narrow">
          <h2 className="font-display text-lg font-semibold text-text">
            機種変更・バックアップとデータのご案内（DoubleHub）
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-text-muted">
            DoubleHubのデータには、端末の中に置くもの、あなた自身のiCloudに置く写し、Appleでサインインして戻るものの3種類があります。機種変更では、「日記と写真は、iCloudかファイルのどちらか一方から」「ダブルとのチャットやToDoは、サインインで」と覚えると迷いません。
          </p>

          <div className="mt-8 space-y-10">
            <div>
              <h3 className="font-display text-base font-semibold text-text">
                日記と写真は、どの方法で移すか
              </h3>
              <dl className="mt-3 space-y-3">
                {transferChoices.map((c) => (
                  <div
                    key={c.situation}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <dt className="text-sm font-semibold leading-relaxed text-text">
                      {c.situation}
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-text-muted">
                      {c.action}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm leading-relaxed text-text-muted">
                前のiPhoneで「Appleでサインイン」を使っていた方は、どの方法でも、新しいiPhoneで同じApple Account（Apple ID）にサインインしてください。サインインしてから日記を読み戻すのがおすすめです。
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                何が、どの方法で戻るか
              </h3>
              <div className="mt-3 overflow-hidden rounded-xl border border-border bg-surface">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-divider bg-surface-2 text-xs text-text-muted">
                      <th scope="col" className="px-3 py-3 text-left font-semibold md:px-4">
                        戻るもの
                      </th>
                      <th scope="col" className="w-16 px-1 py-3 text-center font-semibold md:w-24">
                        iCloud
                      </th>
                      <th scope="col" className="w-16 px-1 py-3 text-center font-semibold md:w-24">
                        ファイル
                      </th>
                      <th scope="col" className="w-16 px-1 py-3 text-center font-semibold md:w-24">
                        <span className="inline-block">サイン</span>
                        <span className="inline-block">イン</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="[&>tr]:border-b [&>tr]:border-divider [&>tr:last-child]:border-0">
                    {restoreMatrix.map((row) => (
                      <tr key={row.item}>
                        <th
                          scope="row"
                          className="px-3 py-3 text-left font-medium leading-relaxed text-text md:px-4"
                        >
                          {row.item}
                        </th>
                        <RestoreCell restores={row.icloud} />
                        <RestoreCell restores={row.file} />
                        <RestoreCell restores={row.signIn} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-relaxed text-text-muted">
                <li>
                  iCloud =「iCloud に自動で残す」の写し、ファイル =「完全バックアップ」のファイル、サインイン = Appleでサインイン。どれも、すべてのプランで無料です。
                </li>
                <li>
                  動画は、Wi-Fiのときだけ、1本200MBまでiCloudに送ります。まだ送られていなかった動画は、写真（動画の1コマ）として戻ります。ファイルに動画を入れるかどうかは、書き出すときに選べます。
                </li>
                <li>
                  「写真で覚える」の切り出し画像は、はじめは入りません（iCloudは設定で、ファイルはパスワードを付けたときに選べます）。入れていないときは、読み戻したあとに、参考写真を登録し直してください。
                </li>
                <li>
                  ヘルスケアから作った法則は、iCloudの写しには入りません（ファイルには入ります）。
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                iCloudの写しから読み戻す
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-text-muted">
                {icloudRestoreSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-3 text-sm leading-relaxed text-text-muted">
                途中で「バックアップは止まっています」と出ることがあります。前のiPhoneが写しを持っているという意味なので、「この端末で引き継ぐ」ではなく、その下の「iCloud の写しから読み戻す」をタップしてください。読み戻すと、写しは新しいiPhoneが引き継ぎ、前のiPhoneからは送らなくなります。
              </p>
              <p className="mt-3 text-sm leading-relaxed text-text-muted">
                機種変更の前に、前のiPhoneの「データを残す」で、「最後に成功」の日時が新しいことと、「未送信」が残っていないことを確かめておくと安心です。iCloudの空きが足りないと送れないので、そのときはファイルをお使いください。
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                完全バックアップのファイルから読み戻す
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-text-muted">
                {fileRestoreSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-3 text-sm leading-relaxed text-text-muted">
                ファイルにパスワードを付けたときは、読み戻すときに同じパスワードが要ります。忘れると、だれにも開けません。
              </p>
              <p className="mt-3 text-sm leading-relaxed text-text-muted">
                「日記を書き出す」で作るZIPファイルは、読むためのものです。DoubleHubには戻せません。
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                新しいiPhoneで、もう日記を書いているとき
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                「この端末を残して、足りない日だけ足す」を選んでください。同じ日の日記は、新しいiPhoneのものがそのまま残ります。「置き換える」のほうを選ぶと、新しいiPhoneにしかない日記と写真は消えて、元には戻せません。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                iCloudとファイルの両方から読み戻す必要はありません。どちらか一方で足ります（評議会の議事録も戻したい方は、ファイルを使ってください）。
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                iPhoneを丸ごと、iCloudバックアップから復元するとき
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                iPhoneのiCloudバックアップから新しい端末に復元すると、日記と写真も一緒に引き継がれます。機種変更の前に、「設定 → 自分の名前 → iCloud → iCloudバックアップ」がオンになっていることと、直近のバックアップが作成されていることをご確認ください。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                ダブルとのチャットやToDoは、新しいiPhoneでAppleでサインインし直すと戻ります。「写真で覚える」の参考写真は、登録し直してください。
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                ゲストでご利用の方へ
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                ToDo・メモ・ダブルとの会話は、Appleでサインインすると引き継げます。機種変更の前に、前のiPhoneの設定 →「アカウント」からサインインしてください。サインインしないまま端末を変えると、これらは引き継げません。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                日記と写真は、サインインでは移りません。設定 →「データを残す」から残してください（ゲストのまま使えます）。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                すでに別の端末のDoubleHubで使っているApple Accountでサインインすると、そのアカウントに切り替わり、いまのゲストのToDo・メモ・会話は引き継がれません。残したいときは、まだDoubleHubで使っていないApple Accountでサインインしてください。
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                有料プランをお使いの方へ
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                新しいiPhoneで有料プランが反映されないときは、設定 →「プラン」で開く画面のいちばん下にある「購入を復元」をタップしてください。
              </p>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-text">
                日記の保存場所と、大切なご注意
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                DoubleHubの日記（本文・写真・動画・気分/充実度の記録）は、お使いの端末の中に保存されます。DoubleHubのサーバーには保存されません。「iCloud に自動で残す」をオンにしたときだけ、あなた自身のiCloudにも写しを置きます（はじめはオフです。運営者は中身を見られません）。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                どの方法でも残していないと、端末の紛失や故障、アプリの削除のときに、日記と写真を戻す方法がありません。DoubleHubのサーバーに日記と写真は無いため、お問い合わせをいただいても復元できません。「iCloud に自動で残す」か、iPhoneのiCloudバックアップを、ふだんからオンにしておくことをおすすめします。
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/*
        DoubleHub の Plus（月額）の「最初の3か月 ¥720」の割引（2026-12-10〜2027-01-31 の導入オファー）の案内。
        Ver.2.30.0 以前のアプリは割引でも「無料期間」と表示するため（Ver.2.31.0 で直した）。
        1/31 までに始めた人の割引は 4 月末ごろまで続くので、2027 年 5 月ごろまで残す。アンカー ID `plus-discount`。
      */}
      <Section spacing="md" id="plus-discount">
        <Container width="narrow">
          <h2 className="font-display text-lg font-semibold text-text">
            Plus の「最初の3か月」の割引について（DoubleHub）
          </h2>

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="font-display text-base font-semibold text-text">
                古いバージョンのアプリで「無料期間」と表示される場合
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                2026年12月10日から2027年1月31日まで、Plus（月額）をはじめてご登録の方は、最初の3か月分を ¥720 でご利用いただけます（4か月目から月額 ¥480 で自動更新）。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Ver.2.30.0 以前のアプリでこの割引を使って Plus を始めると、次のように「無料」と表示されることがあります。
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-text-muted">
                <li>設定のプランの欄：「無料期間は◯月◯日まで（翌日から月額¥480）」</li>
                <li>始めた直後の画面：「無料は◯月◯日までです」</li>
                <li>割引が終わる5日前のお知らせ：「Plus（月額）の1ヶ月無料は、◯月◯日までです」</li>
              </ul>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                実際には、ご購入のときに3か月分の ¥720 をお支払いいただいています。表示されている日付（割引の最後の日）と、その翌日から月額 ¥480 になることは正しい内容で、言葉だけが違っています。分かりにくい表示になってしまい、申し訳ありません。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                アプリを最新のバージョン（Ver.2.31.0 以降）に更新すると、「最初の3か月の割引は◯月◯日まで（翌日から月額¥480）」と表示されます。お支払いの内容は、iPhone の「設定」→ いちばん上のお名前 →「サブスクリプション」や、Apple から届く領収書のメールでも確かめられます。
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/*
        アカウントを削除した人の、iPhone の「Appleでサインイン」の一覧から DoubleHub を外す案内（2026-12-27）。
        サーバーが Apple との結びつきを切れるのは、2026-12-25 以降に Apple でサインインした人だけなので、それより前の人の一覧には名前が残る。
        手順は Apple の公式の案内（support.apple.com/ja-jp/102571）に合わせる。アンカー ID `apple-signin`。
      */}
      <Section spacing="md" id="apple-signin" className="scroll-mt-12">
        <Container width="narrow">
          <h2 className="font-display text-lg font-semibold text-text">
            アカウントを削除したあとの「Appleでサインイン」について（DoubleHub）
          </h2>

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="font-display text-base font-semibold text-text">
                一覧にDoubleHubの名前が残っている場合
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                「Appleでサインイン」を使っていた方がDoubleHubのアカウントを削除したあと、iPhoneの「Appleでサインイン」の一覧に、DoubleHubの名前が残っていることがあります。この一覧はAppleの側の記録で、名前が残っていても、DoubleHubのアカウントの削除には影響しません。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                気になる場合は、次の手順でご自身で外せます。
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-text-muted">
                <li>iPhoneの「設定」を開き、いちばん上のお名前をタップします。</li>
                <li>「Appleでサインイン」をタップします。</li>
                <li>
                  一覧から「DoubleHub」を選び、「削除」をタップして、画面の案内に沿って進めます。
                </li>
              </ol>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                見当たらないときや、iPhone以外で外すときは、
                <a
                  href="https://support.apple.com/ja-jp/102571"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Appleの案内
                </a>
                をご覧ください。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                いまDoubleHubをお使いの方は、外す必要はありません。外すと、サインインし直しが必要になることがあります。
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* 補足情報 */}
      <Section spacing="lg">
        <Container width="narrow">
          <h2 className="font-display text-lg font-semibold text-text">
            よくお寄せいただく確認事項
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-muted">
            <li>
              アプリが起動しない／クラッシュする場合は、一度アプリを終了して再起動をお試しください。
            </li>
            <li>
              サブスクリプションの解約は、iPhone の「設定」→ いちばん上のお名前 →「サブスクリプション」から行えます。
            </li>
            <li>
              データの同期に問題がある場合は、ネットワーク接続をご確認ください。
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <Link
              href="/privacy/"
              className="text-primary underline-offset-4 hover:underline"
            >
              プライバシーポリシー
            </Link>
            <Link
              href="/tokushoho/"
              className="text-primary underline-offset-4 hover:underline"
            >
              特定商取引法に基づく表記
            </Link>
            <a
              href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline-offset-4 hover:underline"
            >
              利用規約（Apple 標準 EULA）
            </a>
            <Link
              href="/"
              className="text-primary underline-offset-4 hover:underline"
            >
              トップへ戻る
            </Link>
          </div>

          <p className="mt-12 text-xs text-text-faint">
            このページは App Store Connect のサポート URL として登録されているため、常に到達可能です。
          </p>
        </Container>
      </Section>
    </>
  );
}

function RestoreCell({ restores }: { restores: boolean }) {
  return (
    <td className="px-1 py-3 text-center align-middle">
      <span
        aria-hidden
        className={restores ? 'font-semibold text-primary' : 'text-text-faint'}
      >
        {restores ? '○' : '–'}
      </span>
      <span className="sr-only">{restores ? '戻ります' : '戻りません'}</span>
    </td>
  );
}
