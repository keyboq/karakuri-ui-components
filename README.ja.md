# カラクリUI

**スイッチを押すと、歯車が回り、小さな物語が動き出す。[KEYBOQ](https://keyboq.com/) のWebコンポーネント集です。**

**[部品を試す](https://keyboq.com/products/karakuri-ui/)** · **[からくり小劇場で遊ぶ](https://keyboq.com/products/karakuri-ui/examples/theatre.html?scene=bridge)** · [English](README.md) · [仕様と使用例](docs/reference.md) · [設計の背景](docs/research.ja.md) · [MITライセンス](LICENSE)

[![カメがひれを動かす浦島太郎と、オオカミの前を歩く赤ずきん。どちらも背景なしの動作見本です。](docs/automata.gif)](https://keyboq.com/products/karakuri-ui/#demo=turtle&checked=1&background=clear)

赤ずきんが森を通ると、木の陰からオオカミが顔を出します。つまみを途中で押し戻すと、人形も歯車も、その位置から引き返します。つまみが端に着くと、物語の動きも止まります。

**21分類・200種類・5素材**。シンプルな部品100種類、ギアタウンなどのオリジナルの物語72種類、童話・昔話22種類、神話・伝説6種類を収録しています。HTMLで使えて、フレームワークや外部の画像サービスは必要ありません。

## 0.6.0の新着20点

[![扇に寄る蝶、金魚すくい、竹のししおどし、雪だるまの組み立て](docs/seasons.webp)](https://keyboq.com/products/karakuri-ui/?style=new)

春は扇が開き、夏は金魚が一匹すくい上げられます。秋は青いしずくで竹が傾き、冬は雪だるまの頭がマフラーの上に収まります。

- 四季のトグル、押しボタン、ローディングを各4点追加しました。
- **画像比較**では、仕切りを動かしてお手元の写真を見比べられます。
- **範囲の選択**では、二つのつまみで寸法や価格の下限と上限を指定できます。

[新着20点を試す](https://keyboq.com/products/karakuri-ui/?style=new) · [使い方とサンプル](docs/seasons.md) · [オフライン版を入手](https://github.com/keyboq/karakuri-ui-components/releases/latest)

## これまでの作品から

[![茶運び人形、猫と毛糸、笠地蔵、蒸気船](docs/workshop.webp)](docs/workshop.md)

[0.5.0で加わった60点](docs/workshop.md)には、笠地蔵や舌切りすずめ、茶運び人形のほか、計器や入力欄もあります。

![深海の探査艇、鶴の恩返し、おやゆび姫、朝焼けの飛行場が一斉に動く様子](docs/clockwork.webp)

歯車を転がすと鶴が布を織り、鍛冶屋の金づちが鉄を打ちます。封蝋を押すボタン、七つの提灯が波打つ読み込み表示、[検索や日時の入力、再生ボタン、計器の使い方](docs/reference.md#instruments-and-pickers)も追加しました。カメラの絞りや、ピンが一周すると星形の車が6分の1回転するゼネバ機構も動かせます。

## 歯車で動く28の演目

[![分福茶釜、ペガサスの泉、花咲かじいさん、七夕の橋の動作見本](docs/legends.gif)](https://keyboq.com/products/karakuri-ui/examples/theatre.html?scene=kettle)

[童話・昔話](https://keyboq.com/products/karakuri-ui/?style=tale) や [神話・伝説](https://keyboq.com/products/karakuri-ui/?style=myth) で気になる部品を見つけたら「小劇場で見る」を開いてください。素材と動く時間を選び、歯車がどこにつながっているかをゆっくり見られます。「この設定で使う」から選んだ状態のままHTMLを書き出せます。[4演目の動作見本](docs/stories.gif) と [全演目と参考資料](docs/sources.md) もご覧ください。

## 手元で試す

[リリースページ](https://github.com/keyboq/karakuri-ui-components/releases/latest) で、`Karakuri-UI-0.6.0.html` を選ぶと一覧を、`Karakuri-Studio-0.6.0.html` を選ぶと「からくり映写室」を開けます。映写室は物語が動く64点のトグルを、コマ送り、逆再生、速度変更でじっくり見られるHTMLです。ソースからは `npm run studio` で作れます。

HTML一つで持ち運ぶには、ソースのルートでNode.js 20以降を使って `node tools/onefile.mjs` を実行します。`preview/Karakuri-UI.html` を開くと新着20点が並びます。「すべて」で全200点に戻れます。小劇場、素材の変更、HTMLの書き出しはオフラインでも使えます。

[リリースページ](https://github.com/keyboq/karakuri-ui-components/releases/latest) の「Karakuri-UI」で始まるZIPを展開し、`index.html` をブラウザで開いてください。インストール不要で、オフラインでもHTMLを書き出せます。

ソースコードから動かす場合は、次の手順で始められます。

1. GitHubの「Code」からZIPをダウンロードして展開します。
2. 展開したフォルダーで `node tools/serve.mjs` を実行し、表示されたURLを開きます。Node.js 20以降を使います。`npm install` は不要です。
3. 種類や動きで絞り込み、好きな部品を押してみてください。ゴールド、シルバー、コッパー、メープル、ウォールナットを切り替えられます。

| やりたいこと | 選ぶ項目 |
| --- | --- |
| 一つだけ別のタブで開く | カードの「試す」 |
| アドレスバーに貼る | 「HTML」→「見本のURLをコピー」 |
| 自分のサイトに置く | 「HTML」→「HTMLをコピー」。スクリプトが使えるページの `<body>` 内に貼ります |
| 完成した見本を持ち運ぶ | 「HTMLを保存」。保存したファイルをブラウザで開きます |
| JSと画像を分けて設置する | 「設定とコード」→「ファイルを分ける」→「ZIPを保存」。展開して使います |

ローカルサーバーのURLは、起動中の同じ端末で使えます。GitHubから取得したソースの [index.html](index.html) を直接開いても閲覧できます。ファイルを直接開いて書き出す場合は、先に `node build.mjs --portable` を一度実行してください。

「使い方」にある [からくり小劇場](examples/theatre.html) では、動く時間を長くして歯車と人形の連動を見られます。[歯車の見本帳](examples/connected.html) は、実際に画像を1枚読み込むごとに、進捗が一つ進みます。どちらも展開したフォルダー内で開けます。

## 1個のスイッチを置く

ページと同じ場所に [karakuri.js](karakuri.js) と [assets](assets/) フォルダーを置きます。スクリプトの読み込みはページに一度で十分です。

```html
<script src="./karakuri.js" defer></script>
<karakuri-stage scene="riding" transparent style="max-width: 28rem; border-radius: 16px">
  <karakuri-switch type="rack" theme="maple" label="物語を表示"
    duration="1500"></karakuri-switch>
</karakuri-stage>
<p id="story" hidden>赤ずきんがおばあさんの家に着きました。</p>
<script>
  const wheel = document.querySelector('karakuri-switch')
  wheel.addEventListener('change', () => {
    document.getElementById('story').hidden = !wheel.checked
  })
</script>
```

全200種類とも、初期設定は「背景なし」です。トグルの枠やつまみ、枠の内側はそのままで、周囲に設置先の背景が透けて見えます。背景の絵や台紙も一緒に使うには「背景あり」を選びます。古いHTMLはもう一度書き出すと、新しい動きに切り替わります。

自分でタグを書く場合は、上の例のように `karakuri-stage` または `karakuri-loader` に `transparent` を付けます。省略すると従来の背景が出ます。

`karakuri-stage` を外すと、スイッチだけを使えます。`duration="1500"` は片道1.5秒です。端末で動きを減らす設定を選んだ人には、すぐに切り替わります。

![真鍮のギアタウンと、ウォールナットの花時計の庭。ハチが右へ飛ぶ](docs/switch.gif)

## 収録内容

| 分類 | 種類 | 例 |
| --- | ---: | --- |
| [スイッチ](https://keyboq.com/products/karakuri-ui/?kind=switch) | 72 | 左右に動くトグル68種類と、レバーなど4種類 |
| [押しボタン](https://keyboq.com/products/karakuri-ui/?kind=button) | 20 | つづらの宝物、蝶のカード印刷 |
| [ローディング](https://keyboq.com/products/karakuri-ui/?kind=loader) | 20 | 夜の観覧車、外輪船の機関室 |
| [チェックボックス](https://keyboq.com/products/karakuri-ui/?kind=check) | 6 | 両開きの留め金、丸窓のチェック |
| [ラジオボタン](https://keyboq.com/products/karakuri-ui/?kind=choice) | 6 | 三方の指針、三つの押し棒 |
| [画像比較](https://keyboq.com/products/karakuri-ui/?kind=compare) | 4 | 金属の仕上げ見本、季節の窓 |
| [範囲の選択](https://keyboq.com/products/karakuri-ui/?kind=range) | 4 | 二つの測定爪、糸巻きの幅 |
| [スライダー](https://keyboq.com/products/karakuri-ui/?kind=slider) | 6 | クランクとピストン、伸びる望遠鏡 |
| [ステッパー](https://keyboq.com/products/karakuri-ui/?kind=stepper) | 6 | 爪車の送り、円板を重ねる |
| [メーター](https://keyboq.com/products/karakuri-ui/?kind=meter) | 5 | 飛行船の高度計、滑車のメーター |
| [カウンター](https://keyboq.com/products/karakuri-ui/?kind=counter) | 5 | 五連の指針、ピンの数え板 |
| [プルダウン](https://keyboq.com/products/karakuri-ui/?kind=select) | 5 | 切り替え線路、昇降窓の選択盤 |
| [検索欄](https://keyboq.com/products/karakuri-ui/?kind=search) | 4 | 回転アンテナの検索欄、活字の検索欄 |
| [再生・一時停止](https://keyboq.com/products/karakuri-ui/?kind=playback) | 5 | はずみ車の再生ボタン、拍子を刻む振り子 |
| [色の選択](https://keyboq.com/products/karakuri-ui/?kind=color) | 4 | 色の小瓶、万華鏡の色見本 |
| [日付の選択](https://keyboq.com/products/karakuri-ui/?kind=date) | 4 | 曜日の回転盤、十二か月の暦 |
| [時刻の選択](https://keyboq.com/products/karakuri-ui/?kind=time) | 4 | 一日の文字盤、時と分の送り棒 |
| [タブ](https://keyboq.com/products/karakuri-ui/?kind=tabs) | 4 | 天井レールのタブ、引き上げ式のタブ |
| [ページ送り](https://keyboq.com/products/karakuri-ui/?kind=pager) | 4 | フィルム送り、道しるべのページ送り |
| [評価](https://keyboq.com/products/karakuri-ui/?kind=rating) | 6 | 裏返る星、五つの宝玉 |
| [開閉パネル](https://keyboq.com/products/karakuri-ui/?kind=disclosure) | 6 | 扇の見出し、道具箱の引き出し |

![素材を変えた12種類の小さな操作部品](docs/controls.webp)

入力中は `input`、値が決まったときは `change` で受け取ります。対応する部品に `name` を指定すると、フォームに値を送れます。詳しくは[種類ごとの設定と操作](docs/reference.md)をご覧ください。

## 読み込みと押しボタン

![歯車が組み上がり、鳥が羽を広げ、汽車が橋を渡り、時計が完成するローディング表示](docs/loader.gif)

```html
<karakuri-loader scene="factory" theme="gold" label="画像を準備中"
  complete-label="完了" value="9" max="15"></karakuri-loader>
<karakuri-button scene="letter" theme="copper" label="送信する"></karakuri-button>
```

処理が進むたびに `document.querySelector('karakuri-loader').value` を更新します。処理の総量が不明な場合は `value` を省くと、パーセントを表示せずに動きます。押しボタンは `click` で実際の処理につなぎます。送信の成否などは設置先で確認してください。

![カメラの絞りと手紙を送り込むローラー](docs/button.gif)

## ライセンス

Copyright © 2026 KEYBOQ. KEYBOQが権利を持つ範囲で、コンポーネントと同梱画像を [MITライセンス](LICENSE) で提供します。個人利用、商用利用、改変、再配布が可能です。コピーまたは主要部分を配布する場合は著作権表示と許諾文を残してください。画面上のクレジットリンクは任意です。

素材制作にはChatGPT Imageを利用しています。ギャラリーのフォントには [SIL Open Font License](gallery/OFL.txt) が適用されます。書き出した部品にはギャラリー用フォントやKEYBOQのロゴは含まれません。[素材と権利表示](docs/credits.md)もご覧ください。
