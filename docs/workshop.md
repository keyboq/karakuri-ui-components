# Karakuri UI 0.5.0 · 新作60点

[新着をまとめて試す](https://keyboq.com/products/karakuri-ui/?style=new) · [Browse in English](https://keyboq.com/products/karakuri-ui/?lang=en&style=new) · [API reference](reference.md) · [MIT license](../LICENSE)

作品名から、動く部品とHTMLを確認できます。色や背景を選ぶには「色を選ぶ・HTMLを取得」を開きます。
Open any design to try its controls and read the HTML. Select **Choose a finish and get HTML** to change the material or background.

![茶運び人形、猫と毛糸玉、笠地蔵、蒸気船の動作見本](workshop.webp)

### 操作例 · Example

```html
<script defer src="./karakuri.js"></script>
<karakuri-stage scene="tea" transparent>
  <karakuri-switch type="rack" theme="gold" label="Serve tea" name="tea"></karakuri-switch>
</karakuri-stage>
```

自分で設置するときは、配布ファイルの `karakuri.js` と `assets/` を同じ場所に置きます。画像を含めて1つのHTMLにしたい場合は、ギャラリーの「HTML」を使えます。

Keep `karakuri.js` and the `assets/` folder side by side. To embed without separate files, choose **HTML** in the gallery and copy the self-contained snippet.

## スイッチ · Switches

`karakuri-stage` · 16

| scene | 日本語 | English |
| --- | --- | --- |
| `tea` | [茶運び人形](https://keyboq.com/products/karakuri-ui/components/tea/) <br>歯車が歯ざおを送ると、人形がお盆の茶碗を盆栽のそばまで運びます。 | [Tea-Serving Doll](https://keyboq.com/products/karakuri-ui/components/tea/en/) <br>A rack and pinion carries a doll and a tea bowl towards a miniature pine. |
| `cat` | [猫と毛糸玉](https://keyboq.com/products/karakuri-ui/components/cat/) <br>連結棒が前足を動かすと、赤い毛糸玉がころころと転がります。 | [Cat and Yarn](https://keyboq.com/products/karakuri-ui/components/cat/en/) <br>A connecting rod swings the cat’s paw and a red ball of yarn rolls away. |
| `hats` | [笠地蔵](https://keyboq.com/products/karakuri-ui/components/hats/) <br>雪の中を歩く笠売りの前で、お地蔵さまの頭に一つずつ笠が下ります。 | [Hats for the Jizō](https://keyboq.com/products/karakuri-ui/components/hats/en/) <br>A hat seller arrives in the snow. Straw hats settle on the three statues, one by one. |
| `steam` | [川を渡る蒸気船](https://keyboq.com/products/karakuri-ui/components/steam/) <br>歯車と水車を一本の棒でつなぎ、赤い羽根で波をかきます。 | [Paddle Steamer](https://keyboq.com/products/karakuri-ui/components/steam/en/) <br>A rod links the drive wheel to the red paddles of a river steamer. |
| `treasure` | [舌切りすずめ](https://keyboq.com/products/karakuri-ui/components/treasure/) <br>すずめが羽ばたくと、小さなつづらのふたが開いて宝がこぼれそうになります。 | [The Sparrow’s Gift](https://keyboq.com/products/karakuri-ui/components/treasure/en/) <br>A sparrow flaps its wing and a little wicker basket opens to reveal a heap of gold. |
| `ink` | [蝶の印刷機](https://keyboq.com/products/karakuri-ui/components/ink/) <br>押し板が下りて戻ると、赤い蝶を刷ったカードが右に出てきます。 | [Butterfly Press](https://keyboq.com/products/karakuri-ui/components/ink/en/) <br>A crank lowers the platen. As it lifts, a card printed with a red butterfly slides out. |
| `alpine` | [雪山のロープウェイ](https://keyboq.com/products/karakuri-ui/components/alpine/) <br>二つの滑車にかけたロープが、赤いゴンドラを山小屋まで運びます。 | [Alpine Cable Car](https://keyboq.com/products/karakuri-ui/components/alpine/en/) <br>A loop of cable carries a red gondola towards a chalet in the snow. |
| `coffee` | [朝のコーヒーミル](https://keyboq.com/products/karakuri-ui/components/coffee/) <br>ハンドルが豆をひく間に、カップを載せた台がすっと前に出ます。 | [Morning Coffee Mill](https://keyboq.com/products/karakuri-ui/components/coffee/en/) <br>Beans tumble towards the hand mill as a coffee cup slides out on a tray. |
| `north` | [北風と太陽](https://keyboq.com/products/karakuri-ui/components/north/) <br>風に耐えた旅人が、太陽の光を浴びて緑の上着を脱ぎます。 | [The North Wind and the Sun](https://keyboq.com/products/karakuri-ui/components/north/en/) <br>The traveller keeps his cloak on in the wind, then takes it off as the sun rises. |
| `ice` | [氷上のペンギン](https://keyboq.com/products/karakuri-ui/components/ice/) <br>台車のクランクで羽を振りながら、ペンギンが氷の門を通り抜けます。 | [Penguin on Ice](https://keyboq.com/products/karakuri-ui/components/ice/en/) <br>A crank on the carriage waves a flipper as a penguin skates past an arch of ice. |
| `roundabout` | [木馬と海の馬](https://keyboq.com/products/karakuri-ui/components/roundabout/) <br>向かい合わせのクランクが、木馬とタツノオトシゴを交互に持ち上げます。 | [Carousel Duet](https://keyboq.com/products/karakuri-ui/components/roundabout/en/) <br>Opposing crank pins take turns lifting a carousel horse and a seahorse. |
| `axes` | [金の斧、銀の斧](https://keyboq.com/products/karakuri-ui/components/axes/) <br>水辺で斧が順番に入れ替わります。木こりが選ぶのは使い慣れた鉄の斧です。 | [The Honest Woodcutter](https://keyboq.com/products/karakuri-ui/components/axes/en/) <br>A wheel presents three axes by the water. The woodcutter chooses his familiar iron axe. |
| `blimp` | [飛行船の出発](https://keyboq.com/products/karakuri-ui/components/blimp/) <br>後ろのプロペラを回しながら、飛行船が塔を離れて雲の高さまで上がります。 | [Airship Departure](https://keyboq.com/products/karakuri-ui/components/blimp/en/) <br>A turning propeller sends an airship away from its mooring mast and up towards the clouds. |
| `woodpecker` | [森のキツツキ](https://keyboq.com/products/karakuri-ui/components/woodpecker/) <br>車輪の回転が首の振りに変わり、キツツキが幹をたたきます。 | [Woodpecker](https://keyboq.com/products/karakuri-ui/components/woodpecker/en/) <br>A four-bar linkage turns a wheel’s rotation into a woodpecker’s tapping motion. |
| `hoist` | [港の巻き上げ機](https://keyboq.com/products/karakuri-ui/components/hoist/) <br>ドラムがロープを巻き取った分だけ、滑車の下の木箱が持ち上がります。 | [Harbour Crane](https://keyboq.com/products/karakuri-ui/components/hoist/en/) <br>A hoist lifts a crate by the length of rope wound onto its drum. |
| `cinema` | [小さな映写室](https://keyboq.com/products/karakuri-ui/components/cinema/) <br>二つのリールが回ると、スクリーンの中を小さな馬が駆け抜けます。 | [Pocket Cinema](https://keyboq.com/products/karakuri-ui/components/cinema/en/) <br>Two reels turn in step as a tiny horse gallops across the screen. |

## 押しボタン · Buttons

`karakuri-button` · 6

| scene | 日本語 | English |
| --- | --- | --- |
| `gift` | [つづらの宝物](https://keyboq.com/products/karakuri-ui/components/gift/) <br>ふたが跳ね上がり、かごの中の宝がきらりと光ります。 | [Treasure Basket](https://keyboq.com/products/karakuri-ui/components/gift/en/) <br>The lid swings up and the treasure inside catches the light. |
| `imprint` | [蝶のカード印刷](https://keyboq.com/products/karakuri-ui/components/imprint/) <br>印を押すと赤い蝶のカードが手前の窓からせり上がります。 | [Card Printer](https://keyboq.com/products/karakuri-ui/components/imprint/en/) <br>A press stamps a card. A red butterfly rises into the display window. |
| `pounce` | [猫のひと押し](https://keyboq.com/products/karakuri-ui/components/pounce/) <br>前足を振って赤い毛糸玉を打つと、毛糸玉が転がって戻ります。 | [Playful Paw](https://keyboq.com/products/karakuri-ui/components/pounce/en/) <br>A hinged paw bats a ball of yarn across the rail and back. |
| `sunrise` | [雲から出る太陽](https://keyboq.com/products/karakuri-ui/components/sunrise/) <br>左右の雲が分かれると、奥から太陽が顔を出します。 | [Sunrise](https://keyboq.com/products/karakuri-ui/components/sunrise/en/) <br>Two clouds slide apart to reveal a little golden sun. |
| `screening` | [試写のリール](https://keyboq.com/products/karakuri-ui/components/screening/) <br>フィルムでつながった二つのリールが同じ速さで回ります。 | [Film Reels](https://keyboq.com/products/karakuri-ui/components/screening/en/) <br>A loop of film turns a pair of reels at the same speed. |
| `liftbox` | [小さな荷上げ機](https://keyboq.com/products/karakuri-ui/components/liftbox/) <br>ロープを巻き取って木箱を持ち上げ、そっと元の高さに戻します。 | [Parcel Lift](https://keyboq.com/products/karakuri-ui/components/liftbox/en/) <br>A small drum winds in the rope, lifts a crate and lowers it gently. |

## ローディング · Loaders

`karakuri-loader` · 6

| scene | 日本語 | English |
| --- | --- | --- |
| `ferris` | [夜の観覧車](https://keyboq.com/products/karakuri-ui/components/ferris/) <br>八つのゴンドラは下を向いたまま、進み具合に合わせて明かりがともります。 | [Fairground Wheel](https://keyboq.com/products/karakuri-ui/components/ferris/en/) <br>Eight cabins hang upright from a belt-driven wheel, lighting up as the work advances. |
| `regatta` | [外輪船の機関室](https://keyboq.com/products/karakuri-ui/components/regatta/) <br>軸を結ぶ棒が平行を保ちながら回り、波の中で外輪が水をかきます。 | [Paddle Engine](https://keyboq.com/products/karakuri-ui/components/regatta/en/) <br>A coupling rod stays parallel to itself as it drives a paddle wheel over rolling waves. |
| `filmstrip` | [フィルムの行進](https://keyboq.com/products/karakuri-ui/components/filmstrip/) <br>二つのリールがフィルムを巻き送り、動物たちが中央の窓を順番に通ります。 | [Film Parade](https://keyboq.com/products/karakuri-ui/components/filmstrip/en/) <br>Two reels feed a film strip. Each animal takes a turn in the centre of the frame. |
| `chimes` | [三つの鐘](https://keyboq.com/products/karakuri-ui/components/chimes/) <br>一列に並んだ五つの歯車で、三つの鐘が少しずつずれて揺れます。音は出ません。 | [Bell Foundry](https://keyboq.com/products/karakuri-ui/components/chimes/en/) <br>Five meshed gears swing three bells in sequence. The mechanism is silent. |
| `freight` | [荷揚げの進み具合](https://keyboq.com/products/karakuri-ui/components/freight/) <br>読み込みが進んだ分だけ、木箱が下の台から上の滑車に近づきます。 | [Cargo Hoist](https://keyboq.com/products/karakuri-ui/components/freight/en/) <br>A crate rises towards the top pulley in proportion to the work completed. |
| `roastery` | [豆を運ぶ焙煎所](https://keyboq.com/products/karakuri-ui/components/roastery/) <br>ベルトが豆をミルに運び、最後にコーヒーカップが手前に出ます。 | [Coffee Conveyor](https://keyboq.com/products/karakuri-ui/components/roastery/en/) <br>A conveyor feeds the coffee mill. When the work is done, a cup slides out. |

## チェックボックス · Checkboxes

`karakuri-check` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `clasp` | [両開きの留め金](https://keyboq.com/products/karakuri-ui/components/clasp/) <br>左右のつめがかみ合い、中央にチェックが入ります。 | [Twin Catches](https://keyboq.com/products/karakuri-ui/components/clasp/en/) <br>Two catches slide into the centre and lock around a check mark. |
| `porthole` | [丸窓のチェック](https://keyboq.com/products/karakuri-ui/components/porthole/) <br>片側のねじを軸にふたが開き、奥にチェックが現れます。 | [Porthole Check](https://keyboq.com/products/karakuri-ui/components/porthole/en/) <br>The cover swings away on a hinge to reveal a check mark. |

## ラジオボタン · Radio groups

`karakuri-choice` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `compass` | [三方の指針](https://keyboq.com/products/karakuri-ui/components/compass/) <br>つまみの針が選んだ方向を指し、該当する文字が点灯します。 | [Three-Way Pointer](https://keyboq.com/products/karakuri-ui/components/compass/en/) <br>The needle points to one of three stops and its label lights up. |
| `pistons` | [三つの押し棒](https://keyboq.com/products/karakuri-ui/components/pistons/) <br>押した棒が沈むと、さっき選んだ棒が押し戻されます。 | [Three Pistons](https://keyboq.com/products/karakuri-ui/components/pistons/en/) <br>Pressing one piston releases the previous one. |

## スライダー · Sliders

`karakuri-slider` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `crank` | [クランクとピストン](https://keyboq.com/products/karakuri-ui/components/crank/) <br>つまみで車輪を半回転させると、長さの変わらない棒がピストンを押し出します。 | [Crank and Piston](https://keyboq.com/products/karakuri-ui/components/crank/en/) <br>Half a turn of the crank pushes the piston along a guide on a rigid connecting rod. |
| `telescope` | [伸びる望遠鏡](https://keyboq.com/products/karakuri-ui/components/telescope/) <br>調整つまみに合わせて大小の筒が順番に伸び、先端のレンズが進みます。 | [Telescopic Slide](https://keyboq.com/products/karakuri-ui/components/telescope/en/) <br>Two nested tubes extend in sequence, carrying a blue lens along the scale. |

## ステッパー · Steppers

`karakuri-stepper` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `ratchet` | [爪車の送り](https://keyboq.com/products/karakuri-ui/components/ratchet/) <br>一段送るたびに、爪が歯の山を越えて次の谷に収まります。 | [Pawl and Index Wheel](https://keyboq.com/products/karakuri-ui/components/ratchet/en/) <br>A spring catch rides over one tooth and settles into the next notch. |
| `stack` | [円板を重ねる](https://keyboq.com/products/karakuri-ui/components/stack/) <br>一の位を円板の枚数で示します。十枚になると数字が繰り上がります。 | [Stacking Discs](https://keyboq.com/products/karakuri-ui/components/stack/en/) <br>The discs count the units digit. At ten the stack clears and the number carries. |

## メーター · Meters

`karakuri-meter` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `altitude` | [飛行船の高度計](https://keyboq.com/products/karakuri-ui/components/altitude/) <br>指示値に合わせて、小さな飛行船が目盛りの横を昇り降りします。 | [Airship Altimeter](https://keyboq.com/products/karakuri-ui/components/altitude/en/) <br>A miniature airship rises and falls beside a graduated scale. |
| `pulley` | [滑車のメーター](https://keyboq.com/products/karakuri-ui/components/pulley/) <br>片方の重りが上がると、もう片方が同じ距離だけ下がります。 | [Pulley Gauge](https://keyboq.com/products/karakuri-ui/components/pulley/en/) <br>Two weights on one cord move equal distances in opposite directions. |

## カウンター · Counters

`karakuri-counter` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `needles` | [五連の指針](https://keyboq.com/products/karakuri-ui/components/needles/) <br>各桁の数字に合わせて、小さな針が十目盛りの文字盤を指します。 | [Five Register Dials](https://keyboq.com/products/karakuri-ui/components/needles/en/) <br>A pointer on each ten-division dial follows the digit below it. |
| `studs` | [ピンの数え板](https://keyboq.com/products/karakuri-ui/components/studs/) <br>数字の上に、その桁の数だけ小さなピンが並びます。 | [Pin Register](https://keyboq.com/products/karakuri-ui/components/studs/en/) <br>A bank of tiny raised pins mirrors the number in each digit window. |

## プルダウン · Select menus

`karakuri-select` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `junction` | [切り替え線路](https://keyboq.com/products/karakuri-ui/components/junction/) <br>選択した項目に応じて、分岐器のレールが向きを変えます。 | [Rail Junction](https://keyboq.com/products/karakuri-ui/components/junction/en/) <br>A hinged rail turns towards the selected route. |
| `liftgate` | [昇降窓の選択盤](https://keyboq.com/products/karakuri-ui/components/liftgate/) <br>項目を選ぶと、番号を示す小窓が縦のガイドに沿って動きます。 | [Lift Indicator](https://keyboq.com/products/karakuri-ui/components/liftgate/en/) <br>A numbered carriage runs up a vertical guide to the chosen stop. |

## 検索欄 · Search fields

`karakuri-search` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `radar` | [回転アンテナの検索欄](https://keyboq.com/products/karakuri-ui/components/radar/) <br>文字を入力すると、丸い画面を光の帯が掃くように回ります。 | [Radar Search](https://keyboq.com/products/karakuri-ui/components/radar/en/) <br>Typing sweeps a beam across a circular radar screen. |
| `typebar` | [活字の検索欄](https://keyboq.com/products/karakuri-ui/components/typebar/) <br>入力のたびに活字の腕が持ち上がり、紙が少しずつ進みます。 | [Typewriter Search](https://keyboq.com/products/karakuri-ui/components/typebar/en/) <br>A type bar strikes the page and the paper feeds as you type. |

## 再生・一時停止 · Play / pause

`karakuri-playback` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `flywheel` | [はずみ車の再生ボタン](https://keyboq.com/products/karakuri-ui/components/flywheel/) <br>再生すると大小の歯車がかみ合って回り、停止するとその場で止まります。 | [Flywheel Player](https://keyboq.com/products/karakuri-ui/components/flywheel/en/) <br>Start a pair of meshed gears and pause them at any angle. |
| `metronome` | [拍子を刻む振り子](https://keyboq.com/products/karakuri-ui/components/metronome/) <br>小さな振り子が左右に拍子を刻みます。音は出ません。 | [Pendulum Player](https://keyboq.com/products/karakuri-ui/components/metronome/en/) <br>A small pendulum keeps a silent beat while playback is active. |

## 色の選択 · Colour pickers

`karakuri-color` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `vial` | [色の小瓶](https://keyboq.com/products/karakuri-ui/components/vial/) <br>選んだ色が小瓶を満たし、中の液面が揺れて落ち着きます。 | [Ink Vial](https://keyboq.com/products/karakuri-ui/components/vial/en/) <br>The sample fills a glass vial and the surface settles after each change. |
| `kaleido` | [万華鏡の色見本](https://keyboq.com/products/karakuri-ui/components/kaleido/) <br>色を変えると、色ガラスを組んだ円盤が一目盛り回ります。 | [Kaleidoscope](https://keyboq.com/products/karakuri-ui/components/kaleido/en/) <br>A disc of coloured glass turns one notch as the sample changes. |

## 日付の選択 · Date pickers

`karakuri-date` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `weekday` | [曜日の回転盤](https://keyboq.com/products/karakuri-ui/components/weekday/) <br>選んだ日付の曜日を、七つの目盛りと中央の小窓に示します。 | [Weekday Dial](https://keyboq.com/products/karakuri-ui/components/weekday/en/) <br>A seven-position dial shows the weekday of the selected date in its centre window. |
| `months` | [十二か月の暦](https://keyboq.com/products/karakuri-ui/components/months/) <br>小窓の中で選んだ月まで歯車が回り、月の数字を示します。 | [Month Register](https://keyboq.com/products/karakuri-ui/components/months/en/) <br>A wheel indexes to the selected month and a window shows the month number. |

## 時刻の選択 · Time pickers

`karakuri-time` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `dayarc` | [一日の文字盤](https://keyboq.com/products/karakuri-ui/components/dayarc/) <br>選んだ時刻に応じて針が一日で一周し、朝と夜の位置を示します。 | [Day and Night Dial](https://keyboq.com/products/karakuri-ui/components/dayarc/en/) <br>A hand makes one turn in 24 hours, marking morning and night on the dial. |
| `timebars` | [時と分の送り棒](https://keyboq.com/products/karakuri-ui/components/timebars/) <br>上の棒で時、下の棒で分を示します。二つの小さなつまみが別々に動きます。 | [Hour and Minute Slides](https://keyboq.com/products/karakuri-ui/components/timebars/en/) <br>Two independent sliders show the hour on top and the minutes below. |

## タブ · Tabs

`karakuri-tabs` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `gantry` | [天井レールのタブ](https://keyboq.com/products/karakuri-ui/components/gantry/) <br>上のレールを台車が走り、選択した見出しの上で止まります。 | [Gantry Tabs](https://keyboq.com/products/karakuri-ui/components/gantry/en/) <br>A trolley rolls along a rail and stops over the selected heading. |
| `folders` | [引き上げ式のタブ](https://keyboq.com/products/karakuri-ui/components/folders/) <br>選んだ仕切りが持ち上がり、対応する資料が手前に出ます。 | [File Lift Tabs](https://keyboq.com/products/karakuri-ui/components/folders/en/) <br>The chosen divider rises from the file and reveals its notes. |

## ページ送り · Pagination

`karakuri-pager` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `splice` | [フィルム送り](https://keyboq.com/products/karakuri-ui/components/splice/) <br>穴の並んだフィルムを送り、今のページを明るい窓に映します。 | [Film Gate](https://keyboq.com/products/karakuri-ui/components/splice/en/) <br>A perforated strip advances to frame the current page. |
| `waypoint` | [道しるべのページ送り](https://keyboq.com/products/karakuri-ui/components/waypoint/) <br>ページを送ると、小さな半円の針が最終ページまでの位置を示します。 | [Waypoint Dial](https://keyboq.com/products/karakuri-ui/components/waypoint/en/) <br>A semicircular pointer follows your position from the first to the last page. |

## 評価 · Rating

`karakuri-rating` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `stars` | [裏返る星](https://keyboq.com/products/karakuri-ui/components/stars/) <br>小さな軸の上で星が裏返り、選んだ数だけ金色になります。 | [Turning Stars](https://keyboq.com/products/karakuri-ui/components/stars/en/) <br>Stars flip on their spindles from a dark face to a gold one. |
| `pearls` | [五つの宝玉](https://keyboq.com/products/karakuri-ui/components/pearls/) <br>軸の下から上へ、選んだ数だけ赤い宝玉が上がります。 | [Five Jewels](https://keyboq.com/products/karakuri-ui/components/pearls/en/) <br>Ruby beads slide up five rails to mark the score. |

## 開閉パネル · Disclosures

`karakuri-disclosure` · 2

| scene | 日本語 | English |
| --- | --- | --- |
| `fan` | [扇の見出し](https://keyboq.com/products/karakuri-ui/components/fan/) <br>扇子の骨が要を中心に広がり、説明が開きます。 | [Folding Fan](https://keyboq.com/products/karakuri-ui/components/fan/en/) <br>The ribs spread out from a single pivot as the panel opens. |
| `drawer` | [道具箱の引き出し](https://keyboq.com/products/karakuri-ui/components/drawer/) <br>取っ手が手前に出て、引き出しの中身が読めます。 | [Tool Drawer](https://keyboq.com/products/karakuri-ui/components/drawer/en/) <br>Pull the handle forward to see inside the little tool chest. |
