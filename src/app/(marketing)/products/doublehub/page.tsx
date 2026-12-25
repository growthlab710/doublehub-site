import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { siteConfig } from '@/lib/site/config';
import { ContextBand } from '@/components/marketing/ContextBand';
import { smartAppBannerContent } from '@/lib/site/appStoreLink';

export const metadata: Metadata = {
  title: 'DoubleHub — 日記は、写真1枚でいい。広告なしの写真日記と、AIの相棒',
  description:
    '日記は、写真1枚でいい。気分はワンタップ、文章はなくてもかまいません。広告なし。書いた日はダブル（もう一人の自分）がひと言返し、写真はDoubleHubのサーバーに残りません。書いた日は、月の一冊になっていきます。iPhoneの日記アプリDoubleHub。',
  keywords: [
    'DoubleHub',
    'ダブルハブ',
    '日記アプリ',
    '写真日記',
    'フォトダイアリー',
    '1日1枚 日記',
    '気分記録',
    '広告なし 日記',
    '三日坊主 日記',
    'AI 日記',
    '月の一冊',
    '体験ずかん',
    'アルバム',
    '日記 検索',
    '日記 書き出し',
    'ToDo メモ',
    '音声入力',
    'iOS アプリ',
    'GrowthLab',
  ],
  alternates: { canonical: '/products/doublehub/' },
  // iPhone・iPad の Safari で、ページの上に App Store への帯を出す
  other: { 'apple-itunes-app': smartAppBannerContent('6761981050', 'dh_site_banner') },
  openGraph: {
    title: 'DoubleHub — 日記は、写真1枚でいい。',
    description:
      '広告なし。1日1枚の写真日記と、AIの相棒。書いた日はダブルがひと言返し、写真はDoubleHubのサーバーに残りません。',
    url: 'https://www.doublehub.jp/products/doublehub/',
    type: 'website',
    siteName: 'DoubleHub',
    locale: 'ja_JP',
    images: [{ url: '/images/og-default.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DoubleHub — 日記は、写真1枚でいい。',
    description:
      '広告なし。1日1枚の写真日記と、AIの相棒。書いた日はダブルがひと言返し、写真はDoubleHubのサーバーに残りません。',
    images: ['/images/og-default.jpg'],
  },
};

const appStoreUrl = siteConfig.social.appStoreDoubleHub;
const appStoreBadge =
  'https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/ja-jp?releaseDate=1774224000';

/*
 * 書くときの決まり（2026-12-22）:
 * - 機能と、無料と Plus の線は、公開中の App Store の説明文と合わせる
 * - 版の番号と、時期で変わる特典（無料期間・割引の額）は書かない（古いまま残るため）
 * - Premium と評議会は、新しい人に見せていないので載せない（価格は /tokushoho/ にある）
 */

// 日記の4つの柱
const diaryPillars = [
  {
    tag: '1日1枚',
    title: '写真1枚と気分スタンプだけで、今日が残る。',
    body:
      '文章が出てこない日は、今日撮った写真を1枚選んで、気分スタンプを1回タップするだけでかまいません。それでも、ダブルがひと言添えます（無料プランでも、書いた日は毎日）。ことばで書きたい日は、ひと言メモも。Plusなら、写真と動画を合わせて1日5つまで残せます。',
  },
  {
    tag: 'まとめて残す',
    title: '書けなかった日も、写真を選んで話すだけ。',
    body:
      '何日分かの写真を選んで、まとめて話すと、日ごとの日記に分かれます（7日分まで）。分かれた日記は、残す前に見て直せます。無料プランで一度だけためせて、Plusならいつでも使えます。1日ずつ写真から書くのは、どのプランでもできます。',
  },
  {
    tag: 'カレンダー',
    title: '月をながめるだけで、気分の波が見えてくる。',
    body:
      '日記ホームのいちばん上には、今日の1枚が大きく出ます。その下のカレンダーには写真のサムネイルと、気分の「天気」アイコンが並びます。晴れの日、くもりの日。がんばって分析しなくても、ながめるだけで自分の1ヶ月の波が見えてきます。',
  },
  {
    tag: 'プライバシー',
    title: '日記の写真は、DoubleHubのサーバーに残りません。',
    body:
      '日記の写真と動画は、端末の中に保存されます。ダブルが読むのは、あなたが「ダブルに読んでもらう」を選んだときだけ。縮小した画像（動画はその1コマ）を外部のAIサービスに送り、AIの学習には使われません。気分や充実度も、DoubleHubのサーバーには残りません（ダブルに読んでもらうときは、日記と一緒に外部のAIサービスに送ります）。',
  },
];

// つづきのある一言
const replyPoints = [
  {
    title: 'ひと言が返る',
    body:
      '夕方の空の写真に「ふつう」のスタンプだけを付けた日にも、ダブルは短い言葉を返します。分析でも、励ましでもありません。見ている相手がいる、という手応えだけが残ります。無料プランでも、書いた日は毎日。',
  },
  {
    title: '返事ができる',
    body:
      '並んだ返事をひとつタップするか、短い文で返すか。返事は、その日の日記の中に、ダブルの言葉と並んで残ります。',
  },
  {
    title: '後日、またふれる',
    body:
      '返事をした話題に、ダブルが後日またふれます。「またやる」と答えたことが日記に現れたときは、ダブルがそっと気づきます。前の日記を思い出したときは、ダブルのタブに小さな吹き出しを出して話しかけます。どれも、すべてのプランで使えます。',
  },
];

// 月の一冊・ショート・手づくりアルバム
const bookPoints = [
  {
    title: '週ごとのページが、一冊に',
    body:
      '3日分書くと、最初のページができます。週には、その週の体験や言葉から名前がつき、あなたが選び直せます。週のページには、書いた日の写真と言葉が並びます。好きな写真には何回でもハートを付けられて、ハートの多い写真は、次にひらくと大きく出ます。月が替わると一冊ができあがり、「これまでの本」に並びます。「ダブルに読んでもらう」がオンなら、ダブルがその月らしい題をつけます。',
  },
  {
    title: '短くつないだ、ショートで届く',
    body:
      '書いた日の写真と言葉を、そのまま短くつないだ「ショート」が届きます。1本目は、3日分書いてから1〜2週間ほどあと。そのあとは、新しく書いた日が3日分たまると火曜に届きます。「おつかれ」「しんどい」の日は入れません（あなたが「ショートに入れる」を選んだ日は、写真だけで入ります）。',
  },
  {
    title: '旅行や行事は、手づくりアルバムに',
    body:
      '写真と動画を選んで表紙を決め、写真の下に思い出を書くと、1冊のアルバムになります。日記を書いていない日の写真でも作れます。無料プランで1冊、Plusなら何冊でも作れます。',
  },
  {
    title: '年末年始は、1年のアルバムに',
    body:
      '月ごとに残したい日をえらんで、ダブルの問いにひとこと答えると、その月のページになります。仕上げると、1年のつながりが1本の線で届きます。無料プランでも12か月分作れます。年末年始だけの機能で、2026年の分を作れるのは2027年1月31日までです。',
  },
];

// 体験ずかん
const zukanPoints = [
  {
    title: '何回目かも、はじめての日も残る',
    body:
      '「朝のカフェ時間」が4回目なら、はじめての日と、いちばん最近の日が、写真と一緒に並びます。することが違えば、同じカフェでも別のページになります。',
  },
  {
    title: '名前は、あなたの日記から',
    body:
      'ページの名前は、ダブルがあなたの日記から付けます（「ダブルに読んでもらう」がオンのとき）。合わない名前は直せて、自分で付けることもできます。',
  },
  {
    title: '次にやってみたいことも',
    body:
      '体験のカードを開くと、「たとえば」に、こちらで用意した例が並びます。気になったものに♡を付けると、「やってみたいこと」に入ります。',
  },
];

// 想起と検索
const recallPoints = [
  {
    title: '昔の1日に、また会える',
    body:
      '日記が30日以上たまると、日記ホームのいちばん上を、30日前から1年前までのどこか1日に切り替えられます。どの日が出るかは日替わりで、ダブルの画面にも同じ日が出ることがあります。すべてのプランで使えます。',
  },
  {
    title: '今日と似ている日',
    body:
      '今日と似ている過去の日を、ダブルが思い出して、今日の日記のそばに出します。その日にあなたが書いた一言や、場面の題を添えて。すべてのプランで使えます。',
  },
  {
    title: '言葉でさがす',
    body:
      'あなたが書いた言葉からも、ダブルが写真から読み取った言葉からも、日記をさがせます。さがす処理は、端末の中だけで完結します。',
  },
  {
    title: 'チャットで聞く（Plus）',
    body:
      '「先週なにしてたっけ？」と聞くと、ダブルが日記から探して、日付つきで答えます。その日の写真は返事の下に添えるだけで、AIには送りません。無料プランでも、一度だけためせます。',
  },
];

// アルバムの説明カード
const albumPoints = [
  {
    title: 'ダブルが、選んで貼る',
    body:
      'あなたの日記から、ダブルが幸せの種を見つけて、月ごとのページに貼っていきます。写真と、日付・場面の題、その日の手がかり（気分、一緒にいた相手、「はじめてのこと」「またやりたい」）。旅行は数日でひとつのページに。その日にダブルが返した一言と、あなたの一行が、そのままの言葉で添えられます。',
  },
  {
    title: '順位をつけない、数えない',
    body:
      '星も、順位もありません。写真の上に文字を重ねず、AIの文には「AIによる生成」の表示、あなたの言葉は別の書体で貼られます。派手な旅行の日も、湯気の写真しかない火曜日も、同じ大きさで並びます。',
  },
  {
    title: '見たくないものは、見なくていい',
    body:
      '日ごと・期間ごと・人やペットごとに非表示にできます（日記そのものは残り、あとで戻せます）。死別や別れのような喪失の日は貼らず、その直後はアプリ側からの差し出しを止めます。閉じた月のページは、アプリを更新しても並びが変わりません。',
  },
];

// 週のふり返りと法則
const summaryPoints = [
  {
    title: '週のふり返り',
    body:
      'その週の写真から始まります。目次と、あなたの言葉の引用。気分にふれるのは、とてもいい週と、先週より上向いた週だけです。Plusは毎週（その週に2日以上書いたとき）、無料プランは月に1回（4日以上書いた週があるとき）。',
  },
  {
    title: 'あなたの法則（Plus）',
    body:
      '「人と会った翌日は、気分が高めみたい」。気分の根拠は、あなたがワンタップで付けた気分と充実度のスタンプだけです。日記の文章から感情を読み取ることはしません。根拠になった日数は、必ず一緒に表示します。同じ組み合わせがくり返し現れると、「あなたの法則」としてカードにまとまります。',
  },
];

// 道具箱と連携
const toolboxPoints = [
  {
    title: 'ToDo・メモ・予定',
    body:
      'テキストでも音声でも、まずは話すだけ。ダブルがToDoかメモかを仕分けて、「明日まで」「来週水曜の朝10時」のような期限も読み取ります。音声入力はiOS標準の仕組みで、ホーム画面に置けるウィジェットもあります。',
  },
  {
    title: 'お金と、いい日（HubWallet）',
    body:
      '同じiPhoneの家計簿アプリHubWalletとつなぐと、使ったお金と、日記のいい日が並びます。いい日は、あなたが付けた充実度と気分で決まります。金額・店名・メモはこのiPhoneの中でだけ使い、AIにもサーバーにも送りません。つながるのは、両方のアプリでオンにしたときだけです。',
  },
  {
    title: 'BookCompass',
    body:
      '読書記録アプリBookCompassと連携すると、読書中に言葉にした気づきや最近の関心が、ダブルとのチャット（Plus）に、文脈として流れ込みます。連携は任意で、いつでもオフにできます。',
  },
  {
    title: 'ヘルスケア',
    body:
      '歩数や睡眠などは読み取り専用で、扱うのは集計値だけ。連携はあなたが明示的に有効にしたときだけで、許可しなくても日記は使えます。',
  },
  {
    title: 'iOSカレンダー',
    body:
      'iOS標準の仕組みで双方向に同期します。Googleアカウントの連携やOAuthは不要です。',
  },
];

// 料金のカードの箇条
const freeFeatures = [
  '1日1枚の日記（写真1枚・気分スタンプ・メモ）・カレンダー',
  'ダブルのひと言（書いた日は毎日）・返事とつづき',
  '月の一冊・アルバム・ショート（10本目まで全編）',
  '体験ずかん（ダブルが新しく付ける名前は3つまで）',
  '手づくりアルバム（1冊）',
  '昔の1日と似ている日・日記の検索',
  '写真で覚える（1体まで）・週のふり返り（月1回）',
  '「まとめて残す」とダブルとのチャットは、一度だけためせる',
  '日記の書き出し・完全バックアップ・iCloud自動バックアップ',
  'ToDo・メモのAI自動仕分け（月20回まで）・音声入力・ウィジェット',
];

const plusFeatures = [
  '写真と動画を合わせて1日5つまで（動画は720pで1本約8分まで）',
  'ショートが、ずっと全編で流れる',
  '「まとめて残す」が、いつでも使える（7日分まで）',
  'ダブルとのチャット（過去の日記のことも聞ける・1日80回まで）',
  '体験ずかんの名前を、ダブルがずっと付ける',
  '手づくりアルバム（何冊でも）・写真で覚える（20体まで）',
  '週のふり返り（毎週）・あなたの法則・ダブルのノート',
  '日記に添える、偉人風のひと言',
  'AI自動仕分けの無制限・「お金と、いい日」のすべての日',
];

// FAQ（AIO/SEO 対策）
const faqs = [
  {
    q: 'DoubleHubは無料で使えますか？',
    a: 'はい。無料プランでは、1日1枚の日記（写真・気分スタンプ・メモ）、ダブルのひと言（書いた日は毎日）と返事、月の一冊、ショート（10本目まで全編）、体験ずかん（ダブルが新しく付ける名前は3つまで）、手づくりアルバム（1冊）、昔の1日と似ている日の想起、日記の検索、アルバム、写真で覚える（1体まで）、週のふり返り（月1回）、日記の書き出し・完全バックアップ・iCloud自動バックアップ、AIによるToDo・メモの自動仕分け（月20回まで）などをお使いいただけます。「まとめて残す」とダブルとのチャットは、無料プランでも一度だけためせます。ひと言・週のふり返り・体験ずかんの名前付けは、「ダブルに読んでもらう」がオンのときに使えます。',
  },
  {
    q: '日記の写真はどこに保存されますか？',
    a: '日記の写真と動画は端末の中に保存され、DoubleHubのサーバーには残りません。ダブルが読むときは、あなたが選んだときだけ、縮小した画像（動画はその1コマ）を外部のAIサービスに送ります。気分や充実度の記録もDoubleHubのサーバーには残りません（ダブルに読んでもらうときは、日記と一緒に外部のAIサービスに送ります。学習には使われません）。設定で「iCloud に自動で残す」をオンにしたときだけ、あなた自身のiCloudに写しを置きます（はじめはオフで、運営者は中身を見られません）。',
  },
  {
    q: '機種変更をしても、日記は残せますか？',
    a: 'はい。設定の「データを残す」で「iCloud に自動で残す」をオンにしておくか、「完全バックアップ」のファイルを書き出しておくと、新しいiPhoneで読み戻せます。どちらも、すべてのプランで無料です。Appleでサインインしただけでは、日記と写真は移りません（ToDo・メモ・ダブルとの会話は移ります）。くわしくは、サポートページの「機種変更・バックアップとデータのご案内」をご覧ください。',
  },
  {
    q: '日記を書かなかった日はどうなりますか？',
    a: '空いたままです。「3日空いています」とは言いませんし、連続記録の数字もありません。空いた日は、ただ空いた日として、カレンダーにそのまま残ります。あとから残したくなったら、写真から1日ずつ書くことも、何日分かをまとめて話して残すこともできます。',
  },
  {
    q: '月の一冊とはなんですか？',
    a: '書いた日の写真と言葉が、週ごとのページになって入っていく、月ごとの日記の本です。3日分書くと最初のページができ、月が替わると一冊ができあがります。写真ごとにハートを付けたり、ショートで流したりできます。すべてのプランで使えます。',
  },
  {
    q: 'アルバムとはなんですか？',
    a: 'ダブルがあなたの日記から幸せの種を見つけて、写真とその日の一言を月ごとのページに貼っていく場所です。月の一冊の中からひらけます。星や順位はつけません。ページのもとになるのは、ダブルが読んだ日の日記で、その日にダブルが返した一言も入ります。すべてのプランで使えます。出したくない日・期間・人は非表示にでき、閉じた月のページはアプリを更新しても並びが変わりません。',
  },
  {
    q: '未来日記はどうなりましたか？',
    a: '2.10で、新しい号の作成を終了しました。それまでに届いた号は、設定の「ダブルの理解」からこれまでどおり読めます。ひと月に一度の物語より、自分の言葉と写真に何度も触れられる形のほうが残る、と判断し、その席をアルバムに譲りました。',
  },
  {
    q: 'ダブルとは何ですか？',
    a: 'あなたの日記を読んで、ひと言返し、続きを覚えている「もう一人の自分」です。頼まれたことをこなす存在ではなく、あなたの記録を踏まえて、指図ではなく気づきを置いていく相手を目指しています。話し方と口数は、設定で選べます。',
  },
  {
    q: 'Plusプランでは何が増えますか？',
    a: 'Plus（月額¥480・年額¥4,800）では、写真と動画を合わせて1日5つまで残せます。ショートはずっと全編で流れ、「まとめて残す」とダブルとのチャット（過去の日記のことも聞けます）が、いつでも使えます。ほかに、手づくりアルバム（何冊でも）、体験ずかんの名前付けの続き、写真で覚える（20体まで）、週のふり返り（毎週）、あなたの法則、ダブルのノート、偉人風のひと言、AI自動仕分けの無制限化、「お金と、いい日」のすべての日が使えます。はじめての方への特典は、時期によって変わります。内容は、購入の画面でご確認ください。',
  },
  {
    q: 'BookCompassと連携すると何が変わりますか？',
    a: '同じあなたなのにアプリをまたぐと毎回ゼロから説明し直す——その負担がなくなります。BookCompassで読書中に言葉にした気づきや最近の関心テーマを、ダブルが参照できるようになり、チャット（Plus）では、たとえば「最近自信がなくて…」と話したとき、過去に読書中にたどり着いていた答えを踏まえて受け止めます。連携は任意で、いつでもオフにできます。',
  },
  {
    q: '対応OSを教えてください。',
    a: 'iOS 17.0以上のiPhoneでお使いいただけます（iPadでもiPhone版として動作します）。Android版の提供予定はありません。',
  },
  {
    q: 'ヘルスケアのデータは安全に扱われますか？',
    a: 'DoubleHubのヘルスケア連携は読み取り専用で、書き込みは一切行いません。さらに、扱うのは生データではなく集計値のみ。連携はユーザーが明示的に有効化する必要があり、許可しなくてもアプリの主要機能は普通に使えます。',
  },
  {
    q: 'カレンダー連携はGoogleアカウントが必要ですか？',
    a: '不要です。DoubleHubはiOS標準のEventKit経由でカレンダーにアクセスするため、OAuthは必要ありません。iOS設定でGoogleアカウントを追加していれば、Googleカレンダーにも自動的に反映されます。',
  },
  {
    q: 'アカウントの削除はアプリ内からできますか？',
    a: 'はい。アプリ内からいつでも削除を実行できます。課金はApp Store経由のみで、広告や外部決済の導線はありません。',
  },
];

// 競合比較テーブル
const vsTable = [
  {
    category: '一般的な日記アプリ',
    doublehub:
      '写真1枚とスタンプだけの日でも成立。広告は出ません。書いた日はダブルからひと言が返り、写真と言葉は月の一冊になっていく',
  },
  {
    category: 'AIチャットアプリ',
    doublehub:
      '会話ではなく、日記が主役。ダブルは日記を読んでひと言返し、続きを覚えている。覚えたことは設定から直せる・消せる',
  },
  {
    category: 'SNS・写真共有アプリ',
    doublehub:
      '誰にも見せない前提。星も順位も、連続記録もない。滞在時間を伸ばす仕掛けを持たない',
  },
  {
    category: 'メモ・ToDoアプリ',
    doublehub:
      'ToDo・メモ・予定は道具箱として日記のとなりに置く。主役に戻さないが、削りもしない',
  },
];

// 構造化データ（JSON-LD）
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: 'DoubleHub',
      alternateName: 'ダブルハブ',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'iOS 17.0 以上',
      description:
        '写真1枚と気分スタンプの1日1枚日記に、ダブル（もう一人の自分）がひと言返す、広告なしのiOS日記アプリ。写真はDoubleHubのサーバーに残らず、書いた日は月の一冊になっていく。体験ずかん、ショート、手づくりアルバム、ToDo・メモ・予定、ヘルスケア、iOSカレンダー、家計簿（HubWallet）と読書記録（BookCompass）との連携も。',
      url: 'https://www.doublehub.jp/products/doublehub/',
      image: 'https://www.doublehub.jp/images/doublehub-icon-rich.png',
      author: {
        '@type': 'Organization',
        name: 'GrowthLab',
        url: 'https://www.doublehub.jp/about/',
      },
      offers: [
        {
          '@type': 'Offer',
          name: 'Free',
          price: '0',
          priceCurrency: 'JPY',
        },
        {
          '@type': 'Offer',
          name: 'Plus (月額)',
          price: '480',
          priceCurrency: 'JPY',
        },
        {
          '@type': 'Offer',
          name: 'Plus (年額)',
          price: '4800',
          priceCurrency: 'JPY',
        },
      ],
      downloadUrl: appStoreUrl,
      featureList: [
        '1日1枚の写真日記（写真・気分スタンプ・ひと言メモ）',
        '写真と動画を合わせて1日5つまで（Plus）',
        'まとめて残す（何日分かの写真を選び、まとめて話すと日ごとの日記に。無料プランは一度だけ）',
        'ダブルのひと言（書いた日は毎日・AI生成の表示つき）と、返事・後日のつづき',
        '月の一冊（書いた日が週ごとのページになって入っていく、月ごとの日記の本）',
        'ショート（書いた日の写真と言葉を短くつないで届ける。無料プランは10本目まで全編）',
        '体験ずかん（日記に書いた体験を、名前ごとのページに。無料プランで新しく付く名前は3つまで）',
        '手づくりアルバム（無料プランは1冊・Plusは何冊でも）',
        '1年のアルバム（年末年始のあいだ）',
        '30日前〜1年前の日記の想起（日替わりで1日）と、今日と似ている過去の日',
        '日記の検索（端末内で完結）',
        'アルバム（日記から見つけた幸せの種を、月ごとのページに）',
        '日記カレンダー（気分の天気アイコン）',
        '週のふり返り・あなたの法則',
        'ダブルのノート（Plus）',
        '写真で覚える（無料プランは1体・Plusは20体まで・特徴データは端末内）',
        '日記の書き出し（ZIP）・完全バックアップ・iCloud自動バックアップ（すべてのプラン）',
        'ToDo・メモのAI自動仕分け・音声入力・ウィジェット',
        'ダブルとのAIチャット（過去の日記のことも聞ける・Plus）',
        '外観（ライト・ダーク・色のテーマ・絵の壁紙）',
        'お金と、いい日（HubWallet連携）',
        'ヘルスケア連携（HealthKit・読み取り専用）',
        'iOSカレンダー双方向同期（EventKit）',
        'BookCompass連携',
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'ホーム',
          item: 'https://www.doublehub.jp/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Products',
          item: 'https://www.doublehub.jp/#products',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'DoubleHub',
          item: 'https://www.doublehub.jp/products/doublehub/',
        },
      ],
    },
  ],
};

