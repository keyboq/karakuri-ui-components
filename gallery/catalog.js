// A catalogue entry describes the interaction independently of its artwork.
// A lever is a switch, but only the horizontal switches are slide toggles.
window.KarakuriCatalogue = function catalogue(tr) {
  const finishes = [
    ['gold','ゴールド','Gold'],['silver','シルバー','Silver'],['copper','コッパー','Copper'],
    ['maple','メープル','Maple'],['walnut','ウォールナット','Walnut']
  ]
  const kinds = [
    ['all','すべて','All components','一覧 全て'],
    ['switch','スイッチ','Switches','切替 切り替え 切換 電源 on off switch'],
    ['button','押しボタン','Buttons','プッシュ 実行 送信 push action button'],
    ['loader','ローディング','Loaders','読み込み 進み具合 進捗 待機 進行 プログレス spinner progress loading'],
    ['check','チェックボックス','Checkboxes','複数選択 選ぶ 同意 checkbox'],
    ['choice','ラジオボタン','Radio groups','単一選択 三択 セグメント radio group segmented choice'],
    ['slider','スライダー','Sliders','音量 大きさ 数値 調整 範囲 range slider volume'],
    ['stepper','ステッパー','Steppers','増減 個数 数量 数値 入力 スピンボタン stepper counter number spinbutton'],
    ['tabs','タブ','Tabs','切替 セクション 見出し タブ切り替え tab panel navigation'],
    ['pager','ページ送り','Pagination','ページネーション ページング 前へ 次へ ページャー pagination page previous next'],
    ['rating','評価','Rating','星 レビュー お気に入り 五段階 評点 採点 review star rating'],
    ['disclosure','開閉パネル','Disclosures','アコーディオン 折りたたみ 詳細 faq accordion collapse disclosure details']
  ]
  const styles = [
    ['all','すべて','All'],['simple','シンプル','Simple'],['story','物語','Stories'],['tale','童話・昔話','Fairy tales'],
    ['myth','神話・伝説','Myths & legends']
  ]
  const switches = [
    ['slide','トグル','Slide toggle','左右 スライド トグルスイッチ toggle sliding'],
    ['lever','レバー','Lever','棒 倒す lever'],
    ['rocker','ロッカー','Rocker','シーソー 押し込み rocker'],
    ['rotary','ロータリー','Rotary','回転 つまみ rotary'],
    ['pull','引き鎖','Pull chain','引きひも 紐 引く チェーン cord string pull']
  ]
  const labels = {
    press:['決定','Confirm'],windup:['起動する','Start'],camera:['撮影する','Capture'],letter:['送信する','Send'],
    rail:['歯車で切り替える資料','Geared reference tabs'],keybank:['鍵盤で切り替える資料','Key bank reference tabs'],
    roller:['巻き送りのページ選択','Feed roller pagination'],folio:['小窓のページ選択','Flap pagination'],
    wheels:['評価','Rating'],gems:['満足度','Satisfaction'],
    flag:['更新を受け取る','Get updates'],bolt:['保存する','Remember me'],
    bank:['ボタンで速度を選ぶ','Speed buttons'],selector:['つまみで速度を選ぶ','Speed selector'],fader:['明るさ','Brightness'],dial:['音量','Volume'],
    drum:['個数','Quantity'],vernier:['枚数','Copies'],lock:['仕組みを見る','How it works'],hinge:['使い方を見る','Instructions']
  }
  const tales=['riding','bamboo','peach','coach','turtle','bear','bloom','kettle','race','bremen','bean','frog']
  const myths=['cave','bridge','pegasus','solar']
  const entries=[
    ['switch','riding','赤ずきん','Little Red Riding Hood','赤い靴が交互に動きます。木を通り過ぎると、オオカミが顔を出します。','Red takes one step after another. As she passes the fir, the wolf peeks out.'],
    ['switch','bamboo','かぐや姫','The Bamboo Princess','歯車が左右の竹を開き、月明かりの下に小さな姫が現れます。','The gears part two bamboo stems, revealing a tiny princess in the moonlight.'],
    ['switch','peach','桃太郎','Momotaro','桃がぱかっと割れると、桃太郎と旅のお供が現れます。','A peach splits open to reveal Momotaro and his companions.'],
    ['switch','coach','かぼちゃの馬車','The Pumpkin Coach','時計の針が進み、かぼちゃが車輪のついた馬車に変わります。','As the clock turns, a pumpkin gives way to a rolling coach.'],
    ['switch','turtle','浦島太郎','Urashima Taro','亀がひれで水をかき、魚が尾を振ります。ゆれるサンゴの奥に竜宮城が現れます。','A turtle paddles and a fish flicks its tail. The sea palace rises behind swaying coral.'],
    ['switch','bear','金太郎と熊','Kintaro and the Bear','金太郎と熊が手を合わせ、行司の軍配が左右に振れます。','Kintaro locks paws with a bear as the referee’s fan sways.'],
    ['switch','bloom','花咲かじいさん','The Blossom Maker','おじいさんが灰をまくと、枝の先から順に桜が開きます。','A scatter of ashes wakes the cherry blossoms, branch by branch.'],
    ['switch','kettle','分福茶釜','The Dancing Tea Kettle','たぬきの茶釜が、赤い傘でバランスを取りながら綱を渡ります。','A dancing tanuki balances a red parasol on a tightrope walk.'],
    ['switch','race','ウサギとカメ','The Tortoise and the Hare','木陰で眠るウサギを追い越すと、ゴールの旗が上がります。','The tortoise passes a sleeping hare and the finish flag lifts.'],
    ['switch','bremen','ブレーメンの音楽隊','The Bremen Town Musicians','ロバの背に犬、猫、雄鶏が重なり、両脇からパイプが伸びます。','A dog, a cat and a rooster climb onto a donkey between two banks of organ pipes.'],
    ['switch','bean','ジャックと豆の木','Jack and the Beanstalk','つるを登ったジャックの前に、雲の上のお城と金のガチョウが現れます。','Jack climbs towards a castle in the clouds and a golden goose.'],
    ['switch','frog','かえるの王さま','The Frog Prince','かえるが井戸の縁へ跳び上がり、金のまりをお姫さまに返します。','The frog leaps onto the well and returns the golden ball to the princess.'],
    ['switch','cave','天岩戸','The Sun Behind the Rock','岩戸が横に滑り、天照大御神の後ろから金色の光が広がります。','A stone door slides aside and light returns behind the sun goddess.'],
    ['switch','bridge','七夕の橋','The Star Festival','かささぎが天の川を渡ると、橋がつながり、織姫と彦星の手が触れます。','A magpie crosses the sky. A bridge lowers so the two lovers can meet.'],
    ['switch','pegasus','ペガサスの泉','The Spring of Pegasus','翼を広げたペガサスが岩にひづめを下ろすと、青い泉が湧き出します。','Pegasus touches the rock and a glass-blue spring bursts into view.'],
    ['switch','solar','太陽神の舟','The Solar Barque','太陽が弧を描いて昇ると、ラーを乗せた舟が青いハスの間を進みます。','The sun rises in an arc as Ra sails between blue lotus flowers.'],
    ['switch','','信号灯','Signal Lamp','つまみが溝を渡ると、小さなガラスのランプが赤から緑に変わります。','A jewel lens changes from red to green as it slides along the housing.','signal'],
    ['switch','','ひねり錠','Twist Lock','つまみが横へ滑り、終点に近づくと印が右を向きます。','The knurled dial turns as it slides into its new position.','turn'],
    ['tabs','rail','歯車でめくるタブ','Geared Tabs','見出しを選ぶと、小さな歯車が選んだ位置まで転がります。','A pinion rolls beneath the active tab.'],
    ['tabs','keybank','切り替え窓','Sliding Window','選んだ見出しまで、緑の窓が滑ります。','A green indicator moves to the selected tab.'],
    ['pager','roller','巻き送り','Feed Roller','ページを送るたびに、横の歯車が回ります。','A sprocket turns with each change of page.'],
    ['pager','folio','ページの小窓','Page Flaps','番号を押すと、小さな札がめくれて次のページを示します。','A small flap flips to mark the new page.'],
    ['rating','wheels','五つの歯車','Five Wheels','数を選ぶと、隣り合った歯車が逆向きに回ります。','Five wheels counter-rotate as you change the score.'],
    ['rating','gems','ルビーの列','Ruby Lights','右の玉を押すほど、灯るルビーが増えます。','Light the ruby lenses from left to right to set your score.'],
    ['contact','lever','赤いレバー','Ruby Lever','赤い玉を上下に倒して、電源を切り替えます。','Flip the ruby-tipped lever up or down to switch the power.'],
    ['contact','rocker','シーソースイッチ','Rocker Switch','片側を押し込むと、反対側が持ち上がります。','Press one side of the rocker to lift the other.'],
    ['contact','rotary','回転つまみ','Rotary Switch','指標が左右の目盛りの間を回転します。','The pointer clicks between two stops.'],
    ['contact','pull','鎖のスイッチ','Pull Chain','鎖が下がると歯車が回り、ランプが点灯します。','A short tug turns the wheel and lights the indicator.'],
    ['button','windup','巻き上げボタン','Winding Button','かみ合う歯車が逆向きに回り、押したことを伝えます。','Meshed gears counter-rotate to acknowledge a press.'],
    ['button','press','丸い押し子','Plunger','押し子が枠の奥へ沈み、指を離すと元に戻ります。','Press the plunger into its housing and let it spring back.'],
    ['check','flag','からくりの印','Gear Flag','歯車が回ってチェックマークが上がります。','A little wheel raises the checkmark.'],
    ['check','bolt','留め金','Sliding Catch','留め金の動きで、選んだ項目を確認できます。','Slide the catch to mark an item as selected.'],
    ['choice','selector','三段ダイヤル','Three-way Selector','速度を選ぶと、つまみがその位置まで回ります。','Choose a speed to turn the dial to that position.'],
    ['choice','bank','連動キー','Interlock Keys','一つのキーを押すと、前に押したキーが戻ります。','Each key releases the one previously pressed.'],
    ['slider','fader','歯車スライダー','Geared Fader','つまみを左右に動かすと、小さな歯車が転がります。','Drag horizontally to roll the little gear along the scale.'],
    ['slider','dial','目盛りつまみ','Volume Dial','目盛りに沿ってつまみを回して、音量を調整します。','Drag around the dial or use the arrow keys to set the level.'],
    ['stepper','drum','数字ドラム','Number Drum','プラスとマイナスで数字の輪をひと目盛りずつ送ります。','Use plus and minus to advance the drum one step.'],
    ['stepper','vernier','送り歯車','Index Wheel','歯車を一段ずつ回して、枚数を増やしたり減らしたりできます。','A small wheel indexes as you change the count.'],
    ['disclosure','lock','歯車の留め具','Geared Latch','歯車を回して、隠れている説明を開きます。','Turn the wheel to reveal the hidden text.'],
    ['disclosure','hinge','蝶番のふた','Hinged Lid','ふたを開くと、中から使い方が現れます。','Lift the lid to find instructions inside.'],
    ['loader','mesh','二つの歯車','Twin Gears','大小の歯車が歯数に合わせて回ります。','Two gears turn at speeds set by their tooth counts.'],
    ['loader','gauge','針のメーター','Needle Gauge','読み込みが進むにつれて、針が右へ振れます。','The needle sweeps to the right as loading advances.'],
    ['loader','factory','歯車工場','Gear Foundry','歯車を一枚ずつ取り付け、最後に5枚が一緒に回ります。','Four wheels rise onto their shafts and join the first for one final spin.'],
    ['loader','spring','ゼンマイ仕掛け','Clockwork Songbird','ゼンマイを巻くと止まり木が上がり、小鳥が羽を広げます。','Wind the spring to raise the perch. The little bird spreads its wing.'],
    ['loader','railway','小さな機関車','Midnight Express','橋に線路が伸び、信号が変わると機関車が走り出します。','Track unfolds across the bridge. The signal lifts and the wheels roll.'],
    ['loader','watch','時計職人','The Watchmaker','文字盤と針を順に取り付け、ねじを締めると時を刻み始めます。','Seat the dial and hands. One last turn of the screw starts the clock.'],
    ['switch','town','ギアタウン','Gear Town','外枠から歯車がせり出し、時計塔のまわりに街が広がります。','Wheels extend from the housing and a town rises around its clock tower.'],
    ['switch','train','月を追う汽車','Moonlit Railway','赤い動輪を棒でつないだ機関車が、月明かりの峠を越えます。','Linked red wheels carry the locomotive across a moonlit pass.'],
    ['switch','mill','森の水車小屋','Woodland Mill','軒先の小さな歯車が、木の水車をゆっくり回します。','A little gear under the eaves sets the wooden waterwheel in motion.'],
    ['switch','cuckoo','時を告げる青い鳥','Bluebird Clock','歯車が回ると、小窓から青い鳥が顔を出しておじぎします。','The wheels turn and a bluebird bows from the little window.'],
    ['switch','wind','夕映えの風車','Sunset Windmill','ベルトで回転が伝わり、夕暮れの丘に四枚の羽根が広がります。','A belt drives four sails above the hills at sunset.'],
    ['switch','port','灯台の帰り道','Homeward Light','灯台が海を照らすと、船が側面の羽根車を回しながら港へ戻ります。','A paddle wheel turns as the boat heads home in the sweep of the lighthouse.'],
    ['switch','air','夕空の飛行船','Evening Airship','プロペラが回り、二本の腕が飛行船を格納庫の上へ運びます。','The propeller spins as two arms carry the airship over the hangar.','walnut'],
    ['switch','garden','花時計の庭','Clockwork Garden','花びらが順に開くと、小さなハチが羽を動かして右の花へ。','Petals open in turn. A bee flaps its wings on the way to the last flower.','walnut'],
    ['switch','fair','夜の遊園地','Night at the Fair','テントが立ち、ゴンドラを揺らしながら観覧車が姿を現します。','The tents rise, followed by a Ferris wheel with swinging gondolas.'],
    ['switch','sky','星を巻く天球儀','Pocket Orrery','つまみで夜空を広げ、天球儀の軌道に惑星を並べます。','Open a night sky and set the planets into orbit.','walnut'],
    ['switch','','ラックと歯車','Rack & Pinion','下枠の歯に沿って、丸い歯車が端から端まで一回転。','The wheel rolls exactly once along the toothed rim.','rack'],
    ['switch','','丸いつまみ','Smooth Slider','丸いつまみが溝の端から端へ、静かに滑ります。','A smooth thumb glides along the recess.','walnut'],
    ['button','camera','小さな暗箱','Pocket Camera','押すとレンズの絞りが閉じ、光がひとすじ差し込みます。','Press to close the iris, then catch a glint of light as it opens.'],
    ['button','letter','封蝋のポスト','The Letterpress','封をした手紙がローラーに吸い込まれ、次の一通が届きます。','The rollers draw in a sealed envelope and a new one slides into place.']
  ]
  const order='riding town bamboo bridge rack walnut lever rocker rotary pull signal turn garden pegasus spring factory bear turtle windup press peach coach bloom kettle bremen race cave solar frog bean port train wind mill cuckoo fair air sky railway watch mesh gauge letter camera flag bolt bank selector dial fader drum vernier rail keybank roller folio wheels gems lock hinge'.split(' ')
  const items=entries.map(([kind,scene,ja,en,detailJa,detailEn,type])=>{
    const id=scene||type
    const category=kind==='contact'?'switch':kind
    const subtype=kind==='contact'?id:kind==='switch'?'slide':''
    const style=tales.includes(id)?'tale':myths.includes(id)?'myth':
      (kind==='switch'&&scene)||['spring','factory','watch','railway','camera','letter'].includes(id)?'story':'simple'
    const family=kinds.find(row=>row[0]===category)
    const sub=switches.find(row=>row[0]===subtype)
    const group=styles.find(row=>row[0]===style)
    const extra={
      riding:'赤頭巾 狼 あかずきん オオカミ グリム 世界 靴 オートマタ wolf grimms automata',
      bamboo:'竹取物語 かぐやひめ 日本 昔話 kaguya japan',
      peach:'ももたろう キジ きじ 犬 日本 昔話 japan',coach:'シンデレラ 南瓜 世界 cinderella',
      turtle:'うらしまたろう カメ りゅうぐう 珊瑚 さんご 魚 リンク機構 クランク 日本 昔話 japan sea turtle ryugu coral fish automata rocker crank linkage',
      bear:'きんたろう くま 相撲 日本 昔話 japan sumo',
      bloom:'花咲か爺さん はなさかじいさん 花咲爺 桜 さくら 犬 日本 昔話 sakura japan cherry',
      kettle:'ぶんぶくちゃがま ぶんぷくちゃがま タヌキ 狸 お茶 傘 日本 昔話 tanuki japan bunbuku',
      race:'うさぎとかめ 兎 亀 イソップ 世界 寓話 aesop rabbit turtle',
      bremen:'ぶれーめん 音楽 ねこ いぬ ロバ グリム 世界 grimms donkey dog cat rooster',
      bean:'まめのき 豆の木 ジャックとまめの木 イギリス 世界 english goose castle',
      frog:'蛙 カエルの王様 かえるの王子様 グリム 世界 grimms princess well',
      cave:'天の岩戸 天岩屋戸 あまのいわと アマテラス 岩戸開き 日本 古事記 神話 japan sun goddess amaterasu',
      bridge:'たなばた 織姫 おりひめ 彦星 ひこぼし 天の川 中国 日本 伝説 星 tanabata qixi magpie japan milky way',
      pegasus:'天馬 ペガソス ヒッポクレネ ギリシャ ギリシア 神話 greek horse hippocrene',
      solar:'太陽の船 太陽の舟 ラー エジプト ハス 蓮 古代 神話 egyptian sun boat ra lotus',
      garden:'庭 蜂 はち bee',rack:'ピニオン 真鍮 歯車 gear brass',walnut:'木製 ウッド wood'
    }
    return {
      kind,id,scene,category,subtype,style,type:type||'rack',
      name:()=>tr(ja,en),detail:()=>tr(detailJa,detailEn),
      family:()=>tr(family[1],family[2]),
      sub:()=>sub?tr(sub[1],sub[2]):tr(family[1],family[2]),
      label:()=>kind==='loader'?tr('読み込み中','Loading'):labels[id]?tr(...labels[id]):tr(ja,en),
      body:()=>id==='lock'?tr('留め具が回ると、パネルに隠れていた説明が読めます。','The turning latch reveals a panel with these details.'):
        tr('もう一度押すと、ふたが閉じます。','Press the button again to close the lid.'),
      options:()=>kind==='tabs'?tr('材料|加工|組立','Stock|Cut|Fit'):tr('低速|標準|高速','Slow|Normal|Fast'),
      panels:()=>tr(['木の板と丸棒を用意します。','歯車を切り出し、中心に穴を開けます。','軸に歯車を通して、軽く回します。'],
        ['Choose a board and a dowel.','Cut the wheel and drill its centre.','Fit the wheel to the shaft.']),
      value:({slider:42,choice:1,stepper:3,tabs:0,pager:2,rating:3})[kind],
      search:[id,ja,en,detailJa,detailEn,...family,...(sub||[]),...group,...(labels[id]||[]),extra[id]||''].join(' ')
    }
  }).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
  return { items,kinds,styles,finishes,switches }
}
