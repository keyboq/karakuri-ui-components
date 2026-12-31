# Karakuri UI 0.6.0 · 四季のからくり

[新着20点を試す](https://keyboq.com/products/karakuri-ui/?style=new) · [Try the 20 designs in English](https://keyboq.com/products/karakuri-ui/?lang=en&style=new) · [API](reference.md) · [0.5.0](workshop.md)

![桜の扇と蝶、金魚すくい、竹のししおどし、雪だるまの組み立てを動かした様子](seasons.webp)

トグルのつまみが動く間に、扇が開き、金魚がすくい上げられます。途中で押し直すと、つまみと舞台が一緒に引き返します。画像比較と範囲の選択も加わりました。

The last moving part settles with the switch thumb. Reverse it at any point to return the fan, net, bamboo or hoist along the same path. The gallery also includes two new controls for comparing images and selecting a numeric interval.

## 使い方 · Examples

`karakuri.js` と `assets/` を同じ場所に置いてください。単体のHTMLを使いたい場合は、ギャラリーから「HTML」を選べます。

Keep `karakuri.js` and `assets/` together. The gallery can also export each design as a self-contained snippet.

```html
<script defer src="./karakuri.js"></script>
<karakuri-stage scene="sukui" transparent>
  <karakuri-switch type="rack" theme="gold" label="Goldfish"></karakuri-switch>
</karakuri-stage>
```

### 手元の写真を比べる · Compare your own images

[写真を2枚選んで試す](https://keyboq.com/products/karakuri-ui/#demo=foliage) · [Try your photos](https://keyboq.com/products/karakuri-ui/?lang=en#demo=foliage)

写真はブラウザ内で一時的に表示します。URLや書き出したHTMLに写真やファイル名は残りません。自分のサイトで使う場合は、次のように2枚の画像を指定してください。

The demo keeps your photos in this tab. It never adds your files or their names to the link or exported code. To publish your own images, supply two slots as shown below.

```html
<karakuri-compare scene="alloy" value="45" label="Window finish">
  <img slot="before" src="./before.jpg" alt="Window before refinishing">
  <img slot="after" src="./after.jpg" alt="Window after refinishing">
</karakuri-compare>
```

同じ位置から撮った写真を指定します。仕切りを動かしても画像の位置は変わりません。全体を表示するには `--karakuri-fit: contain` を指定します。

Use photos taken from the same position. Sliding the divider changes the visible area while both images stay put. Use `--karakuri-fit: contain` to keep the whole frame in view.

### 二つの値を送る · Submit two bounds

```html
<form id="dimensions">
  <karakuri-range name="width" scene="calipers" min="0" max="80"
    step="0.5" value="12.5" end="46" label="Width (mm)"></karakuri-range>
  <button type="reset">Reset</button>
</form>
<script>
  const form = document.getElementById('dimensions')
  form.addEventListener('input', () => {
    const [low, high] = new FormData(form).getAll('width')
    console.log(low, high)
  })
</script>
```

上のつまみが下限、下のつまみが上限です。Tab キーでつまみを選び、矢印キーで値を変えられます。上下のつまみを同じ数値に合わせて、ぴったり一つの値も指定できます。

The upper handle selects the lower limit. The lower handle selects the upper limit. Use Tab to move between them and the arrow keys to change each value. Both handles remain available when the two values coincide.

## スイッチ · Switches

| Scene | 日本語 | English |
| --- | --- | --- |
| `blossom` | [桜扇と蝶](https://keyboq.com/products/karakuri-ui/components/blossom/) | [Sakura Fan](https://keyboq.com/products/karakuri-ui/components/blossom/en/) |
| `sukui` | [金魚すくい](https://keyboq.com/products/karakuri-ui/components/sukui/) | [Goldfish Scooping](https://keyboq.com/products/karakuri-ui/components/sukui/en/) |
| `sozu` | [紅葉のししおどし](https://keyboq.com/products/karakuri-ui/components/sozu/) | [Maple Water Chime](https://keyboq.com/products/karakuri-ui/components/sozu/en/) |
| `snowman` | [雪だるまの仕上げ](https://keyboq.com/products/karakuri-ui/components/snowman/) | [One Last Snowball](https://keyboq.com/products/karakuri-ui/components/snowman/en/) |

## 押しボタン · Buttons

| Scene | 日本語 | English |
| --- | --- | --- |
| `flourish` | [花開く扇](https://keyboq.com/products/karakuri-ui/components/flourish/) | [A Flourish](https://keyboq.com/products/karakuri-ui/components/flourish/en/) |
| `jump` | [跳ねる金魚](https://keyboq.com/products/karakuri-ui/components/jump/) | [Goldfish Leap](https://keyboq.com/products/karakuri-ui/components/jump/en/) |
| `dewdrop` | [ひとしずく](https://keyboq.com/products/karakuri-ui/components/dewdrop/) | [A Drop of Dew](https://keyboq.com/products/karakuri-ui/components/dewdrop/en/) |
| `bound` | [雪うさぎのひと跳び](https://keyboq.com/products/karakuri-ui/components/bound/) | [Snow Hare Hop](https://keyboq.com/products/karakuri-ui/components/bound/en/) |

## ローディング · Loaders

| Scene | 日本語 | English |
| --- | --- | --- |
| `silkgauge` | [桜の開き具合](https://keyboq.com/products/karakuri-ui/components/silkgauge/) | [Silk Fan Gauge](https://keyboq.com/products/karakuri-ui/components/silkgauge/en/) |
| `fishdance` | [金魚の追いかけっこ](https://keyboq.com/products/karakuri-ui/components/fishdance/) | [Lantern Pond](https://keyboq.com/products/karakuri-ui/components/fishdance/en/) |
| `watermill` | [紅葉の水車](https://keyboq.com/products/karakuri-ui/components/watermill/) | [Autumn Waterwheel](https://keyboq.com/products/karakuri-ui/components/watermill/en/) |
| `snowfall` | [雪の歯車列](https://keyboq.com/products/karakuri-ui/components/snowfall/) | [Snow Crystal Train](https://keyboq.com/products/karakuri-ui/components/snowfall/en/) |

## 画像比較 · Image comparison

| Scene | 日本語 | English |
| --- | --- | --- |
| `alloy` | [金属の仕上げ見本](https://keyboq.com/products/karakuri-ui/components/alloy/) | [Foundry Samples](https://keyboq.com/products/karakuri-ui/components/alloy/en/) |
| `foliage` | [季節の窓](https://keyboq.com/products/karakuri-ui/components/foliage/) | [Season Window](https://keyboq.com/products/karakuri-ui/components/foliage/en/) |
| `enamel` | [七宝の色合わせ](https://keyboq.com/products/karakuri-ui/components/enamel/) | [Enamel Proof](https://keyboq.com/products/karakuri-ui/components/enamel/en/) |
| `nocturne` | [雪明かりの切り替え](https://keyboq.com/products/karakuri-ui/components/nocturne/) | [Day and Dusk](https://keyboq.com/products/karakuri-ui/components/nocturne/en/) |

## 範囲の選択 · Range sliders

| Scene | 日本語 | English |
| --- | --- | --- |
| `calipers` | [二つの測定爪](https://keyboq.com/products/karakuri-ui/components/calipers/) | [Caliper Stops](https://keyboq.com/products/karakuri-ui/components/calipers/en/) |
| `bobbin` | [糸巻きの幅](https://keyboq.com/products/karakuri-ui/components/bobbin/) | [Bobbin Span](https://keyboq.com/products/karakuri-ui/components/bobbin/en/) |
| `brackets` | [活版の仕切り](https://keyboq.com/products/karakuri-ui/components/brackets/) | [Type Case](https://keyboq.com/products/karakuri-ui/components/brackets/en/) |
| `thermoscale` | [温度の目安](https://keyboq.com/products/karakuri-ui/components/thermoscale/) | [Thermometer Band](https://keyboq.com/products/karakuri-ui/components/thermoscale/en/) |
