# Karakuri UI

[KEYBOQ](https://keyboq.com/) が作る、Webで動く小さなからくり。

[English](README.md) · [仕様と組み込み例](docs/reference.md) · [MITライセンス](LICENSE)

![歯車が組み上がり、小鳥が羽を広げ、機関車が橋を渡り、時計の針が動き出す4種類のローディング](docs/loader.gif)

ファイルの読み込みが進むにつれて、歯車が一枚ずつ軸にはまります。最後の歯車がそろうと、5枚が一緒に回ります。ページで起きていることに合わせて動かせる、HTMLの部品集です。

**ローディング4種類、スイッチ12種類、プッシュボタン2種類。** それぞれ5種類の素材から選べます。専用フレームワークも外部の画像配信サービスも不要です。

## まずは触ってみる

1. リポジトリをZIPで保存して展開し、[index.html](index.html) をブラウザで開きます。
2. 素材を選び、スライダーを動かしたり、スイッチを押したりしてみてください。待ち時間が読めないときの動きは「進捗不明」で確認できます。
3. 各作品の「HTML」から、表示名や初期値を設定します。「ひとつのHTML」は画像とスクリプトを含めてコピーできます。「ファイルを分ける」は必要な画像と共通スクリプトをZIPで保存できます。

ソースをダウンロードして直接開く場合、表示と操作はそのまま試せます。オフラインでもHTMLを書き出すには、Node.js 20以降で一度だけ `node build.mjs --portable` を実行してください。Webサーバーに置く場合は、この準備は不要です。

![外枠から展開するゴールドのギアタウンとウォールナットの水車小屋](docs/switch.gif)

## ページに設置する

[karakuri.js](karakuri.js) と [assets](assets/) をページと同じ場所に置き、スクリプトを1回だけ読み込みます。15件中9件が完了したときの例です。

```html
<script src="./karakuri.js" defer></script>
<karakuri-loader scene="factory" theme="gold" label="画像を準備中"
  complete-label="完了" value="9" max="15"></karakuri-loader>
```

読み込みが進むたびに `document.querySelector('karakuri-loader').value` を更新します。全体量がわからない場合は `value` を省くと、パーセントを表示せずに動き続けます。

[歯車の見本帳](examples/connected.html) では、画像が1枚読み込めるごとに進捗が1つ増えます。スイッチでページを夜間表示に切り替えられます。

```html
<karakuri-stage scene="town">
  <karakuri-switch type="rack" theme="walnut" label="夜間表示"></karakuri-switch>
</karakuri-stage>
<script>
  document.querySelector('karakuri-switch').addEventListener('change', event => {
    document.body.classList.toggle('night', event.target.checked)
  })
</script>
```

上の例では、夜間表示用のスタイルを `.night` に指定します。スイッチ単体を使うときは `karakuri-stage` を外してください。途中で押し戻しても、つまみと周囲の部品が同じ位置から逆向きに動きます。

![カメラの絞りと、封蝋を押した手紙を送り出すローラー](docs/button.gif)

```html
<karakuri-button scene="letter" theme="copper" label="送信する"></karakuri-button>
```

ボタンは押した瞬間に反応します。実際の送信や撮影は設置先で `click` に接続してください。処理結果は別途、成功または失敗を確認してから表示してください。

## 収録内容

| 種類 | 内容 |
| --- | --- |
| ローディング | 歯車工場、ゼンマイ仕掛け、小さな機関車、時計職人 |
| スイッチ | ギアタウン、月を追う汽車、森の水車小屋、時を告げる青い鳥、夕映えの風車、灯台の帰り道、夕空の飛行船、花時計の庭、夜の遊園地、星を巻く天球儀 |
| シンプルなスイッチ | ラックと歯車、木のつまみ |
| プッシュボタン | 小さな暗箱、封蝋のポスト |
| 素材 | ゴールド（金）、シルバー（銀）、コッパー（銅）、メープル（明るい木）、ウォールナット（濃い木） |

## ライセンス

Copyright © 2026 KEYBOQ. KEYBOQが権利を持つ範囲で、コンポーネントと同梱画像を [MITライセンス](LICENSE) で提供します。個人利用、商用利用、改変、再配布が可能です。コピーまたは主要部分を配布する際は著作権表示とライセンス本文を残してください。サイトの画面上にクレジットリンクを置く必要はありません。

素材制作にはChatGPT Imageを利用しています。ギャラリーのフォントZen Maru Gothicには [SIL Open Font License](gallery/OFL.txt) が適用されます。書き出した部品にはギャラリー用フォントやKEYBOQのロゴは含まれません。詳しくは[素材と権利表示](docs/credits.md)をご覧ください。
