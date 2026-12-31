# カラクリUI

**スイッチを押すと、歯車が回り、小さな物語が動き出す。[KEYBOQ](https://keyboq.com/) のWebコンポーネント集です。**

**[部品を試す](https://keyboq.com/products/karakuri-ui/)** · **[からくり小劇場で遊ぶ](https://keyboq.com/products/karakuri-ui/examples/theatre.html?scene=bridge)** · [English](README.md) · [仕様と使用例](docs/reference.md) · [設計の背景](docs/research.ja.md) · [MITライセンス](LICENSE)

[![カメがひれを動かす浦島太郎と、オオカミの前を歩く赤ずきん。どちらも背景なしの動作見本です。](docs/automata.gif)](https://keyboq.com/products/karakuri-ui/#demo=turtle&checked=1&background=clear)

赤ずきんが森を通ると、木の陰からオオカミが顔を出します。つまみを途中で押し戻すと、人形も歯車も、その位置から引き返します。つまみが端に着くと、物語の動きも止まります。

**19分類・120種類・5素材**。シンプルな部品60種類、ギアタウンなどのオリジナルの物語36種類、童話・昔話18種類、神話・伝説6種類を収録しています。HTMLで使えて、フレームワークや外部の画像サービスは必要ありません。

## 0.4.0で追加した60種類

![深海の探査艇、鶴の恩返し、おやゆび姫、朝焼けの飛行場が一斉に動く様子](docs/clockwork.webp)

歯車を転がすと鶴が布を織り、鍛冶屋の金づちが鉄を打ちます。封蝋を押すボタン、七つの提灯が波打つ読み込み表示、[検索や日時の入力、再生ボタン、計器の使い方](docs/reference.md#instruments-and-pickers)も追加しました。カメラの絞りや、ピンが一周すると星形の車が6分の1回転するゼネバ機構も動かせます。一覧の「新着」で追加分だけを試せます。

## 歯車で動く24の演目

[![分福茶釜、ペガサスの泉、花咲かじいさん、七夕の橋の動作見本](docs/legends.gif)](https://keyboq.com/products/karakuri-ui/examples/theatre.html?scene=kettle)

[童話・昔話](https://keyboq.com/products/karakuri-ui/?style=tale) や [神話・伝説](https://keyboq.com/products/karakuri-ui/?style=myth) で気になる部品を見つけたら「小劇場で見る」を開いてください。素材と動く時間を選び、歯車がどこにつながっているかをゆっくり見られます。「この設定で使う」から選んだ状態のままHTMLを書き出せます。[4演目の動作見本](docs/stories.gif) と [全演目と参考資料](docs/sources.md) もご覧ください。

## 手元で試す

HTML一つで持ち運ぶには、ソースのルートでNode.js 20以降を使って `node tools/onefile.mjs` を実行します。`preview/Karakuri-UI.html` を開くと新着60点が並びます。「すべて」で全120点に戻れます。小劇場、素材の変更、HTMLの書き出しはオフラインでも使えます。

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

全120種類とも、初期設定は「背景なし」です。トグルの枠やつまみ、枠の内側はそのままで、周囲に設置先の背景が透けて見えます。背景の絵や台紙も一緒に使うには「背景あり」を選びます。古いHTMLはもう一度書き出すと、新しい動きに切り替わります。

自分でタグを書く場合は、上の例のように `karakuri-stage` または `karakuri-loader` に `transparent` を付けます。省略すると従来の背景が出ます。

`karakuri-stage` を外すと、スイッチだけを使えます。`duration="1500"` は片道1.5秒です。端末で動きを減らす設定を選んだ人には、すぐに切り替わります。

![真鍮のギアタウンと、ウォールナットの花時計の庭。ハチが右へ飛ぶ](docs/switch.gif)

## 収録内容

| 種類 | 数 | 選べる部品 |
| --- | ---: | --- |
| スイッチ | 34 | 左右に動くトグル30種類、レバー、ロッカー、ロータリー、引き鎖 |
| 押しボタン | 4 | 押し込み、巻き上げ、カメラの絞り、手紙の送り込み |
| ローディング | 6 | 歯車工場、ゼンマイの鳥、機関車、時計、二つの歯車、針のメーター |
| チェックボックス | 2 | 留め具、旗 |
| ラジオボタン | 2 | 三つの押しボタン、回転つまみ |
| スライダー | 2 | 直線、ダイヤル |
| ステッパー | 2 | 数字のドラム、歯車の送り |
| タブ | 2 | レール、鍵盤 |
| ページ送り | 2 | 歯車、ページ番号 |
| 評価 | 2 | 歯車、宝石 |
| 開閉パネル | 2 | 留め具、ちょうつがい |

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
