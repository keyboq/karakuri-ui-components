# カラクリUIの設計と比較調査

[使い方に戻る](../README.ja.md) · [全要素の仕様](reference.md)

## 何を探しているかで分ける

GitHubの公開リポジトリと各プロジェクトの公式ドキュメントを読み、操作の目的、部品の探し方、コードを使うまでの手順を比較しました。以下はこのライブラリで採った設計です。実際の利用率や人気を測った結果ではありません。

| 調べたライブラリ | 注目した点 | カラクリUIでの判断 |
| --- | --- | --- |
| [Material UI](https://github.com/mui/material-ui) の [コンポーネント一覧](https://mui.com/material-ui/all-components/) | 入力、移動、進捗の通知などを目的別に追える | 操作の種類を最初に選ぶ。1回の操作と状態の切り替えを別分類にする |
| [Radix Primitives](https://github.com/radix-ui/primitives) の [Tabs](https://www.radix-ui.com/primitives/docs/components/tabs) | 選ぶ部分と内容を分けて組み立てる | タブ内の文章やリンクを設置する人がスロットに書けるようにする |
| [shadcn/ui](https://github.com/shadcn-ui/ui) の [部品一覧](https://ui.shadcn.com/docs/components) | どの部品があるかを一般的なUIの名称で探せる | 「ラジオボタン」「スライダー」などの名前と見本を一緒に見せる。HTMLをその場で書き出せるようにする |
| [daisyUI](https://github.com/saadeghi/daisyui) の [Rating](https://daisyui.com/components/rating/) | 同じ評価操作で印の形を変えられる | 歯車と宝石のどちらでも同じ5段階を選べる。選択値を数字でも示す |
| [Flowbite](https://github.com/themesberg/flowbite) の [Buttons](https://flowbite.com/docs/components/buttons/) | ボタンの文言や状態を実例で確認できる | 表示名を編集できるようにし、押されたことと処理の成否を分ける |
| [React95](https://github.com/React95/React95) | 一つの視覚テーマで部品を揃える | 真鍮や木の外枠、軸、歯、目盛りの見え方をシリーズで揃える |
| [Shoelace の Switch](https://shoelace.style/components/switch) | カスタム要素に状態とフォーム用の属性を持たせる | 単体のタグを置き、`checked` と `name` で設定を扱えるようにする |

## 何が動くと、何がわかるか

分類を表す名前と、見た目や物語の名前は分けました。たとえば「スイッチ → トグル → 童話」で物語のある左右スイッチを選べます。「蜂」「歯車」などの語が見当たらない場合は、検索欄を空にして種類からたどれます。英語と日本語の作品名を同じ検索欄で検索できます。

| 目的 | 使う部品 | 選んだ理由 |
| --- | --- | --- |
| 設定を入れる、切る | トグル、レバー、ロッカー、ロータリー、引き鎖 | 操作後の位置とON/OFFが残る。トグルは丸いつまみが必ず左右を移動する |
| 一度だけ実行する | 押しボタン | 押して戻る。撮影の絞りや封筒の送り込みは押した合図にする |
| 進み具合を見る | ローディング | 歯車の組立、列車、針を進捗に結びつける。総量が不明なときは割合を出さない |
| 任意の項目を選ぶ | チェックボックス | 旗や留め具とチェック印で選択を示す |
| 三つから一つ選ぶ | ラジオボタン | 押し込むキーと回転つまみで一つの位置を示す |
| 量を調整する | スライダー | レールや円弧上の位置と数値を対応させる |
| 数を増減する | ステッパー | 一押しで一刻み。端では進めない側を無効にする |
| 同じ場所で内容を変える | タブ | 選んだキーに歯車や表示が移る |
| 前後のページへ進む | ページ送り | 数字と現在位置を見せる。遷移するページは設置先で決める |
| 5段階で評価する | 評価 | 同じ形を横に並べ、選んだ数を位置と数字で示す |
| 説明を出し入れする | 開閉パネル | 留め具やちょうつがいが動く方向と、開いた状態を対応させる |

## 操作の基準と検査

- スイッチとチェックボックスでは、見た目だけでなく、状態が読み取れることを確認します。[W3C Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)・[Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/)
- 選択や数値操作は、矢印キーで使える標準のラジオボタンや範囲入力を利用します。[Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)・[評価の例](https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/)・[Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
- タブで矢印、Home、Endを試し、現在のタブと表示パネルを確認します。ページ送りには現在ページ、開閉には開閉状態を付けます。[Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)・[Pagination](https://mui.com/material-ui/react-pagination/)・[Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
- フォームの送信値・未選択時の扱い・リセットを部品ごとに確認します。自動コピーが使えなければ手動で選択できる欄を出します。[MDN フォームへの値の設定](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/setFormValue)・[MDN クリップボードへの書き込み](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)

上記は設計の基準です。支援技術や端末ごとの操作性は、導入先の文脈で追加確認が必要です。

## 次に試す候補

1. **カード選択**。複数の札を扇形に送り、選んだ1枚だけが手前に出る仕組み。「コレドコ？」のカードや「カラクリ図鑑」の部品に向いています。選択前後で札の順番とフォーカスを保つことを優先します。
2. **セレクトメニュー**。目盛りの付いた回転胴から1項目を選びます。長い選択肢、文字入力検索、閉じた際のフォーカス復帰を確認してから採用します。
3. **完了・エラー通知**。旗を上げる動作に、設置先から受け取った結果を表示します。色だけで区別せず、後から読み返せるようにします。

追加の候補は未収録です。動く前に用途がわかり、低速でも部品のつながりが自然で、操作の結果を読み取れるものを優先します。