export default function DoubleHubPage() {
  return (
    <div className="theme-doublehub">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ========== 1. Hero ========== */}
      <Container width="wide" className="relative pt-16 pb-14 md:pt-24 md:pb-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute left-[-5%] top-[-10%] h-[480px] w-[480px] rounded-full bg-accent-product/15 blur-[120px]" />
          <div className="absolute right-[-8%] bottom-[-12%] h-[420px] w-[420px] rounded-full bg-accent-product/10 blur-[120px]" />
        </div>
        <div className="mx-auto grid max-w-content-wide items-center gap-12 md:grid-cols-[1fr_0.9fr]">
          <div>
            <div className="inline-flex items-center gap-2">
              <Image
                src="/images/doublehub-icon.jpg"
                alt="DoubleHubのアプリアイコン"
                width={44}
                height={44}
                className="h-10 w-10 rounded-lg border border-border object-cover shadow-sm"
              />
              <span className="inline-flex items-center rounded-full border border-accent-product/30 bg-accent-product/10 px-3 py-1 text-xs font-semibold text-accent-product">
                iPhoneの写真日記アプリ
              </span>
            </div>
            <h1 className="mt-5 font-display text-[clamp(1.75rem,1rem+2.8vw,3rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
              日記は、
              <br />
              写真1枚でいい。
            </h1>
            <p className="mt-4 font-display text-lg font-semibold tracking-[-0.01em] text-text md:text-xl">
              広告なし。1日1枚の写真日記と、AIの相棒
            </p>
            <p className="mt-5 max-w-lg text-text-muted">
              気分はワンタップ。文章はなくてもかまいません。書いた日は、ダブル（もう一人の自分）が短いひと言を返します。日記の写真は、DoubleHubのサーバーに残りません。
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex transition-transform hover:scale-[1.02]"
                aria-label="App Store で DoubleHub をダウンロード"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={appStoreBadge}
                  alt="App Storeでダウンロード"
                  style={{ height: 44, objectFit: 'contain' }}
                />
              </a>
              <Button asChild size="lg" variant="secondary">
                <Link href="#plans">料金プランを見る</Link>
              </Button>
            </div>
            <p className="mt-5 text-xs text-text-faint">
              iOS 17.0以上・無料ではじめられます
            </p>
          </div>

          <figure className="mx-auto w-full max-w-sm">
            <div className="overflow-hidden rounded-[2rem] border border-border bg-surface p-3 shadow-xl">
              <Image
                src="/images/doublehub-diary-home-202612.jpg"
                alt="DoubleHubの日記ホーム。いちばん上に今日の写真が大きく出て、その下に写真と気分の天気アイコンが並ぶ月のカレンダー"
                width={1080}
                height={1768}
                className="h-auto w-full rounded-[1.5rem]"
                sizes="(min-width: 768px) 384px, 90vw"
                priority
              />
            </div>
          </figure>
        </div>
      </Container>

      {/* ========== 2. 日記 ========== */}
      <Section spacing="md">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Diary
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              写真1枚と気分スタンプの、
              <br />
              1日1枚日記。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              今日撮った写真を1枚選んで、気分をワンタップ。それだけで、今日が残ります。書かなかった日は、空いたままでかまいません。連続記録の数字も、責める言葉もありません。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
            {diaryPillars.map((d) => (
              <article
                key={d.title}
                className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <span className="inline-flex w-fit items-center rounded-full border border-accent-product/30 bg-accent-product/10 px-3 py-1 text-xs font-semibold text-accent-product">
                  {d.tag}
                </span>
                <h3 className="mt-4 font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                  {d.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                  {d.body}
                </p>
              </article>
            ))}
          </div>

          {/* 実際の画面 */}
          <div className="mx-auto mt-14 grid max-w-4xl justify-items-center gap-10">
            <figure className="mx-auto w-full max-w-sm">
              <div className="overflow-hidden rounded-[2rem] border border-border bg-surface p-3 shadow-xl">
                <Image
                  src="/images/doublehub-diary-detail-202612.jpg"
                  alt="DoubleHubの日記の1ページ。写真が画面の上いっぱいに広がり、日付と気分、その下にあなたの言葉、罫線の下にダブルからのひと言（AIによる生成の表示つき）"
                  width={1080}
                  height={2012}
                  className="h-auto w-full rounded-[1.5rem]"
                  sizes="(min-width: 640px) 384px, 90vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs leading-[1.7] text-text-muted">
                写真が主役の1ページ。あなたの言葉の下に、ダブルのひと言。「人と会った」「外出」などの日のタグはダブルの推定で、違っていればタップで直せます。
              </figcaption>
            </figure>
          </div>
          <p className="mx-auto mt-6 max-w-3xl text-center text-xs text-text-faint">
            ※ 画面は見本です。
          </p>
        </Container>
      </Section>

      {/* ========== 3. つづきのある一言 ========== */}
      <Section spacing="md" surface="alt">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Reply &amp; Continue
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              書いた日は、
              <br className="sm:hidden" />
              ひとりじゃない。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              書いた日記に、ダブルが短いひと言を返します。そのひと言には返事ができて、返事をした話題には後日またふれます。「この前の話」として、日記が会話のようにつづいていきます。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
            {replyPoints.map((p) => (
              <article
                key={p.title}
                className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <h3 className="font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                  {p.body}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {/* ========== 4. 月の一冊とショート ========== */}
      <Section spacing="md">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Monthly Book &amp; Shorts
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              書いた日が、
              <br className="sm:hidden" />
              月の一冊になっていく。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              書いた日の写真と言葉が、週ごとのページに並んで、その月の一冊に入っていきます。めくって読むことも、ショートで流すこともできます。すべてのプランで使えます。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 md:grid-cols-[0.75fr_1.25fr]">
            <figure className="mx-auto w-full max-w-[18rem]">
              <div className="overflow-hidden rounded-[2rem] border border-border bg-surface p-3 shadow-xl">
                <Image
                  src="/images/doublehub-short-202612.jpg"
                  alt="DoubleHubのショート。並木道の写真が画面いっぱいに出て、下に「並木道の朝散歩」という名前と、その日に書いた言葉が重なる"
                  width={900}
                  height={1955}
                  className="h-auto w-full rounded-[1.5rem]"
                  sizes="(min-width: 768px) 288px, 80vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs leading-[1.7] text-text-muted">
                ショートの1場面。写真と、その日にあなたが書いた言葉がそのまま流れます。
              </figcaption>
            </figure>

            <div className="flex flex-col gap-5">
              {bookPoints.map((p) => (
                <article
                  key={p.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
                >
                  <h3 className="font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                    {p.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-[1.8] text-text-faint">
            ※ 無料プランのあいだ、ショートは10本目まで全編で流れ、11本目からは、はじめの3コマまでです（全編で届いたショートは、ずっと全編で見られます）。ショートは、お使いのiPhoneの中で作ります。
          </p>
        </Container>
      </Section>

      {/* ========== 5. 体験ずかん ========== */}
      <Section spacing="md" surface="alt">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Experiences
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              自分たちだけの、
              <br className="sm:hidden" />
              体験ずかん。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              日記に書いた体験が、名前の付いたページになって集まります。同じ体験の日は、同じページに重なっていきます。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col gap-5">
              {zukanPoints.map((p) => (
                <article
                  key={p.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
                >
                  <h3 className="font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                    {p.body}
                  </p>
                </article>
              ))}
            </div>

            <figure className="mx-auto w-full max-w-sm">
              <div className="overflow-hidden rounded-[2rem] border border-border bg-surface p-3 shadow-xl">
                <Image
                  src="/images/doublehub-zukan-page-202612.jpg"
                  alt="DoubleHubの体験ずかんのページ「朝のカフェ時間」。これまで4回、はじめては7月19日、最近は12月6日、4回のうち3回は日曜と並び、その下に写真が続く"
                  width={1080}
                  height={1701}
                  className="h-auto w-full rounded-[1.5rem]"
                  sizes="(min-width: 768px) 384px, 90vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs leading-[1.7] text-text-muted">
                体験ずかんの1ページ（写真はイメージです）。
              </figcaption>
            </figure>
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-[1.8] text-text-faint">
            ※ ダブルが新しく付ける名前は、無料プランでは3つまで、Plusならずっと付けます。同じ名前の日は、無料プランでもそのページに入ります。
          </p>
        </Container>
      </Section>

      {/* ========== 6. 想起と検索 ========== */}
      <Section spacing="md">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Recall &amp; Search
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              過去の日記に、
              <br className="sm:hidden" />
              もう一度出会える。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              思い出は、勝手には戻ってきません。だからDoubleHubでは、手がかりのほうを、ダブルが向こうから持ってきます。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
            {recallPoints.map((p) => (
              <article
                key={p.title}
                className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <h3 className="font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                  {p.body}
                </p>
              </article>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-[1.8] text-text-faint">
            ※ つらい日を、勝手に再提示しません。過去の日記を持ってくるときは、あなたが付けた気分のスタンプを見て、つらかった日は避けます。
          </p>
        </Container>
      </Section>

      {/* ========== 7. アルバム ========== */}
      <Section spacing="md" surface="alt">
        <Container width="wide">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Album
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              あなたの日記から、幸せの種を。
            </h2>
            <p className="mt-5 text-sm leading-[1.9] text-text-muted md:text-base">
              ダブルが、あなたの日記帳から思い出の写真と言葉を選んで、月ごとのページに貼り直します。「この日はこうだったね」と、一緒に見返す場所です。なぜその1枚なのかも、手がかりごと貼ってあります。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
            <figure className="mx-auto w-full max-w-sm">
              <div className="overflow-hidden rounded-[2rem] border border-border bg-surface p-3 shadow-xl">
                <Image
                  src="/images/doublehub-album-202610.jpg"
                  alt="DoubleHubのアルバム。6月の章の「外に出た日」のページ。場面の題と、その日の主役の写真"
                  width={1080}
                  height={713}
                  className="h-auto w-full rounded-[1.5rem]"
                  sizes="(min-width: 768px) 384px, 90vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs leading-[1.7] text-text-muted">
                月ごとの章に、ページが並びます。写真の上に文字は重ねず、AIの文には「AIによる生成」の表示がつきます。
              </figcaption>
            </figure>

            <div className="flex flex-col gap-5">
              {albumPoints.map((p) => (
                <article
                  key={p.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
                >
                  <h3 className="font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                    {p.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-[1.8] text-text-faint">
            ※ すべてのプランで使えます。ページのもとになるのは、ダブルが読んだ日の日記です。残したい日は、カードにしてLINEなどで渡せます。ダブルのひと言を入れるかは選べます。
          </p>
        </Container>
      </Section>

      {/* ========== 8. 週のふり返りと法則 ========== */}
      <Section spacing="md">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Weekly &amp; Laws
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              週のふり返りと、
              <br className="sm:hidden" />
              あなたの法則。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              記録がたまってきた人のための機能です。ダブルは、あなたの記録から見えたことを、根拠つきで、命じずに置いていきます。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
            <figure className="mx-auto w-full max-w-sm">
              <div className="overflow-hidden rounded-[2rem] border border-border bg-surface p-3 shadow-xl">
                <Image
                  src="/images/doublehub-double-tab-202610.jpg"
                  alt="DoubleHubのダブル画面。きょうのあなたと、あなたの法則「土曜日は、充実度が高めみたい」と根拠の日数（土曜日5日・それ以外の日10日）"
                  width={1080}
                  height={918}
                  className="h-auto w-full rounded-[1.5rem]"
                  sizes="(min-width: 768px) 384px, 90vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs leading-[1.7] text-text-muted">
                ダブル画面の「あなたの法則」。一文の下に、根拠になった日数が並びます。
              </figcaption>
            </figure>

            <div className="flex flex-col gap-5">
              {summaryPoints.map((p) => (
                <article
                  key={p.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
                >
                  <h3 className="font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                    {p.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-[1.8] text-text-faint">
            ※ 気づきも法則も、「見せる」だけです。「だから、もっと外に出ましょう」とは書きません。どう受け取るかは、あなたに残したままにします。
          </p>
        </Container>
      </Section>

      {/* ========== 9. ダブルとは ========== */}
      <Section spacing="md" surface="alt">
        <Container width="wide">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Concept
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              頼まれたことをやる人ではなく、
              <br className="sm:hidden" />
              もう一人の自分。
            </h2>
            <p className="mt-5 text-sm leading-[1.9] text-text-muted md:text-base">
              DoubleHubの「ダブル」は、あなたの日記を読んで、ひと言返し、続きを覚えている、もう一人の自分です。踏み込みすぎない距離で、指図ではなく気づきを置いていきます。
            </p>
            <p className="mt-5 text-sm leading-[1.9] text-text-muted md:text-base">
              ダブルが見ているのは、あなただけ。広告主や別の誰かの都合は入りません。アプリ側にも、あなたの注意を引き留めたり、長く滞在させたりする都合はありません。だからこそ、必要なときに必要なことだけを、静かに置いていけます。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-2">
            <ConceptCard
              title="話し方と口数を選べる"
              body="ダブルの話し方と口数は、設定で選べます。「がんばれ」より「無理しないで」を先に言う。押し付けない、急かさない、が共通です。"
            />
            <ConceptCard
              title="押し付けない"
              body="アドバイスではなく、気づきを置いていく存在。「〜すべき」とは言いません。どう受け取るかは、あなたに残したままにします。"
            />
            <ConceptCard
              title="育っていく"
              body="日記に何度も出てくる人・場所・話題を、ダブルが短いノートにまとめます（Plus）。覚えたことは設定の「ダブルの理解」の4つの棚に並び、どこで覚えたか（会話・日記・自分で・写真）も分かります。まだ確かめていないことは「合っていますか」と聞き、合っているとわかるまで返事には使いません。直したり消したりもでき、「この話はもう出さない」と伝えれば、ダブルからは触れなくなります。"
            />
            <ConceptCard
              title="写真で覚える"
              body="日記によく写るぬいぐるみ・ペット・ご家族などを登録すると、ダブルが名前で呼べるようになります。過去の日記から似た写真を探して「写っているのは「◯◯」ですか？」と聞き、答えるほど見つかりやすくなります。参考写真と特徴データは端末の中に保存し、DoubleHubのサーバーにもAIにも送信しません（無料プランは1体・Plusは20体まで）。"
            />
          </div>

          {/* ダブルの口調サンプル */}
          <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-sm md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-product">
              How Double Talks
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-surface-2 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                  よくあるリマインド
                </p>
                <p className="mt-2 text-sm text-text-muted">
                  今日の記録を書きましょう。
                </p>
              </div>
              <div className="rounded-xl bg-accent-product/5 p-4 ring-1 ring-accent-product/20">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-product">
                  ダブルのことば
                </p>
                <p className="mt-2 text-sm leading-[1.8] text-text">
                  空の青と、もくもくと広がっている白い雲が、すごく気持ちよさそうに見えるね。
                </p>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ========== 10. 道具箱と連携 ========== */}
      <Section spacing="md">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Toolbox &amp; Integrations
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              日記のとなりに、
              <br className="sm:hidden" />
              道具箱。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              ToDo・メモ・予定は、道具箱タブにまとまります。日記が主役、道具箱は脇。削らずに、そばに置いてあります。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
            <figure className="mx-auto w-full max-w-sm">
              <div className="overflow-hidden rounded-[2rem] border border-border bg-surface p-3 shadow-xl">
                <Image
                  src="/images/doublehub-toolbox-202612.jpg"
                  alt="DoubleHubの道具箱タブ。天気、入力欄とToDo・メモの自動仕分け、期限つきのToDoの一覧"
                  width={1080}
                  height={1712}
                  className="h-auto w-full rounded-[1.5rem]"
                  sizes="(min-width: 768px) 384px, 90vw"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs leading-[1.7] text-text-muted">
                道具箱タブ。入力をToDoかメモかにダブルが仕分けます。
              </figcaption>
            </figure>

            <div className="flex flex-col gap-5">
              {toolboxPoints.map((p) => (
                <article
                  key={p.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
                >
                  <h3 className="font-display text-base font-semibold leading-[1.4] tracking-[-0.01em] md:text-lg">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                    {p.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-[1.8] text-text-faint">
            ※ ダブルとのチャット（Plus）では、直近の日記やToDo・予定を踏まえて相談できます。「先週なにしてたっけ？」のように、過去の日記のことも聞けます。無料プランでも、一度だけためせます。
          </p>
        </Container>
      </Section>

      {/* ========== 11. Why DoubleHub ========== */}
      <Section spacing="md" surface="alt">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Why DoubleHub
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              似たアプリじゃ、たどり着けない位置にある。
            </h2>
          </div>
          <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-divider bg-surface-2">
                  <th className="px-4 py-3 text-left font-semibold text-text-muted md:px-6">
                    比較対象
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-accent-product md:px-6">
                    DoubleHubの位置
                  </th>
                </tr>
              </thead>
              <tbody className="[&>tr]:border-b [&>tr]:border-divider [&>tr:last-child]:border-0">
                {vsTable.map((row) => (
                  <tr key={row.category}>
                    <td className="px-4 py-4 font-medium text-text md:px-6">
                      {row.category}
                    </td>
                    <td className="px-4 py-4 text-text-muted md:px-6">
                      {row.doublehub}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </Section>

      {/* ========== 12. Trust & Privacy ========== */}
      <Section spacing="md">
        <Container width="wide">
          <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-surface p-6 shadow-sm md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-product">
              Trust &amp; Privacy
            </p>
            <h3 className="mt-3 font-display text-xl font-semibold leading-[1.3] tracking-[-0.01em] md:text-2xl">
              「知ってもらう」ことの、安心を。
            </h3>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> 個人情報や健康データを広告目的で利用することは一切ありません
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> 日記の写真と動画は端末の中に保存。ダブルが読むときは、あなたが選んだときだけ、縮小画像（動画は1コマ）を外部のAIサービスに送り、DoubleHubのサーバーには残りません
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> 気分・充実度の記録はDoubleHubのサーバーに残りません。外部のAIサービスに送るのは、ダブルに読んでもらうときだけ
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check />
                <span>
                  日記のバックアップは、すべてのプランで無料。あなた自身のiCloudに自動で残すか（はじめはオフ）、ファイルに書き出せます（
                  <Link
                    href="/support/#device-transfer"
                    className="text-text underline underline-offset-2"
                  >
                    機種変更・バックアップの使い分け
                  </Link>
                  ）
                </span>
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> ヘルスケアは読み取り専用。扱うのは歩数や睡眠などの集計値だけです
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> カレンダーはiOS標準機能経由・OAuth不要
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> AIが書いた文には「AIによる生成」と表示します
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> アカウント削除はアプリ内からいつでも実行できます
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> 課金はApp Store経由のみ。広告・外部決済はありません
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> 「写真で覚える」の参考写真と、顔・被写体の特徴データは端末の中に保存し、DoubleHubのサーバーにもAIにも送信しません
              </li>
              <li className="flex items-start gap-2 text-sm text-text-muted">
                <Check /> 困ったときは、設定の「サポート・お問い合わせ」から。開発者が確認してお返事します
              </li>
            </ul>
          </div>
        </Container>
      </Section>

      {/* ========== 13. 依存させない設計 ========== */}
      <Section spacing="md" surface="alt">
        <Container width="wide">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              No Addiction by Design
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              「長く使わせる」ではなく、
              <br className="sm:hidden" />
              「あなたに戻す」ための設計。
            </h2>
            <p className="mt-5 text-sm leading-[1.9] text-text-muted md:text-base">
              DoubleHubは、滞在時間を伸ばすことを目的にしていません。アプリを開いた時間より、アプリを閉じた後の毎日が良くなることを優先しています。そのために、画面と通知の作りそのものを次の方針で揃えています。
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-2">
            <article className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <h3 className="font-display text-base font-semibold tracking-[-0.01em] md:text-lg">
                通知は、必要なものだけ。
              </h3>
              <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                「最近どうですか」のような呼び戻しの通知は送りません。日記のリマインド、1日のはじまりの通知、一冊のページができた知らせは、どれもはじめはオフです。日記に予定を書いた日の夕方に1回だけ「どうだった？」と聞くお知らせは、iPhoneの通知を許可しているときだけ届き、設定でオフにできます。
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <h3 className="font-display text-base font-semibold tracking-[-0.01em] md:text-lg">
                プル型のお知らせ。
              </h3>
              <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                ダブルからの声は、あなたがアプリを開いたときに並ぶプル型です。次々に通知を送って、注意を引きにいくような作りにはしていません。
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <h3 className="font-display text-base font-semibold tracking-[-0.01em] md:text-lg">
                無限スクロールも、おすすめフィードもありません。
              </h3>
              <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                並ぶのは、あなた自身の記録から出てきたものだけ。続きが気になるレコメンドや、別の人が見ているコンテンツを差し込む仕組みは持ちません。
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <h3 className="font-display text-base font-semibold tracking-[-0.01em] md:text-lg">
                滞在時間を伸ばす仕掛けを置かない。
              </h3>
              <p className="mt-3 text-sm leading-[1.85] text-text-muted">
                バッジで未読をあおったり、ストリークで連続日数を競わせたり——そうした、アプリに戻ってこさせるための仕掛けは入れません。用が済んだら閉じていい、それが正しい使い方です。
              </p>
            </article>
          </div>
        </Container>
      </Section>

      {/* ========== 14. Plans ========== */}
      <Section spacing="md" id="plans">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              Plans
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              まずは無料で。気に入ったら、もう一人の自分を育てよう。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              無料で、毎日の日記とダブルのひと言、月の一冊、見返しとバックアップまで使えます。Plusでは、写真と動画を1日5つまで残せて、「まとめて残す」やダブルとのチャットがいつでも使えます。月¥480は、コーヒー1杯ぶんの価格です。
            </p>
            <p className="mt-3 text-xs leading-relaxed text-text-faint md:text-sm">
              広告や滞在時間ではなく、あなたから直接いただく形で運営しています。アプリの利益とあなたの利益の向きを揃えるための選択です。
            </p>
          </div>
          <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
            {/* Free */}
            <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-product">
                Free
              </p>
              <h3 className="mt-2 font-display text-lg font-bold">無料プラン</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold tracking-[-0.03em]">
                  ¥0
                </span>
              </div>
              <p className="mt-3 text-xs text-text-muted">
                日記と、毎日のひと言。月の一冊も
              </p>
              <ul className="mt-6 flex flex-col gap-3 text-sm text-text-muted">
                {freeFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check /> {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Plus */}
            <div className="relative rounded-2xl border-2 border-accent-product bg-surface p-8 shadow-lg">
              <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-accent-product px-4 py-1 text-xs font-bold text-white">
                おすすめ
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-product">
                Subscription
              </p>
              <h3 className="mt-2 font-display text-lg font-bold">Plus</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold tracking-[-0.03em]">
                  ¥480
                </span>
                <span className="text-sm text-text-muted">／ 月（税込）</span>
              </div>
              <div className="mt-2 inline-flex items-center rounded-full bg-accent-product/10 px-2.5 py-1 text-[0.7rem] font-semibold text-accent-product">
                年額¥4,800なら、1か月あたり¥400
              </div>
              <p className="mt-2 text-xs leading-relaxed text-text-muted">
                はじめての方への特典は、時期によって変わります。購入の画面でご確認ください。
              </p>
              <p className="mt-3 text-xs text-text-muted">
                写真と動画を1日5つまで。ダブルとも話せる
              </p>
              <ul className="mt-6 flex flex-col gap-3 text-sm text-text-muted">
                <li className="flex items-start gap-2">
                  <Check /> 無料プランのすべて
                </li>
                {plusFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mx-auto mt-10 flex max-w-2xl flex-col items-center gap-3 text-center text-xs text-text-faint">
            <p>
              課金はApp Store経由のみ。解約は、iPhoneの「設定 ＞ Apple ID ＞ サブスクリプション」からいつでもできます。
            </p>
            <p>
              価格は日本のApp Storeでの税込価格です。最新の価格はApp Storeの表示をご確認ください。
            </p>
            <p>
              回数の上限・支払いの時期・解約と返金は{' '}
              <Link href="/tokushoho/#doublehub" className="underline underline-offset-2">
                特定商取引法に基づく表記
              </Link>
              {' '}をご覧ください。
            </p>
          </div>
        </Container>
      </Section>

      {/* ========== 15. FAQ ========== */}
      <Section spacing="md" surface="alt">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-product">
              FAQ
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,1rem+2vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">
              よくある質問。
            </h2>
          </div>
          <div className="mx-auto mt-10 max-w-3xl divide-y divide-divider overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            {faqs.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-text transition hover:bg-surface-2/60 md:px-6 md:text-base">
                  <span>{f.q}</span>
                  <span
                    aria-hidden
                    className="grid h-6 w-6 flex-shrink-0 place-items-center rounded-full bg-accent-product/10 text-accent-product transition group-open:rotate-45"
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M6 2v8M2 6h8" />
                    </svg>
                  </span>
                </summary>
                <div className="px-5 pb-5 text-sm leading-[1.9] text-text-muted md:px-6 md:text-[0.95rem]">
                  {f.a}
                </div>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      {/* ========== 16. Final CTA ========== */}
      <Section spacing="md">
        <Container width="wide">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-[clamp(1.5rem,1rem+1.5vw,2.25rem)] font-bold leading-[1.25] tracking-[-0.02em]">
              日記は、
              <br />
              写真1枚でいい。
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted md:text-base">
              今日の写真を1枚。気分をワンタップ。まずは無料で、はじめてみてください。
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex transition-transform hover:scale-[1.02]"
                aria-label="App Store で DoubleHub をダウンロード"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={appStoreBadge}
                  alt="App Storeでダウンロード"
                  style={{ height: 44, objectFit: 'contain' }}
                />
              </a>
              <Button asChild size="lg" variant="secondary">
                <Link href="/blog/happiness-noticed-count/">開発者の考えを読む</Link>
              </Button>
            </div>
            <p className="mt-5 text-xs text-text-faint">
              iOS 17.0以上・個人開発（GrowthLab / Naoki）
            </p>
          </div>
        </Container>
      </Section>
      <ContextBand app="doublehub" />
    </div>
  );
}

function ConceptCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h3 className="font-display text-base font-semibold tracking-[-0.01em] md:text-lg">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-[1.8] text-text-muted">{body}</p>
    </article>
  );
}

function Check() {
  return (
    <span
      aria-hidden
      className="mt-[0.25rem] grid h-4 w-4 flex-shrink-0 place-items-center rounded-full bg-accent-product/15"
    >
      <svg
        width="10"
        height="10"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-accent-product"
      >
        <path d="M2.5 6l2.5 2.5 4.5-5" />
      </svg>
    </span>
  );
}
