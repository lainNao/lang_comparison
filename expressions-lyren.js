// Lyren (pre-alpha) のエントリ。依存型 (cubical)・所有権/借用・代数的エフェクトを持つ
// 関数型システムプログラミング言語。GC なし・freestanding 対応を目指す研究グレードの設計。
// 参照: github.com/lyren-lang/lyren の lyren/.x/spec/ (2027-01 時点、pre-alpha)

const LYREN_ENTRIES = {
  "union-types": {
    "status": "yes",
    "note": "直和型は言語の中核。`| 構築子` で宣言し、パターン照合の網羅性はカバレッジ検査 (useful/shadowed arm) で確認される。",
    "code": "let coin := (\n  | copper\n  | silver\n  | gold\n)\n\nlet worth : coin -> u32 :=\n  | copper -> 1\n  | silver -> 20\n  | gold   -> 400"
  },
  "literal-types": {
    "status": "yes",
    "note": "依存型があるので値を型レベルに持ち込める。`slice u8 3` のように長さを型に書けるのはその例で、リテラル値を条件に持つ型も表現できる。",
    "code": "// 長さ 3 のスライス型。値が型に現れる\nlet v : slice u8 3 := packet[1..4]\n\n// (n : nat, array u8 n) のような依存対も書ける"
  },
  "pattern-matching": {
    "status": "yes",
    "note": "match 式・節・ガード `when`・ネストした分解があり、網羅性と到達不能な節はカバレッジ検査でコンパイル時に報告される。依存型の index パターンで結果型を絞り込むこともできる。",
    "code": "match in_month 1 with\n  | some n when n > 28 -> n\n  | some n             -> n\n  | none               -> 0"
  },
  "raii": {
    "status": "yes",
    "note": "所有権ベースの確定的破棄。スコープを抜ける時に取得と逆順で解放され、破棄の規則は仕様 (destruction) で定義される。GC はない。",
    "code": "// 所有権を持つ値はスコープ終端で確定的に破棄される\n// キャンセル時も「まだ所有しているものだけ」を逆順で解放する規約"
  },
  "operator-overloading": {
    "status": "partial",
    "note": "オーバーロードはエクスポートされたオーバーロード機構と推論で扱われる仕様。ただし自由な演算子再定義というより、演算は辞書 (property) 経由で解決する設計。詳細は pre-alpha で流動的。",
    "code": "// 演算は型に供給された辞書 (property) で解決される\n// summable A のような性質を実装すれば対応する演算が使える"
  },
  "ownership": {
    "status": "yes",
    "note": "所有権・ムーブ・共有借用 `ref t`・排他借用 `mut t` が言語の中核で、リージョン (生存期間) も `ref {r} t` と名前を付けられる。Rust と同系の設計で、仕様上の解説も詳細。",
    "code": "let title : ref book -> str :=\n  | b -> string.view b.title\n\nlet shred : book -> u32 :=\n  | b -> b.pages\n// shred novel の後に novel は使えない (move 済み)"
  },
  "zero-cost-abstraction": {
    "status": "yes",
    "note": "ネイティブコンパイルで、レイアウト (niche 最適化つき) は仕様で厳密に定義される。ジェネリクスは単相化方向で、クロージャに「万能な2語表現」を置かないと明記されている設計。pre-alpha で性能実績はこれから。",
    "code": "// 依存型で消えゆく証明と残るデータを分け、\n// 残るものだけにコストを支払う設計。配列は長さを型に持てる"
  },
  "integer-overflow": {
    "status": "partial",
    "note": "固定幅整数の + - * は wrap (mod 2^w)。`checked.*` は option を返し、`saturating.*` はクランプ、`overflowing.*` はフラグを返す。リテラルの範囲外はコンパイル時に拒否。デフォルトの wrap は C 系で、検査は自分で選ぶ形。",
    "code": "// u8 255 + 1 は 0 (wrap)\nchecked.add (u8 255) 1   // none\nsaturating.add (u8 255) 1  // 255"
  },
  "utility-types": {
    "status": "yes",
    "note": "型は普通の項なので、型を受け取り型を返す関数がそのまま書ける。高階カインドと型族があるため「型から型を作る」方向は依存型言語の本領。",
    "code": "// 型も項なので型レベルの計算がそのまま書ける\n// kind type u -> type v の構築子を関数に渡せる"
  },
  "template-literal-types": {
    "status": "yes",
    "note": "依存型で「述語を満たす文字列」を型として書ける (証明つきの subtype)。TS のパターン列挙とは別の、より一般な仕組み。",
    "code": "// 「条件 p を満たす s : string 」という証明つきの型を作れる"
  },
  "structural-typing": {
    "status": "partial",
    "note": "レコード (依存積) は構造的な面を持つが、和型は名前つきで宣言する nominal 寄り。明確な公開情報が少なく pre-alpha で流動的。",
    "code": "// レコードはフィールドで構造的に扱えるが、型の同一性は宣言に寄る"
  },
  "multithreading": {
    "status": "yes",
    "note": "スレッドとメモリモデル (Rust の atomic/C++20 の race 規則を借用した独自仕様) まで定義されている。構造化並行のスコープ内で spawn する設計。",
    "code": "// spawn f でスコープ内に子タスクを起こす\n// メモリモデルは happens-before を仕様で定義"
  },
  "multiprocess": {
    "status": "partial",
    "note": "OS サービス経由のプロセス操作はサービスプロファイルの範囲。freestanding (OS なし) もターゲットなので、プロセス前提の機能は環境依存。詳細は pre-alpha で未整備。",
    "code": "// 環境依存。仕様ではサービスとして抽象化される"
  },
  "compile-time-eval": {
    "status": "yes",
    "note": "`comptime` パラメータと `comptime` 式でビルド時評価ができる。外部入力は追跡され、観測不能なホスト効果は禁止。Zig の comptime に相当するものが型システムに組み込まれている。",
    "code": "let scale (n : comptime u32) (x : u32) := x * n\n// scale (2 + 3) x で 2+3 はビルド時に評価される"
  },
  "dependent-types": {
    "status": "yes",
    "note": "本格的な依存型。cubical (HoTT 系) のパス型・宇宙レベル・依存関数/依存対があり、停止性検査と正値性検査も仕様にある。Lean/Agda/Idris と同じ最強グループで、システムプログラミングに持ち込むのが独自性。",
    "code": "// (n : nat, array u8 n) は長さつき配列の依存対\n// ∀ (x : a) -> b x で依存関数型\n// slice u8 3 のように長さを型に書ける"
  },
  "higher-kinded-types": {
    "status": "yes",
    "note": "型を引数に取り型を返す構築子 (kind `type u -> type v`) を関数に渡せる。依存型言語なのでカインドの制約はなく、型族も書ける。",
    "code": "// 型レベルの関数は普通の項として書け、\n// kind type u -> type v の構築子を他の定義に渡せる"
  },
  "null-safety": {
    "status": "yes",
    "note": "null は存在せず、option/result 型で表す。空でないことの証明を型で持つこともできる。",
    "code": "match find key m with\n  | some v -> v\n  | none   -> default"
  },
  "typed-errors": {
    "status": "yes",
    "note": "失敗はエフェクト `fail` で型に現れ、失敗の型も区別される (typed failure composition)。エラーの有無だけでなく種類まで型で追えるのは強い部類。",
    "code": "let parse : string -> result parse_error value / fail parse_error\n// 失敗しうることと失敗の型がシグネチャに現れる"
  },
  "immutability-default": {
    "status": "yes",
    "note": "関数型言語で値は基本 immutable。変更は `mut` の排他借用かセル経由で、型に effect として現れる。",
    "code": "// 再代入は mut 借用経由で、effect が型に現れる"
  },
  "async-concurrency": {
    "status": "yes",
    "note": "async/await 構文ではなく future + 構造化並行。スコープが子タスクを待ち、キャンセレーション・deadline・race/join が仕様で厳密に定義されている。継続は one-shot。",
    "code": "// spawn f でスコープに子タスク\n// race/join で合成。キャンセル時のクリーンアップも仕様で保証"
  },
  "macros": {
    "status": "yes",
    "note": "クォート・スプライス (引用と挿入) が hygiene・ステージ・出所つきで仕様化されている。マクロというよりステージング付きメタプログラミング。",
    "code": "// 引用された項は型・hygiene・出所を保ったまま検査される"
  },
  "extension-methods": {
    "status": "no",
    "note": "メソッド探索の仕組み自体がない (トラバーサルも普通の関数呼び出し)。後から型に操作を足す拡張メソッドの構文はない。辞書 (property) の実装を足す方向で代替する。",
    "code": "// メソッド呼び出し構文がない。f x か x |> f で書く"
  },
  "named-arguments": {
    "status": "yes",
    "note": "ラベルつき引数 (labelled arguments) が仕様にあり、暗黒引数 `{u := 0}` のような名前つき適用もある。",
    "code": "let n := id {u := 0} {a := u64} (u64 42)\n// 暗黒引数は名前で供給できる"
  },
  "generics": {
    "status": "yes",
    "note": "依存型言語なのでジェネリクスは型を引数に取る普通の関数として書ける。制約は辞書 (property) で表す。推論は制約解決ベース。",
    "code": "let id : {u : level} -> {a : type u} -> a -> a :=\n  | x -> x"
  },
  "repl": {
    "status": "partial",
    "note": "インタプリタ (`--interpret`) とブラウザの Playground がある。対話型 REPL というより実行基盤としての evaluator。",
    "code": "// lyr run --interpret file.lyr でインタプリタ実行\n// Playground はブラウザで動く"
  },
  "linear-types": {
    "status": "yes",
    "note": "使用回数を型で注釈できる (`(f @ 1 : t -> u)` で「ちょうど1回呼ぶ」)。linear duty はパスごとにちょうど1回の履行を要求する。真の線形型に近い仕組みを持つ稀有な言語。",
    "code": "// (f @ 1 : t -> u) は f をちょうど1回呼ぶ契約\n// linear duty を抱えたままタスクは待機できない (キャンセル安全性)"
  },
  "lazy-evaluation": {
    "status": "partial",
    "note": "遅延入力 (delayed input) は強制されずに保持できるが、Haskell のような全面遅延ではない。pull ベースのイテレータが遅延の主戦場。",
    "code": "// 0入力の節は本体を遅延させる\n// iter は pull ベースで必要になるまで要素を生産しない"
  },
  "runtime-reflection": {
    "status": "partial",
    "note": "リフレクションは仕様 (40-reflection) にあるが「許可された情報のみ」で、公開フィールド等に限定される。自由な実行時 introspection ではない。",
    "code": "// 許可された範囲の情報だけを reflect できる\n// フィールドを見て derive する仕組みはある"
  },
  "destructuring": {
    "status": "yes",
    "note": "パターンで構築子・組・レコードを分解できる。依存対の index パターンで型を絞り込むこともできる。",
    "code": "match pair with\n  | (x, y) -> x + y"
  },
  "string-interpolation": {
    "status": "yes",
    "note": "`${...}` で文字列補間できる。",
    "code": "println \"a purse of ${total}\""
  },
  "first-class-functions": {
    "status": "yes",
    "note": "関数は値で、クロージャはキャプチャの所有権まで規則化されている。部分適用もある。関数型言語なのでこの行は当然の中心機能。",
    "code": "let add := | x -> | y -> x + y\nlet inc := add 1\n// 部分適用は供給済みの値を保持する"
  },
  "iterator-comprehension": {
    "status": "partial",
    "note": "pull ベースのイテレータと `|>` パイプラインがある。内包表記の専用構文はないが、map/filter/fold の合成で書く。",
    "code": "users\n  |> from\n  |> filter active\n  |> map name\n  |> take 10\n  |> collect"
  },
  "traits-interfaces": {
    "status": "yes",
    "note": "辞書 (dictionary/property) がトレイトに相当し、操作だけでなく法則 (laws) もパッケージできる。暗黒解決・デフォルト指定・derive がある。型クラスに近い仕組み。",
    "code": "// iterator 辞書は item : type と next を公開する\n// 法則も一緒にパッケージできる"
  },
  "tail-call-optimization": {
    "status": "partial",
    "note": "末尾再帰がチュートリアルで扱われ、関数型なので末尾呼び出しは重視されるが、公開仕様で「保証」の明確な記述を確認できていない (pre-alpha)。",
    "code": "// 末尾再帰でループを書くのが関数型の流儀\n// 保証の有無は現時点の仕様では未確認"
  },
  "actor-csp": {
    "status": "partial",
    "note": "チャネル (51-channels) があり、所有権つきで転送できる (転送は receive に publish)。アクターモデル自体はないが CSP 的なチャネル通信はある。",
    "code": "// チャネルで所有権ごと値を転送できる\n// キャンセルとコミットの規則も仕様で定義"
  },
  "arbitrary-precision": {
    "status": "yes",
    "note": "デフォルトの整数リテラルは任意精度 `int`、小数は正確な `rational`。`0.1 + 0.2` が rational では正確に 3/10 になる。nat/int/rational に数学的な天井はない。",
    "code": "// リテラルは任意精度で評価される\n// 0.1 + 0.2 = 3/10 (rational なら正確)"
  },
  "optional-chaining": {
    "status": "no",
    "note": "`?.` のような専用構文はなく、option のコンビネータや match で書く。",
    "code": "match user with\n  | some u -> u.name\n  | none   -> \"?\""
  },
  "range-slicing": {
    "status": "yes",
    "note": "`xs[a..b]` で借用のスライスを切り出せ、長さが型に現れる (`slice u8 3`)。境界はガードの条件からコンパイラが証明するのがこの言語の売り。",
    "code": "// packet[1..4] : slice u8 3\n// 2 ≤ slice.len xs のガードがあれば先頭2要素の読み取りが証明される"
  },
  "generators": {
    "status": "partial",
    "note": "yield 構文はないが、pull イテレータが要求駆動で生産するので実質的な遅延生成はできる。",
    "code": "// iter は pull されるまで要素を生産しない"
  },
  "pipeline-operator": {
    "status": "yes",
    "note": "`|>` がパイプライン演算子として標準の書き方。最後のデータ引数がパイプライン入力になる設計。",
    "code": "users |> from |> filter active |> map name |> collect"
  },
  "tuples-multiple-returns": {
    "status": "yes",
    "note": "組 (product) があり、依存対 `(x : a, b x)` も書ける。複数の値を返すのは組で自然に行う。",
    "code": "let pair := (3, [7, 5, 12])\n// (n : nat, array u8 n) という依存対でもある"
  },
  "design-by-contract": {
    "status": "yes",
    "note": "依存型で事前条件・事後条件を型に直接書ける。契約プログラミングの専用構文ではないが、それを包含するより強い仕組み。証明は Tono ソルバが担う。",
    "code": "// 「長さ2以上のスライス」を型で要求すれば\n// 呼び出し側は条件を満たす証明を渡す必要がある"
  },
  "mixin-traits": {
    "status": "no",
    "note": "クラス・継承・ミックスインの仕組みはない。辞書 (property) によるアドホック多相で代替する設計。",
    "code": "// 該当機能なし"
  },
  "variables": {
    "status": "yes",
    "note": "`let x := ...` で束縛。関数型なので再代入ではなく新しい束縛で影響範囲を限定する。変更は mut 借用経由。",
    "code": "let total := worth gold + worth silver * 3\nlet total := total + 1  // 前の名前を隠す新しい束縛"
  },
  "functions": {
    "status": "yes",
    "note": "関数は `| 引数 -> 本体` の節で書き、型シグネチャを `:` で付ける。言語の中心要素。",
    "code": "let worth : coin -> u32 :=\n  | copper -> 1\n  | silver -> 20\n  | gold   -> 400"
  },
  "classes-inheritance": {
    "status": "no",
    "note": "クラスも継承もない。関数型 + 依存型の設計で、レコードと辞書で表現する。",
    "code": "// 該当機能なし。レコード + 辞書 (property) で書く"
  },
  "exceptions": {
    "status": "no",
    "note": "例外機構はない。失敗は `fail` エフェクトか option/result で型に現れ、ハンドラで処理する。例外より静的に厳しい設計。",
    "code": "// fail エフェクトが型に現れる\n// ハンドラで捕捉して継続する"
  },
  "enums-adt": {
    "status": "yes",
    "note": "直和型が ADT で、依存型つきなので添字つきの帰納型 (indexed family) や高次帰納型まで書ける。普通の enum の遥か先まで行く。",
    "code": "let shape := (\n  | circle f64\n  | rect f64 f64\n)"
  },
  "type-inference": {
    "status": "yes",
    "note": "制約解決ベースの推論。単独の `| x -> x * 2` は入力型が決まらないので注記が要るが、文脈から決まるものは省略できる。依存型なので完全な推論は理論上不可能で、境界では明示が要る設計。",
    "code": "let twice : u32 -> u32 := | x -> x * 2\n// 型シグネチャを書けば本体は推論される"
  },
  "loops": {
    "status": "partial",
    "note": "ループ構文がない (明記されている)。再帰か イテレータ/トラバーサルで書く。関数型の流儀。",
    "code": "// while/for はない。再帰か iter の fold/map で書く"
  },
  "arrays-literals": {
    "status": "yes",
    "note": "`[7, 5, 12]` のように配列リテラルが書ける。長さを型に持たせられるのが独自性。",
    "code": "let xs := [7, 5, 12]\n// 長さは型に現れうる (array u8 3 等)"
  },
  "maps-literals": {
    "status": "partial",
    "note": "std にマップと集合の章があるが、リテラル専用構文の有無は公開情報から未確認。ライブラリで構築する形。",
    "code": "// std の map を使う。リテラル構文は未確認"
  },
  "lambdas": {
    "status": "yes",
    "note": "すべての関数が本質的にラムダ (節) なので当然ある。",
    "code": "let inc := | x -> x + 1"
  },
  "default-varargs": {
    "status": "partial",
    "note": "デフォルト引数は辞書ベースのデフォルト機構で扱う方向。可変長引数はリストを渡すのが関数型の流儀で、専用構文は確認できていない。",
    "code": "// 可変長はリストで受けるのが普通"
  },
  "regex-literal": {
    "status": "partial",
    "note": "正規表現は仕様 (50-regex) と std にあるが、リテラル構文ではなくライブラリとして提供される。",
    "code": "// std の regex を使う。専用リテラルではない"
  },
  "modules": {
    "status": "yes",
    "note": "モジュールは依存積の仕組みで表された値で、`env.core` / `env.std` 等の階層から必要なものだけ取り込む。公開の許可 (grant) で可視性を制御する。",
    "code": "let env.core.(num.(u32), text.(string))\n// 必要な名前だけを階層から取り込む"
  },
  "casting-conversion": {
    "status": "partial",
    "note": "暗黙の拡大・縮小は一切ない (仕様で明記)。変換は明示的で、縮小は失敗しうる。厳しい部類。",
    "code": "// u32 への変換は明示的に書く\n// 暗黙の widen/narrow は仕様で禁止"
  },
  "visibility": {
    "status": "yes",
    "note": "デフォルト非公開で、`let {pub} env.package.json.parser.parse` のような `{pub}` つき再エクスポートで公開面を明示的に構成する。ファイルを足しただけでは公開されず、親モジュールが子の束縛を選んで公開する設計。",
    "code": "let {pub} env.package.json.parser.parse\n// json.parse だけを公開し、json.parser パス自体は隠せる"
  },
  "custom-operators": {
    "status": "partial",
    "note": "記号演算子は仕様で定義されたものが中心 (`& | ^ ~ **` 等)。ユーザー定義の新規演算子については公開情報で未確認。",
    "code": "// & | ^ ~ ** は仕様の演算子。新規定義は未確認"
  },
  "type-narrowing": {
    "status": "yes",
    "note": "パターン照合とガードで型が絞られ、ガードが証明として使えるのが独自性。`2 ≤ len` のガードで添字アクセスが許可される。",
    "code": "| xs when 2 <= slice.len xs -> xs[0] + xs[1]\n// ガード成立下では境界証明が自動で効く"
  },
  "ffi-c-interop": {
    "status": "yes",
    "note": "ABI 仕様 (35-abi) と foreign peer の相互運用テストがある。freestanding ターゲット含め C ABI での連携が設計されている。",
    "code": "// extern で C ABI と相互運用。両方向のテストが規定されている"
  },
  "eval": {
    "status": "no",
    "note": "言語内で文字列を評価する eval はない。コンパイル言語で、ビルド時評価は comptime が担う。",
    "code": "// 該当機能なし"
  },
  "inheritance-control": {
    "status": "no",
    "note": "継承がないので制御する対象がない。final/sealed 相当の概念は不要な設計。",
    "code": "// 該当機能なし (継承がない)"
  },
  "multiple-dispatch": {
    "status": "no",
    "note": "Julia 型の多重ディスパッチはない。オーバーロードはあるが静的な解決。",
    "code": "// 該当機能なし"
  },
  "records-structs": {
    "status": "yes",
    "note": "レコードは依存積で、後のフィールドが前のフィールドの型に依存できる (依存レコード)。普通の struct を超える表現力。",
    "code": "// 依存フィールドを持てる: 前のフィールドを型で参照できる"
  },
  "properties-accessors": {
    "status": "partial",
    "note": "フィールドの射影関数 (projection) が自動で得られる。getter/setter の専用構文は関数型なのでない。",
    "code": "// book.title でフィールドにアクセス (射影)"
  },
  "implicit-conversions": {
    "status": "no",
    "note": "暗黙変換は仕様で明確に禁止されている (widening も narrowing もない)。意図的な設計判断。",
    "code": "// 該当機能なし (仕様で禁止)"
  },
  "for-comprehension": {
    "status": "partial",
    "note": "専用の内包構文はないが、イテレータの合成とエフェクトハンドラで同じ領域をカバーする。",
    "code": "// |> パイプラインで map/filter を合成する"
  },
  "concurrency-primitives": {
    "status": "yes",
    "note": "ロック・アトミック・チャネル・構造化並行が仕様化され、メモリモデル (happens-before, 5段の ordering) まで定義されている。キャンセレーションの意味論が厳密なのが特徴。",
    "code": "// spawn/join/race/チャネル/ロックが揃う\n// cancel の意味論まで仕様で定義"
  },
  "numeric-literals": {
    "status": "yes",
    "note": "リテラルは正確な係数・基数・指数を保持し、`0x1.8p+1` のような16進浮動小数も書ける。`42u32` のようなサフィックスは意図的に拒否され `u32 42` と書く。",
    "code": "// 0x1.8p+1 は 3 (正確な有理数として扱われる)\n// u32 42 とコンストラクタで幅を指定する"
  },
  "labels-goto": {
    "status": "no",
    "note": "goto はない。構造化された制御フローと再帰で書く。",
    "code": "// 該当機能なし"
  },
  "unsigned-integers": {
    "status": "yes",
    "note": "符号なしは u1 から u65535 まで任意の幅が取れる (1〜65535bit!)。nat は任意精度。幅の自由度は全言語でも異例。",
    "code": "// u8, u32 はもちろん u1 や u13 という幅も作れる\n// 固定幅は 1〜65535 bit"
  },
  "function-overloading": {
    "status": "partial",
    "note": "エクスポートされたオーバーロードの仕様 (42-inference) がある。決定的な推論と組み合わせる設計で、自由な多重定義というより規律ある解決。",
    "code": "// オーバーロードは決定的に解決される仕様"
  },
  "partial-application": {
    "status": "yes",
    "note": "部分適用があり、供給済みの値を保持する。所有権を消費するキャプチャは高々1回の呼び出しになる規則まで定義されている。",
    "code": "let add x y := x + y\nlet inc := add 1  // 部分適用"
  },
  "spread-rest": {
    "status": "partial",
    "note": "spread の束縛が最近のコミットで精緻化されている (ストレージコストの命名)。詳細は pre-alpha で流動的。",
    "code": "// spread の仕様は開発中"
  },
  "bitwise-ops": {
    "status": "yes",
    "note": "`&`, `|`, `^`, `~` がビット演算。`**` は冪乗でビット演算と区別されている。",
    "code": "let flags := a & b | c ^ ~d"
  },
  "effect-handlers": {
    "status": "yes",
    "note": "代数的エフェクトとハンドラが言語の中核。`/ rate` のように関数型にエフェクト行が現れ、`with` でハンドラを置く。継続 k を受け取る本格仕様 (ただし one-shot で保存不可)。この行の最強格の一つ。",
    "code": "let total : u32 -> u32 / rate :=\n  | net -> net + div (net * rate ()) 100\n\n// with taxed 10 でハンドラを置く\n// (rate () k) -> k percent で継続に税率を渡す"
  },
  "string-unicode": {
    "status": "yes",
    "note": "Unicode アルゴリズムの仕様 (49-unicode) があり、テキストビューの仕組みで部分的な文字列も扱える。UTF-8 周りは stdlib の章に詳しい。",
    "code": "// text は unicode 対応。view でコピーなしに部分文字列"
  },
  "value-vs-reference": {
    "status": "yes",
    "note": "値は値で、参照は借用 (`ref`/`mut`) として型に明示される。コピーできるかは型に依存し、暗黙の参照化や参照カウントはないと明記されている。",
    "code": "// ref book は借用、book は所有権ごと移動\n// 暗黙の clone/heap 昇格/RC はない (仕様で明記)"
  },
  "equality-semantics": {
    "status": "yes",
    "note": "等しさが cubical のパス型 `x = y` で、定義的等しさ (refl)・決定可能な判定 `decide`・命題 `is_prop` まで型理論の完全な階層がある。`=` は比較ではなくパス型を作る点に注意。全言語で最も深い部類。",
    "code": "// x = y はパス型 (比較ではない)\n// decide (x = y) は yes h / no k の判定\n// NaN は数値比較で自身と等しくないが refl は立つ"
  },
  "expression-oriented": {
    "status": "yes",
    "note": "すべてが式で、ブロックの最後の式が値になる。文と式の区別がない関数型の設計。",
    "code": "let result :=\n  let x := compute\n  transform x  // 最後の式がブロックの値"
  },
  "type-alias-newtype": {
    "status": "yes",
    "note": "型に名前を付けられる。新しい型として区別する newtype 的方向も依存型で自然に書ける。",
    "code": "let user_id := u64  // エイリアス的な命名"
  },
  "delegation": {
    "status": "partial",
    "note": "Kotlin 型の委譲構文はない。辞書 (property) の実装を供給する方向で代替する。",
    "code": "// 専用構文なし。辞書で操作を供給する"
  },
  "bounds-checking": {
    "status": "yes",
    "note": "境界検査が言語の売りで、ガードの条件からコンパイラが証明できれば実行時検査すら要らない。証明できない場合は動的検査か拒否。この行の最強格。",
    "code": "| xs when 2 <= slice.len xs ->\n  xs[0] + xs[1]  // 境界検査は証明済みなので不要"
  },
  "gc-memory": {
    "status": "yes",
    "note": "GC は一切ない。所有権+借用+アリーナによる確定的管理で、解放時点は仕様で定義される。Rust と同じカテゴリで、さらにアリーナを見積もる仕組みもある。",
    "code": "// GC なし。所有者がスコープを抜けると確定的に解放\n// アリーナでメモリ領域を事前に見積もれる"
  },
  "shadowing": {
    "status": "yes",
    "note": "後の局所束縛で前の名前を隠せる。`let x := x` の右辺は外側の x を参照する。",
    "code": "let x := 1\nlet x := x + 1  // 外側の x を読んで新しい x を隠す"
  },
  "gradual-typing": {
    "status": "no",
    "note": "動的型付けとの混合はない。完全な静的型付けで、依存型まで行く硬派な設計。",
    "code": "// 該当機能なし"
  },
  "simd-vectors": {
    "status": "yes",
    "note": "`simd u32 4` のような明示的なベクトル型が ABI 仕様に登場する (要素型×レーン数)。自動ベクトル化はスカラーの意味論 (オーバーフロー・レーン順序・端数処理) を保持することが仕様で厳密に要求される。",
    "code": "let words : ref (slice u8 32) -> simd u32 8 := ...\nlet sha256_rounds : has sha256 -> simd u32 4 -> simd u32 4"
  },
  "assertions": {
    "status": "partial",
    "note": "表明というより依存型による証明が本筋。実行時の assert 相当は失敗エフェクトで書く方向。",
    "code": "// 証明は型で持つ。実行時チェックは fail で書く"
  },
  "nested-local-functions": {
    "status": "yes",
    "note": "関数はどこでも束縛できるのでネストもローカル定義も自由。",
    "code": "let outer :=\n  let helper := | x -> x * 2\n  helper 21"
  },
  "annotations-decorators": {
    "status": "partial",
    "note": "デコレータ構文はない。コンパイラへの指示は `// ^?` のようなクエリや comptime で表す方向。詳細は未確認。",
    "code": "// // ^? でカーソル位置の型を問い合わせる"
  },
  "statics-singletons": {
    "status": "partial",
    "note": "グローバルな可変シングルトンという概念は薄く、モジュールの値として共有する。可変状態はリージョンつきで管理する設計。",
    "code": "// モジュールの値として共有。可変は state エフェクトつき"
  },
  "raw-multiline-strings": {
    "status": "partial",
    "note": "文字列とバイト列はドキュメントに章があるが、raw/複行の専用構文は公開情報から未確認。",
    "code": "// 未確認"
  },
  "pointers-references": {
    "status": "yes",
    "note": "`ref t` (共有借用)・`mut t` (排他借用)・リージョンつき `ref {r} t` が型に現れる。生ポインタは unsafe 境界の内側。参照が型に見える点は Rust 同様で、リージョンの命名はより明示的。",
    "code": "let pick : ref t -> ref t -> ref t\nlet left : ref {r} t -> ref t -> ref {r} t\n// リージョン名で借用元と結果を結び付ける"
  },
  "concepts-constraints": {
    "status": "yes",
    "note": "制約は辞書 (property) で表し、法則 (laws) まで含められる。C++ concepts や Rust trait bound に相当しつつ、法則を検査できるのは先進的。",
    "code": "// summable A のような性質を要求し、法則も検査できる"
  },
  "significant-whitespace": {
    "status": "yes",
    "note": "インデントがブロックを表す。`;` で明示する形もあるが、基本的には字下げが構文。",
    "code": "let main :=\n  | () ->\n    let x := 1\n    println \"${x}\"\n    x"
  },
  "homoiconicity": {
    "status": "no",
    "note": "コードとデータが同じ形ではない。クォート/スプライスはあるがホモイコニックではない。",
    "code": "// 該当機能なし"
  },
  "doc-comments": {
    "status": "partial",
    "note": "ドキュメント文化はある (サイト自体が詳細) が、言語内の doc comment 仕様は公開情報から未確認。",
    "code": "// 未確認"
  },
  "conditional-compilation": {
    "status": "partial",
    "note": "ターゲット選択 (target selection) の仕様があり、機能に応じたコードの選択は検査される。C の #ifdef 的なものではなく comptime/ターゲットで制御する方向。",
    "code": "// ターゲット機能に応じた選択は仕様で検査される\n// ホストの偶然の機能で選んではいけない規則"
  },
  "weak-references": {
    "status": "no",
    "note": "参照カウントがないので弱参照という概念自体がない。所有権ベースの管理。",
    "code": "// 該当機能なし"
  },
  "resource-cleanup": {
    "status": "yes",
    "note": "確定的破棄が言語の保証で、キャンセル時のクリーンアップ規則 (「取得が先にコミットしたら新しい所有者が必ず1回片付ける」) まで仕様化されている。",
    "code": "// スコープを抜けると逆順で破棄\n// キャンセルされても獲得済みの資源は必ず1回片付く"
  },
  "serialization": {
    "status": "partial",
    "note": "std に JSON と CSV の章がある。型からの自動 derive は reflection の仕組みで方向づけられているが pre-alpha で限定的。",
    "code": "// std の JSON/CSV を使う"
  },
  "builtin-testing": {
    "status": "partial",
    "note": "テストの章が std にあり、リポジトリ自体が巨大な検証基盤 (conformance corpus) を持つ文化。言語組み込みのテスト構文かは未確認。",
    "code": "// std のテスト機構を使う"
  },
  "datetime": {
    "status": "partial",
    "note": "std に「数、金額、日付と時刻」の章がありライブラリとして用意される。言語組み込みではない。",
    "code": "// std の日付時刻ライブラリを使う"
  },
  "units-of-measure": {
    "status": "partial",
    "note": "組み込みの単位系はないが、依存型で「単位つきの数」を型として表現できる。F# のような専用機構ではない。",
    "code": "// 依存型で単位を型レベルにエンコードする方向"
  },
  "reified-generics": {
    "status": "partial",
    "note": "ジェネリクスは単相化方向で型情報は消えるが、comptime で型を値として扱えるため「実行時に型を問う」相当のことは staged に書ける。",
    "code": "// 型はコンパイル時の項として扱える"
  },
  "hot-code-reload": {
    "status": "no",
    "note": "ホットリロードの仕組みはない。",
    "code": "// 該当機能なし"
  },
  "distributed-nodes": {
    "status": "no",
    "note": "分散ノードの組み込み機構はない。",
    "code": "// 該当機能なし"
  },
  "stm": {
    "status": "no",
    "note": "STM はない。ロック・チャネル・アトミックと構造化並行で制御する設計。",
    "code": "// 該当機能なし"
  },
  "persistent-data-structures": {
    "status": "partial",
    "note": "関数型言語なので永続データは自然な方向だが、標準での保証は公開情報から未確認。",
    "code": "// 未確認"
  },
  "channel-select": {
    "status": "partial",
    "note": "race で最初の結果を選ぶ仕組みがあり、チャネルのコミット規則もある。select 専用構文かは未確認だが race が相当の役割。",
    "code": "// race で最初の端末結果を選び、負けた側はキャンセルされる"
  },
  "doctest": {
    "status": "partial",
    "note": "ドキュメント内の例を実行する文化はサイト全体に見られるが、言語組み込みの doctest 機構は未確認。",
    "code": "// 未確認"
  },
  "symbol-atoms": {
    "status": "no",
    "note": "アトム・シンボルの専用型はない。直和型の構築子が同等の役割を型安全に果たす。",
    "code": "// 構築子で代替する"
  },
  "multiple-inheritance": {
    "status": "no",
    "note": "継承がないのでない。",
    "code": "// 該当機能なし"
  },
  "inline-assembly": {
    "status": "partial",
    "note": "freestanding (OS なし) ターゲットやボード起動の仕様があるので低レベル出力は可能な設計だが、インラインアセンブリ構文の有無は公開情報から未確認。",
    "code": "// 未確認"
  },
  "effect-injection": {
    "status": "yes",
    "note": "エフェクトはハンドラで供給する仕組みで、呼び出し側に要求を転送する設計そのもの。`with` でハンドラを置くところが注入点。型で何が供給済みか追える。",
    "code": "with taxed 10\n  total 200\n// rate の供給をハンドラが担う\n// (rate, e) -> e で処理済みが型に現れる"
  },
  "property-testing": {
    "status": "partial",
    "note": "法則 (laws) を型クラス的な辞書に含められる設計で、性質の検査は言語の方向性に組み込まれている。QuickCheck 型の生成ベーステストかは未確認。",
    "code": "// 法則は辞書に含められ、goal query で未証明を報告できる"
  },
  "model-checking": {
    "status": "partial",
    "note": "依存型の証明 (Tono ソルバ) はモデル検査とは別物だが、それ以上の保証を与える方向。TLA+ 型の状態遷移列挙ではない。",
    "code": "// 証明は Tono が担う。状態機械の列挙型検査ではない"
  },
  "query-comprehension": {
    "status": "no",
    "note": "SQL 統合のクエリ構文はない。",
    "code": "// 該当機能なし"
  },
  "single-binary": {
    "status": "yes",
    "note": "ネイティブコードにコンパイルされ、ランタイムも薄い。freestanding (OS なし環境) すら対象なので依存の少なさは設計の中核。",
    "code": "// ネイティブビルド。freestanding ターゲットさえある"
  },
  "compile-speed": {
    "status": "partial",
    "note": "pre-alpha で性能実績はこれから。依存型の証明コストがあるため、コンパイル速度は設計上のトレードオフになりうる。",
    "code": "// pre-alpha。実測情報はまだない"
  },
  "startup-time": {
    "status": "yes",
    "note": "ネイティブで GC もランタイム初期化も薄いので起動は速い設計。実測は pre-alpha でこれから。",
    "code": "// ネイティブ+軽量ランタイムで起動は速い設計"
  },
  "cross-compile": {
    "status": "yes",
    "note": "x86_64 Linux・Apple silicon・Wasm・freestanding ボードとターゲットが明示され、ホストとターゲットは厳密に分離される仕様。",
    "code": "// ターゲットは明示指定。ホストの機能で accidental に選ばない規則"
  },
  "stdlib-batteries": {
    "status": "partial",
    "note": "std にテキスト・JSON・CSV・正規表現・HTTP・日付・テストの章があるが、pre-alpha で充実度はこれから。設計の網羅性は高い。",
    "code": "// env.std に主要ライブラリ。成熟度は pre-alpha"
  },
  "official-tooling": {
    "status": "partial",
    "note": "lyr CLI・LSP/フォーマッタ (editor 対応)・Playground・夜間ビルドがある。pre-alpha だがツールへの投資は本格的。",
    "code": "// lyr run/check, LSP, Playground がある"
  },
  "memory-efficiency": {
    "status": "yes",
    "note": "GC なし・所有権ベース・レイアウトは niche 最適化つきで仕様化。必要な分だけ使う設計で、組み込み・OS カーネルすら対象。",
    "code": "// niche 最適化つきレイアウト。option の表現すら最小化される"
  },
  "gc-pause-latency": {
    "status": "yes",
    "note": "GC がないので停止は構造的に存在しない。確定的破棄で予測可能性は最高部類。",
    "code": "// GC なし。破棄は確定的で停止はない"
  }
};

for (const e of EXPRESSIONS) {
  const n = LYREN_ENTRIES[e.id];
  if (n) e.entries.lyren = n;
}
