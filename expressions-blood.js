// Blood (pre-alpha) のエントリ。公式ガイド (blood guide language/effects/ownership/ 等) に基づく。
// pre-alpha なので仕様は変わりうる。根拠: https://github.com/anomalyco/blood

const BLOOD_ENTRIES = {
  "union-types": {
    "status": "yes",
    "note": "enum がペイロードつきの完全な ADT で、ユニオン型そのもの。`.Some(x)` のようなドット始まりのバリアント構文が特徴で、match の網羅性検査もある。型名を書くか型が分かる場所では `.Paid { at: u64 }` のように短く書ける。",
    "code": "@derive(Copy, Eq, Show)\npub enum Status {\n    Open,\n    Paid { at: u64 },\n    Cancelled(str),\n}\n\nfn describe(s: Status) -> str {\n    match s {\n        .Open => \"open\",\n        .Paid { at } => \"paid at $at\",\n        .Cancelled(reason) => \"cancelled: $reason\",\n    }\n}"
  },
  "literal-types": {
    "status": "partial",
    "note": "リテラル型はないが、refinement 型 (`where` 句) で値の範囲を型に埋め込める。`type Percent = u64 where self <= 100` のように書くと、範囲外のリテラルはコンパイル時に拒否され、実行時入力は `.check` で検証できる。単一のリテラル値そのものを型にする TS の `\"red\"` 型とは発想が違うが、実用上の動機 (無効な値を型で排除する) はこちらの方が強くカバーする。",
    "code": "// 範囲つきの型。範囲外リテラルはコンパイルエラー\ntype Percent = u64 where self <= 100\n\nlet ok: Percent = 80        // 通る\n// let ng: Percent = 120    // コンパイル時に拒否\n\n// 実行時入力は check で Option に\nfn parse(n: u64) -> str {\n    match Percent.check(n) {\n        .Some(p) => \"valid: $p\",\n        .None => \"out of range\",\n    }\n}"
  },
  "pattern-matching": {
    "status": "yes",
    "note": "`match` は網羅性がコンパイル時に強制される式。タプルの同時マッチ、ガード (読み取り専用に限る)、`..` での残り無視が使える。範囲パターンやスライスパターンはない。`is` による単発の判定と束縛もある。",
    "code": "match (a, b) {\n    (.Some(x), .Some(y)) => x + y,\n    (.Some(x), .None) if x > 0 => x,\n    _ => 0,\n}\n\n// 単発なら is / let-else\nif x is .Some(v) { use(v) }\nlet .Some(v) = x else { return }"
  },
  "raii": {
    "status": "yes",
    "note": "GC がなく所有権ベースなので、値はスコープを抜けた時点で確定的に破棄される。`linear` 型は「必ず1回だけ解放処理を通る」ことをコンパイラが検査し、ファイル記述子やタスクなどに使われる。`defer` / `errdefer` が解放処理の定石。",
    "code": "fn write_line(path: str, line: str) -> () needs { std.sys.Fs } fails { std.sys.IoError } {\n    let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?\n    defer std.sys.Fs.close_quiet(move fd)\n    std.sys.Fs.write_all(fd, line)?\n    // 正常終了でも ? による早期復帰でも defer が走る\n}"
  },
  "operator-overloading": {
    "status": "partial",
    "note": "`==`/`!=` は `std.Eq`、`<`/`<=`/`>`/`>=` は `std.Ord` の実装にディスパッチされるので、これらの意味は型ごとに変えられる (多くは `@derive` で生成)。ただし算術演算子のオーバーロードは明示的に否定されていて (`No arithmetic overloads`)、新しい演算子の定義もできない。",
    "code": "@derive(Eq, Ord)  // == と < が使えるようになる\npub struct Version {\n    major: u64,\n    minor: u64,\n}\n\n// a + b を独自型に定義する方法はない。\n// Vec 的な操作は名前つき関数で書く文化"
  },
  "ownership": {
    "status": "yes",
    "note": "言語の中核。Rust と違いライフタイム注釈が一切ない代わりに、呼び出し側で `mut`/`move` を書く方式。借用は `view`、複製は明示的な `.clone()`、所有権の移動は `move`。「1つの writer か多数の reader」をコンパイル時に検査し、`use_after_move` や `live_view` などのエラーで弾く。",
    "code": "fn consume(move xs: Vec<u64>) -> u64 { xs.len().to_u64() }\nfn read(xs: Vec<u64>) -> u64 { xs.len().to_u64() }  // 読み借用\nfn edit(mut xs: Vec<u64>) -> () { xs.push(1u64) }   // 排他借用\n\nlet v = Vec.new<u64>()\nedit(mut v)       // 呼び出し側にも mut と書く\nread(v)\nconsume(move v)   // この後 v は使えない"
  },
  "zero-cost-abstraction": {
    "status": "yes",
    "note": "ネイティブコードにコンパイルされ、GC も隠れた参照カウントもない。`Vec` は 24 バイト、`str` は 23 バイト以下ならインライン、`@repr(C)` で C と同じレイアウト、`@align(128)` や `@derive(std.SoA)` によるメモリレイアウト制御もある。境界チェックは残るが、長さチェックがあるループではコンパイラが除去する。",
    "code": "@repr(C) @derive(abi.C, Copy)\npub struct Quad {\n    rect: simd<f32, 4>,   // SIMD レジスタに載る\n    color: u32,\n}\n\n@align(128)  // キャッシュラインをまたがせない\npub struct Counter { n: std.sync.Atomic<u64> }"
  },
  "integer-overflow": {
    "status": "yes",
    "note": "`+` `-` `*` はデフォルトでオーバーフローをトラップする (リリースビルドでも検査が残る)。`@overflow(wrap)` を関数につけると wrapping 動作に切り替わる。ただし整数キャスト (`to_u64()` 等) はトラップせず黙って wrap するので、そこは `std.num.clamp` などで自分で制限する流儀。",
    "code": "fn add(a: u64, b: u64) -> u64 {\n    a + b  // オーバーフローすると trap (integer_overflow)\n}\n\n@overflow(wrap)\nfn hash_step(a: u64, b: u64) -> u64 {\n    a * 31u64 + b  // wrap する (意図的な場合向け)\n}\n\n// キャストは黙って wrap: (-4).to_u64() は巨大な値になる\nlet clamped = std.num.clamp(n, 0, 255).to_u8()"
  },
  "utility-types": {
    "status": "partial",
    "note": "TS のような型レベルの写像 (Partial/Record 等) はない。ただし `@derive` が「型をコンパイル時に検査してコードを生成する」仕組みなので、型からコードを写像する方向は強い。型から型を作る方向の仕組みは generics と `@derive` の組み合わせで部分的にカバーする程度。",
    "code": "// derive は型の構造をコンパイル時に見てコード生成する\n@derive(Copy, Eq, Show, std.json.Codec)\npub struct User {\n    name: str,\n    age: u64,\n}\n// JSON の encode/decode、Eq、Show が自動実装される。\n// 型レベルで別の型を合成する機能はない"
  },
  "template-literal-types": {
    "status": "no",
    "note": "文字列リテラルを型レベルで合成する仕組みはない。そもそも文字列の型レベル表現自体がなく、型システムは nominal な構造型+refinement に留まる。この種のメタプログラミングは `@derive` によるコンパイル時コード生成で代替する方向。",
    "code": "// 該当機能なし。\n// 文字列をキーにした型安全なマッピングが欲しい場合は\n// enum + match で網羅性を持たせるのが Blood 流"
  },
  "structural-typing": {
    "status": "no",
    "note": "nominal typing (名前ベース)。同じ構造の struct でも名前が違えば別型。サービス (`service`/`layer`) は構造ではなく明示的な宣言と `provide` で結線する。`type X = u64 where ..` の refinement も名前つきの別型として扱われる。",
    "code": "pub struct Point { x: f64, y: f64 }\npub struct Size  { x: f64, y: f64 }  // 構造は同じでも別型\n\n// fn dist(p: Point) に Size は渡せない。\n// 汎用に受けたければ generics + trait で書く"
  },
  "multithreading": {
    "status": "yes",
    "note": "`std.tasks.PoolTasks` が OS スレッドで、`scope`/`fork` の構造化並行で使う。CPU 並列には `par_map`/`par_for_chunks_mut` など work-stealing の並列プリミティブが標準装備。ワーカー間で共有できるのは `Mutex`/`Atomic` などの shareable な値だけという縛りが型ではなくサービスの capability で表現されている。",
    "code": "provide { std.tasks.PoolTasks } {\n    let results = std.tasks.par_map(items) { x => heavy(x) }\n    // 順序保持。幅は OS スレッド数\n\n    scope {\n        let t = fork { compute() }\n        other_work()\n        let r = std.tasks.Task.join_ok(move t)\n    }  // scope を抜ける時に全タスク join される\n}"
  },
  "multiprocess": {
    "status": "partial",
    "note": "プロセス操作はホストサービス (`std.sys.Process` 系) として capability ベースで提供される。言語機能というより std のサービスだが、`caps` による権限制御まで型システムレベルで統合されているのが特徴。分散/プロセス間通信のための専用構文はない。",
    "code": "// caps に .Process が必要。service 経由で使う\nfn run(cmd: str) -> () needs { std.sys.Process } fails { std.sys.IoError } {\n    // 子プロセスの spawn/待機は std.sys.Process の op 経由\n}"
  },
  "compile-time-eval": {
    "status": "yes",
    "note": "`@derive` が「Blood 関数をコンパイル時に呼んでコード生成する」仕組みで、JSON/CLI/HTTP などのコードを型から生成できる。`const` 評価もあり、`@budget` を const に付けるとコンパイル時にエラーにできる。Zig の comptime ほど全面化はしていないが、コード生成の方向は公式の筋。",
    "code": "// derive はコンパイル時に走るユーザー定義可能なコード生成\n@derive(cli.Command)  // コマンドライン解析コードを生成\npriv struct Cli {\n    @cli.Command(default: \"8080\", help: \"port\") port: u16,\n}\n\npriv const LIMIT: u64 = 5_000  // コンパイル時定数"
  },
  "dependent-types": {
    "status": "partial",
    "note": "完全な依存型はないが、refinement 型がその入り口にあたる。`type Percent = u64 where self <= 100` は「型が値の述語を伴う」仕組みで、リテラルはコンパイル時に、実行時値は `.check` で検証される。Idris のような「型が値に依存する」記述はできないが、契約 (`requires`/`ensures`) と合わせて実用的な範囲はカバーする。",
    "code": "type Percent = u64 where self <= 100\n\nfn resize(p: Percent) -> () requires true ensures { r => true } {\n    // requires/ensures の契約は runtime 検査。\n    // 型チェッカが恒真を証明する仕組みはない\n}"
  },
  "higher-kinded-types": {
    "status": "no",
    "note": "`Vec<T>` のような具体型コンストラクタはあるが、`F<_>` を型パラメータに取る高階カインド多相はない。trait も associated types や generic trait methods がない最小限のものなので、型クラス的な抽象化の表現力は限られる。",
    "code": "// 該当機能なし。\n// map を共用コンテナ一般に書くことはできず、\n// Vec<T> など個別の型ごとの関数になる"
  },
  "null-safety": {
    "status": "yes",
    "note": "null が言語に存在せず、`Option<T>` がプレリュードで常に使える。`??` でデフォルト、`?` で早期復帰、`if x is .Some(v)` での束縛と、周辺構文も揃っている。null が出てくるのは FFI 境界だけで、そこでも `Option<std.ffi.Ptr<T>>` と Option で包むことが強制される設計。",
    "code": "fn head(xs: Vec<u64>) -> Option<u64> {\n    if xs.len() == 0 { .None } else { .Some(xs[0]) }\n}\n\nfn first_or_zero(xs: Vec<u64>) -> u64 {\n    head(xs) ?? 0u64   // None なら 0\n}\n\n// FFI: NULL を渡しうる C の関数は Option<Ptr<T>> で受ける"
  },
  "typed-errors": {
    "status": "yes",
    "note": "言語の目玉の1つ。`fails { E }` が関数シグネチャの一部で、宣言にない失敗は `unhandled_failure` としてコンパイルエラー。`?` で伝播、`??` でデフォルト、`try/catch` でバリアント単位のパターンマッチによる回収ができる。catch の網羅性も検査され、残りは `_ => ?` で再送出する流儀。",
    "code": "@derive(Copy, Show) struct TooBig { n: u64 }\n\nfn checked(n: u64) -> u64 fails { TooBig } {\n    if n > 100 { fail TooBig { n } } else { n }\n}\n\nfn use_it(x: u64) -> u64 fails { TooBig } {\n    let a = checked(x)?          // 伝播\n    a + (checked(x) ?? 100)      // 失敗時は 100\n}\n\n// try { checked(x)? } catch { TooBig { .. } => 100 }"
  },
  "immutability-default": {
    "status": "no",
    "note": "逆。`let` は mutable がデフォルトで、再代入は自由。イミュータブルにしたければ `const` を使う。関数の引数はデフォルトで読み取り借用なので「関数をまたぐと読み取り専用」という別軸の不変性はあるが、ローカル変数は素直に mutable。Rust の `let` (immutable デフォルト) と真逆の設計判断。",
    "code": "let count = 0\ncount = count + 1   // let は mutable。再代入できる\n\nconst LIMIT: u64 = 100  // 不変にしたければ const\n\n// ただし fn f(xs: Vec<u64>) の引数は読み取り借用で、\n// 中身を変えたければ mut xs と宣言し呼び出し側も mut と書く"
  },
  "async-concurrency": {
    "status": "yes",
    "note": "async/await ではなく構造化並行 (structured concurrency) が全面の設計。`scope` が全部のタスクを join してから返り、`fork`/`all`/`race`/`with_timeout` で合成する。キャンセルも CancelToken 経由で統一。テスト時は VM ファイバー上で決定的に動かせる (`std.tasks.Tasks.Deterministic`) のが独特。",
    "code": "scope {\n    let a = fork { fetch(url1) }\n    let b = fork { fetch(url2) }\n    // scope を抜けるまでに両方 join される\n}\n\n// タイムアウトつき\ntry {\n    with_timeout(std.time.seconds(5)) { slow_call() }\n} catch {\n    std.tasks.Timeout => fallback(),\n}"
  },
  "macros": {
    "status": "yes",
    "note": "`@derive` がコンパイル時メタプログラミングの中核。「Blood 関数をコンパイル時に呼び、型の構造を見てコードを生成する」方式で、JSON コーデック・CLI パーサ・C ABI 宣言などが derive として提供され、ユーザーも書ける。衛生的な構文マクロというよりコード生成器フレームワーク。",
    "code": "@derive(Copy, Eq, Show, std.json.Codec, cli.Command)\npub struct Args {\n    @cli.Command(default: \"8080\") port: u16,\n}\n// JSON encode/decode、Eq、Show、CLI 解析が全て自動生成。\n// derive 関数はユーザー定義もできる (compile-time codegen)"
  },
  "extension-methods": {
    "status": "no",
    "note": "メソッドは `fn T.f(..)` の形で型に紐付けて定義するが、可視性の規則 (`priv` は同じ namespace/パッケージ) から、他人の型にあとからメソッドを足す仕組みはないと読める。Kotlin の extension function や C# の拡張メソッドに相当するものはドキュメントにない。",
    "code": "// メソッドは型と同じパッケージで定義するスタイル\npub fn Line.total(l: Line) -> u64 { l.qty * 3u64 }\n\n// 外部パッケージの型に後から生やす仕組みはない"
  },
  "named-arguments": {
    "status": "partial",
    "note": "関数に名前付き引数はないが、独特の代替がある。「ラベル引数は1個の struct パラメータを埋める」ルールで、`list(\"ab\", offset: 5)` は `list(\"ab\", .{ offset: 5 })` の糖衣。struct フィールドにデフォルト値を書けるので、事実上「名前付き・省略可能な引数」として機能する。ラベルはパラメータ名ではない点に注意。",
    "code": "// 定義側: struct にデフォルトを書く\npub struct ListOpts { offset: u64 = 0, limit: u64 = 100 }\nfn list(s: str, opts: ListOpts) -> u64 { opts.offset }\n\n// 呼び出し側: ラベルが struct を埋める\nlist(\"ab\", offset: 5)\nlist(\"ab\", offset: 5, limit: 10)\nlist(\"ab\")  // opts は全部デフォルト…ではなく .{} を明示する流儀"
  },
  "generics": {
    "status": "yes",
    "note": "`fn twice<T>(x: T, f: T -> T from { f }) -> T` のように書け、型引数は引数と期待型から推論される。trait 境界もある。制約として、`<T>` は暗黙に `Discard` を要求し、linear な値を受けたければ `?Discard` と書く。associated types・generic trait methods・`dyn` がないのは generality の上限。",
    "code": "fn twice<T>(x: T, f: T -> T from { f }) -> T { f(f(x)) }\n\nfn sort<T: Ord>(mut xs: Vec<T>) -> () { .. }\n\n// linear な値も通したい場合\nfn drain<T: ?Discard>(move v: Vec<T>) -> () {\n    Vec.drain_with(move v) { move x => drop(x) }\n}"
  },
  "repl": {
    "status": "no",
    "note": "対話型 REPL はない。ただし「single-file の `blood run`」が存在し、1ファイルをプロジェクトなしで実行できる。incremental check が高速 (0.2 秒級) なので、編集→実行のループは REPL 的に回せるが、式を対話的に評価する環境ではない。",
    "code": "// REPL はないが、単一ファイルなら\n//   blood run scratch.blood\n// でプロジェクトなしに実行できる"
  },
  "linear-types": {
    "status": "yes",
    "note": "真の線形型を持つ稀有な言語。`linear` と印された型は「必ずちょうど1回、定められた解放手続きを通る」ことがコンパイル時に検査される (`linear_not_consumed`)。`std.os.Fd`、`Task<T,E>`、`Shared<T>`、組み込み KV ストアなどが linear。通常の型は affine (使わなくてもよい) で、`?Discard` 制約で区別される。",
    "code": "// Task は linear: join か cancel を必ず通さないとコンパイルエラー\nscope {\n    let t: std.tasks.Task<u64, Never> = fork { compute() }\n    let r = std.tasks.Task.join_ok(move t)  // move して消費\n}\n\n// Shared<T> (atomic RC) も linear: 必ず release する\nlet s = std.sync.Shared.new(42u64)\nstd.sync.Shared.release(move s)"
  },
  "lazy-evaluation": {
    "status": "no",
    "note": "評価は正格。遅延評価の言語機構はない。遅延的な処理をしたい場合は `std.Iter` やコールバックで書く。所有権管理と確定的破棄の設計と相性が悪いので、今後も入りにくい部類だと思われる。",
    "code": "// 該当機能なし。遅延っぽく書くならクロージャか Iter。\n// ただしキャプチャするクロージャは呼び出し引数にしか渡せない\n// 制約があるので、サンクの持ち回りは苦しい"
  },
  "runtime-reflection": {
    "status": "no",
    "note": "実行時リフレクションはない。型情報はコンパイル時に `@derive` が検査してコード生成する方向に倒れていて、実行時に型を調べて分岐する仕組みはドキュメントにない。ゼロコスト志向なので今後も入らない可能性が高い。",
    "code": "// 該当機能なし。型駆動の処理はコンパイル時の @derive で。\n@derive(std.json.Codec)  // コンパイル時に型の構造を見て生成"
  },
  "destructuring": {
    "status": "yes",
    "note": "struct・enum・タプルの分解ができる。`let File { fd, .. } = move f` で struct を分解 (move もできる)、`let .Some(v) = x else { return }` の let-else、`let (a, b): (u64, u64) = ..` のタプル分解と一通り揃っている。",
    "code": "// struct の分解 (.. で残りを無視、move も可)\nlet File { fd, .. } = move f\n\n// タプルの分解\nlet (chunks, interval_ms): (u64, u64) = match pair {\n    (.Some(k), .Some(ms)) => (k, ms),\n    _ => (0u64, 0u64),\n}\n\n// enum は let-else で\nlet .Some(v) = opt else { return }"
  },
  "string-interpolation": {
    "status": "yes",
    "note": "`\"$name\"` で変数、`\"${user.name}\"` で任意の式を埋め込める。対象は `Show` を実装している必要があり、`@derive(Show)` した enum は `Status.Open` のように修飾つきで出る。`$$` がエスケープ。`+` による連結はなく、連結は `s.push(t)` という文化。",
    "code": "let user = \"world\"\nlet n = 42u64\nlet msg = \"hello, $user! n=$n\"\n// \"hello, world! n=42\"\n\n// 式を入れるならブレース\nlet detail = \"path: ${user.name}\"\n\n// Show つき enum は修飾つきで展開される: \"Status.Open\""
  },
  "first-class-functions": {
    "status": "partial",
    "note": "ここが Blood の大きな特異点。キャプチャするクロージャは「呼び出しの引数に直接渡す」ことしかできず (second-class closure)、変数に保存したり構造体に入れたりできない。保存できるのはキャプチャしない `fn(T) -> R` だけ。GC がなくキャプチャの所有権を追うのが難しいための設計で、高階関数を値として持ち回るスタイルは根本的に制限される。",
    "code": "// 呼び出し引数への直接渡しは OK (キャプチャしてよい)\nlet threshold = 10u64\nxs.filter { x => x > threshold }\n\n// でもこれはできない:\n// let f = { x => x > threshold }  // 保存できない\n\n// 保存できるのはキャプチャしない関数だけ\nfn is_big(x: u64) -> bool { x > 10u64 }\nlet f: fn(u64) -> bool = is_big  // これは OK"
  },
  "iterator-comprehension": {
    "status": "partial",
    "note": "`std.Iter` があり `for` は range/array/slice/Vec/Iter を回せるが、内包表記はない。さらに意外なことに `Vec.iter()` や `Map.iter()` は存在せず (`for_each`/`map`/`filter`/`fold` で書く)、clone を避けるために `get_view` 系の API に誘導される。チェーンして遅延に畳むスタイルより、直接書くスタイルが主流。",
    "code": "for x in xs { use(x) }          // 借用で回す\nfor x in move xs { consume(x) } // 消費しながら回す\nfor i in 0..n { }               // range\n\n// 内包表記はない。map/filter/fold で:\nlet doubled = Vec.map(xs) { x => x * 2u64 }\nlet total = Vec.fold(xs, 0u64) { (acc, x) => acc + x }"
  },
  "traits-interfaces": {
    "status": "partial",
    "note": "trait はあるが最小限。associated types・generic trait methods・`dyn` (trait object) が明示的に「ない」とされていて、動的ディスパッチの代替は `enum` にするか、Blood 独自の `service`/`layer` (開いたインターフェース。どのパッケージでも layer を実装でき、テストで差し替えられる) を使う。`@derive` で `Eq`/`Ord`/`Show` 等を実装するのが日常。",
    "code": "// trait 境界つき generics はある\nfn sort<T: Ord>(mut xs: Vec<T>) -> () { .. }\n\n// 動的な差し替えは service + layer で。\nservice Clock default std.sys.Clock.System\n// テストでは provide { std.sys.Clock.Fixed } で差し替え。\n// trait object (dyn) はない"
  },
  "tail-call-optimization": {
    "status": "no",
    "note": "明示的に否定されている: \"No guaranteed tail calls; use loop + continue(...)\". 代わりに `loop` が状態パラメータを持つ独特の構文を用意していて、再帰で書くようなものは `continue(args)` への書き換えが流儀。これは事実上の末尾再帰の手動版で、スタックを食わない loop になる。",
    "code": "// 再帰の代わりに状態つき loop で書くのが Blood 流\nloop (i: u64 = 0, acc: u64 = 0) {\n    if i > n { break acc }\n    continue(i + 1, acc + i)\n}\n// continue(..) が全状態を更新し、break が値を返す。\n// 関数の末尾再帰は最適化されない"
  },
  "actor-csp": {
    "status": "yes",
    "note": "`std.sync.Channel<T>` は linear な MPMC チャネルで、bounded/unbounded、try_send/try_recv、close 時の起床など一通り。タスク間のメッセージパッシングの足場として本格的。アクターモデルというより CSP 寄りで、スコープつきタスクとの組み合わせが前提の設計。",
    "code": "let ch = std.sync.Channel.new<u64>(16)  // bounded capacity 16\n\nscope {\n    let s = ch.sink()\n    fork { s.send(move item) }\n    fork {\n        match ch.recv() {\n            // blocking recv。close されると ChannelClosed で失敗\n        }\n    }\n}\n// キャンセルされると recv/send は closed として即座に返る"
  },
  "arbitrary-precision": {
    "status": "no",
    "note": "整数は `u8..u64`/`i8..i64`、浮動小数点は `f32`/`f64` まで。多倍長整数や decimal は std にも見当たらない (pre-alpha)。システムプログラミング言語なので、今後入るとしても外部ライブラリの領分だと思われる。",
    "code": "// u64 が最大。多倍長はない\nlet big: u64 = 18_446_744_073_709_551_615  // u64 max"
  },
  "optional-chaining": {
    "status": "partial",
    "note": "`?.` による連鎖はないが、`??` (null 合体に相当) と `?` (伝播) がある。`?` は Option に対しては「関数が Option を返す時だけ」使える制約つき。ネストした Option を潜るチェーンは match や `if x is .Some(v)` で書くことになる。",
    "code": "// ?? はデフォルト (None または失敗に効く。右結合)\nlet port = args.port ?? 8080u64\n\n// ? は Option を返す関数の中で None を早期復帰\nfn inner(o: Option<u64>) -> Option<u64> {\n    let v = o?   // None ならそのまま None で return\n    .Some(v + 1u64)\n}\n\n// a?.b?.c のような連鎖構文はない"
  },
  "range-slicing": {
    "status": "yes",
    "note": "`0..n` / `1..=n` の range と `s[a..b]` のスライス構文があり、スライスはコピーではなく `view` (借用)。`str` のスライスは UTF-8 境界をまたぐと `utf8_boundary` でトラップされる。借用スライスが第一級なのは Rust 譲りだが、ライフタイム注釈なしで書ける。",
    "code": "for i in 0..n { }      // 0 〜 n-1\nfor i in 1..=n { }     // 1 〜 n (inclusive)\n\nlet tail: view str = s[3..]   // コピーしない view\nlet mid = v[2..5]             // Vec のスライスも view\n\n// str は UTF-8 境界以外で切ると trap。\n// 所有する str にしたければ s[a..b].clone()"
  },
  "generators": {
    "status": "no",
    "note": "`yield` によるジェネレータはない。クロージャが second-class でコルーチン的な状態保存も言語にないため、イテレータは `std.Iter` の実装として書く。状態つき `loop` と組み合わせて手書きするスタイル。",
    "code": "// 該当機能なし。Iter を自分で実装するか、\n// Vec に集めてから for で回す。\nfor x in move xs { consume(x) }"
  },
  "pipeline-operator": {
    "status": "no",
    "note": "パイプライン演算子はない。ただしメソッド構文 (`.` 経由の `x.foo()`) と「`as_*` は借用、`to_*` はコピー、`into_*` は消費、使い分けの命名規約」があるので、変換のチェーンは `x.to_u64().wrapping_add(1u64)` のようにドットで書く文化。",
    "code": "// パイプラインはないがメソッドチェーンで書く\nlet n = s.len().to_u64()\nlet clamped = std.num.clamp(x, 0, 255).to_u8()"
  },
  "tuples-multiple-returns": {
    "status": "yes",
    "note": "タプルは `(A, B)` で `.0`/`.1` アクセス。match での同時分解、`let (a, b) = ..` の分解もできる。複数戻り値の用途はタプルで素直に書ける。compare_exchange のように std がタプル+bool を返す例もある。",
    "code": "fn divmod(a: u64, b: u64) -> (u64, u64) requires b > 0 {\n    (a / b, a % b)\n}\n\nlet (q, r) = divmod(17u64, 5u64)\n\n// アクセスは .0 / .1\nlet pair = (1u64, \"one\")\nlet n = pair.0"
  },
  "design-by-contract": {
    "status": "yes",
    "note": "`requires`/`ensures` が関数シグネチャに組み込まれ、違反は `requires_violation`/`ensures_violation` トラップになる。さらに refinement 型 (`type Percent = u64 where self <= 100`) で型レベルに不変条件を埋め込める。組み合わせると「値の範囲は型で、関数の事前/事後条件は契約で」というかなり本格寄りの DbC が組める。検査は実行時 (コンパイル時の証明は限定的)。",
    "code": "fn div(a: u64, b: u64) -> u64\n    requires b > 0\n    ensures { r => r <= a }\n{\n    a / b\n}\n\n// 型に不変条件を埋め込むなら refinement\ntype Percent = u64 where self <= 100"
  },
  "mixin-traits": {
    "status": "no",
    "note": "trait 間の継承や mixin の仕組みはドキュメントにない。trait 自体が最小限 (associated types なし、dyn なし) で、デフォルト実装の有無すら明記されていない。コード共有は `@derive` による生成か、素直に関数を呼ぶ方向。",
    "code": "// 該当機能なし。実装の共有は @derive で生成する方向\n@derive(Copy, Eq, Show)  // 定形実装はこれで済ませる文化"
  },
  "variables": {
    "status": "yes",
    "note": "`let` で宣言。特異なのは **mutable がデフォルト** なことで、`mut` キーワードはローカル変数には付けない (付けるのは関数パラメータと呼び出し側)。不変にしたければ `const`。数値は `untyped_literal` を避けるため型注釈かサフィックスが要る場面がある。",
    "code": "let count = 0u64\ncount = count + 1u64    // let は mutable。再代入できる\n\npriv const LIMIT: u64 = 5_000   // 定数は const\n\nlet x: u64 = 5      // 型注釈するか\nlet y = 5u64        // サフィックスを付ける"
  },
  "functions": {
    "status": "yes",
    "note": "`fn f(x: T) -> U` が基本で、シグネチャに `needs { サービス }` (使う外部機能) と `fails { エラー型 }` (失敗) を書けるのが特徴。型に紐付いた `fn T.f(..)` は最初の引数がその型ならメソッドとして `.` で呼べる。`requires`/`ensures` の契約もシグネチャに書ける。",
    "code": "fn add(a: u64, b: u64) -> u64 { a + b }\n\n// メソッド: 第一引数が Line なので l.total() と呼べる\npub fn Line.total(l: Line) -> u64 { l.qty * 3u64 }\n\n// サービスと失敗を宣言する例\nfn load(path: str) -> str\n    needs { std.sys.Fs }\n    fails { std.sys.IoError }\n{\n    std.sys.Fs.read_text(path)?\n}"
  },
  "classes-inheritance": {
    "status": "no",
    "note": "クラスも継承もない。struct (データ) + enum (ADT) + 型に紐付く関連関数だけで、実装の共有は `@derive` による生成かコンポジションで行う。多態が欲しい場面は enum か `service`/`layer` を使う。Rust と同じ方向だが、dyn 相当の trait object すらない分さらに割り切っている。",
    "code": "// クラスはない。struct + メソッド\npub struct Line { sku: str, qty: u64 = 1 }\npub fn Line.total(l: Line) -> u64 { l.qty * 3u64 }\n\n// ポリモーフィズムが必要なら enum で閉じるか\n// service/layer で開く"
  },
  "exceptions": {
    "status": "partial",
    "note": "例外 (catch しないと飛んでいくもの) はなく、代わりに型つき失敗 (`fails`) がある。ただし構文的には `try { .. } catch { .. }` が存在し、catch 節はパターンマッチでバリアント単位に回収できる。panic 相当は「trap」で、回復不能なバグ (境界違反・契約違反など) を表し捕捉はできない。",
    "code": "try {\n    checked(x)?\n} catch {\n    TooBig { n } => handle(n),   // バリアントでマッチ\n    IoError { .. } => fallback(),\n    _ => ?,                      // 残りは再送出\n}\n\n// trap (bounds_check 等) は catch できない。\n// 回復不能なバグと回復可能な失敗が分離されている"
  },
  "enums-adt": {
    "status": "yes",
    "note": "enum はペイロードつきの完全な ADT。位置フィールド `.Pt(3, 4)` でも名前つき `.Paid { at: u64 }` でも書け、再帰もできる。`@derive` で `Copy`/`Eq`/`Show` 等をまとめて実装するのが定型。Option/Result はプレリュードで常時利用可能。",
    "code": "@derive(Copy, Eq, Show)\npub enum Shape {\n    Pt(f64, f64),              // 位置フィールド\n    Rect { w: f64, h: f64 },   // 名前つきフィールド\n    Empty,                     // ユニット\n}\n\nlet s = .Rect { w: 3.0, h: 4.0 }  // 型が分かればドットだけで書ける\n\nmatch s {\n    .Pt(x, y) => \"point\",\n    .Rect { w, h } => \"rect $w x $h\",\n    .Empty => \"empty\",\n}"
  },
  "type-inference": {
    "status": "yes",
    "note": "ローカル変数は初期化式から、ジェネリックの型引数は引数と期待型から推論される。ただし数値リテラルは型が一意に決まらないと `untyped_literal` で弾かれるので、型注釈かサフィックス (`5u64`) が必要な場面がある。全局的な推論ではなく、シグネチャは書くスタイル。",
    "code": "let v = Vec.new<u64>()   // ローカルは推論される\n\nfn twice<T>(x: T, f: T -> T from { f }) -> T { f(f(x)) }\n// twice(3u64, add_one)  // T = u64 は推論\n\n// 数値リテラルは曖昧だとエラー\n// let x = 5        // untyped_literal\nlet x = 5u64        // サフィックスか型注釈が必要"
  },
  "loops": {
    "status": "yes",
    "note": "`for` (range/配列/スライス/Vec/Iter を回す)、`while`、そして独特な状態つき `loop` がある。`loop (i: u64 = 0, acc: u64 = 0)` は `continue(新しい状態..)` で回し `break 値` で値を返す、末尾再帰の構文糖衣のようなもので、TCO がない代わりの公式回答になっている。`break 値` でループ自体が式になる。",
    "code": "for i in 0..n { }\nfor x in mut xs { x += 1u64 }   // その場編集\nwhile cond { }\n\n// 状態つき loop: 末尾再帰の代わり\nlet sum = loop (i: u64 = 0, acc: u64 = 0) {\n    if i > n { break acc }\n    continue(i + 1, acc + i)\n}"
  },
  "arrays-literals": {
    "status": "yes",
    "note": "`[T; N]` が固定長配列、`[T]` がスライス (view)、`Vec<T>` が可変長。Vec のリテラルは `let v: Vec<u64> = [1, 2, 3]` のようにブラケットで書ける (型が分かる必要がある)。空でも `Vec<Reply> = []` のように書ける。",
    "code": "let replies: Vec<Reply> = []         // 空 Vec\nlet xs: Vec<u64> = [1, 2, 3]         // 要素つき\n\n// 固定長配列は [T; N]\nlet buf: [u8; 16] = [0; 16]          // 初期化構文は型による\n\n// push や結合はメソッドで\nxs.push(4u64)"
  },
  "maps-literals": {
    "status": "partial",
    "note": "`Map` はプレリュードにあるがリテラル構文はなく、`Map.new` + `insert` で構築する。重要な注意として、`Map.get` はヒット時に **clone** するので、借用したければ `get_view` を使う流儀 (所有権の罠を避ける設計)。敵対的入力には `std.SecureMap` がある。",
    "code": "let m = Map.new<str, u64>()\nm.insert(move key, 42u64)\n\n// get は clone する。借用なら get_view\nif m.get_view_str(\"answer\") is .Some(v) {\n    use(v)\n}\n\n// keys/values/entries は clone 版と view 版がある\nfor k in m.keys_view() { use(k) }"
  },
  "lambdas": {
    "status": "partial",
    "note": "ラムダ自体は `{ x => x.ok }` と軽く書けるが、Blood のクロージャは second-class。キャプチャするクロージャは呼び出し引数に直接渡す場合に限られ、変数への保存・構造体への格納はできない。型注釈つきの完全形式は `{ (a: T, b: T) -> Ordering => .. }`。引数なしは `{ => f() }`。",
    "code": "xs.filter { x => x.ok }                          // 軽い形式\nxs.sort { (a: T, b: T) -> Ordering => b.n.cmp(a.n) }  // 完全形式\nretry() { refresh() }   // 引数なしはこれか { => refresh() }\n\n// でも let f = { x => x + 1u64 } のように保存はできない。\n// 保存できるのはキャプチャしない fn だけ"
  },
  "default-varargs": {
    "status": "partial",
    "note": "可変長引数はない。デフォルト引数も厳密にはないが、struct フィールドのデフォルト値 (`qty: u64 = 1`) と「ラベルが struct パラメータを埋める」ルールの組み合わせで、実用上は名前つき省略可能引数として機能する。",
    "code": "// フィールドにデフォルトを持つ struct をパラメータにする\npub struct Opts { offset: u64 = 0, limit: u64 = 100 }\nfn list(s: str, opts: Opts) -> u64 { opts.limit }\n\n// 呼び出しでラベルだけ書くと残りはデフォルト\nlist(\"ab\", offset: 5)\n\n// 可変長引数 (任意個の引数) はない。Vec を渡す"
  },
  "regex-literal": {
    "status": "partial",
    "note": "言語組み込みのリテラルや std コアにはなく、公式パッケージ `regex` として提供される。`grammar` パッケージは regex/EBNF によるモデル出力制約まで面倒を見る。組み込みでない分△だが、公式パッケージとして整備はされている。",
    "code": "// blood pkg add regex で公式パッケージを追加\n// Dep { name: \"regex\", source: .Blood }\n// 言語組み込みの /pattern/ リテラルはない"
  },
  "modules": {
    "status": "yes",
    "note": "import が存在しないという珍しい設計。`namespace a.b` で名前空間を切り、他の名前空間のものは `std.sys.Fs.open` のようにフルパスで書く (bare に使えるのは `@prelude` の `Vec`/`Option`/`Result`/`Map`/`Eq` などだけ)。パッケージは `package.blood`、ワークスペースは `workspace.blood` で管理し、依存は `blood pkg add`。",
    "code": "namespace shop.cart\n\n// import 文はない。フルパスで書く\nlet fd = std.sys.Fs.open(path, std.sys.OpenHow.Read)?\n\n// prelude の名前だけ bare で使える\nlet v = Vec.new<u64>()\nlet x: Option<u64> = .None"
  },
  "casting-conversion": {
    "status": "partial",
    "note": "`as` キャストは明示的に存在しない。変換は `x.to_u64()` のような名前つきメソッドで、規約として `as_*` は借用、`to_*` はコピー、`into_*` は消費と決まっている。注意点として、整数変換は **トラップせず黙って wrap** する (`(-4).to_u64()` は巨大な値)。浮動小数点からの変換は範囲で飽和、NaN は 0 になる。",
    "code": "let n = x.to_u64()        // as はない。メソッドで変換\nlet b = n.to_u8()         // はみ出すと黙って wrap!\n\n// 安全にやるなら先に clamp する\nlet safe = std.num.clamp(n, 0, 255).to_u8()\n\n// 規約: as_* は借用 / to_* はコピー / into_* は消費"
  },
  "visibility": {
    "status": "yes",
    "note": "`pub` と `priv` の2階層だが、priv の規則が細かい。`priv` アイテムはファイル内+同じ namespace/パッケージから bare 名で見え、フィールドは「読みはパッケージ内、書き・構築・分解は namespace 内」という粒度。`priv fn T.f` はそのファイル専用。FFI ハンドルも `priv raw` フィールドで不透明型を作るのが公式パターン。",
    "code": "pub struct Line { sku: str, qty: u64 = 1 }  // pub は公開\npriv const LIMIT: u64 = 5_000               // パッケージ内だけ\n\n// C のポインタを包む不透明ハンドルは priv フィールドで\n@repr(transparent)\npub struct Handle { priv raw: u64 }\n// パッケージ外からは raw に触れないので不正構築できない"
  },
  "custom-operators": {
    "status": "no",
    "note": "ユーザー定義の演算子はない。`==`/`!=` と大小比較は `Eq`/`Ord` 経由で意味を変えられるが、記号そのものの追加や、既存記号への新しい意味付けはできない。ドットパスとメソッドチェーンで書く文化で、DSL 的な見た目は `@derive` で生成する方向。",
    "code": "// 該当機能なし。<=> や |> のような記号は作れない。\n// 比較の意味だけは derive で変えられる\n@derive(Eq, Ord)\npub struct Version { major: u64, minor: u64 }"
  },
  "type-narrowing": {
    "status": "yes",
    "note": "`is` が型の絞り込みと束縛を兼ねる。`if x is .Some(v)` で `v` が束縛され、`k is .A | .B` のように複数バリアントも書ける。`let .Some(v) = x else { return }` の let-else も絞り込みの一形態。フロー解析というよりパターンマッチによる明示的な絞り込みで、TS のような暗黙 narrowing とは方向が違う。",
    "code": "if x is .Some(v) {\n    use(v)   // v に束縛される\n}\n\n// 複数バリアントにまたがる判定\nif k is .Open | .Paid {\n    .. \n}\n\n// else 必須の束縛 (let-else)\nlet .Some(v) = x else { return }\n\n// is は ?? より強く結合する"
  },
  "ffi-c-interop": {
    "status": "yes",
    "note": "かなり本格的。`extern service` で C 関数を宣言、`@repr(C)` で ABI 互換レイアウト、`@export`/`@c_fn` で逆方向の公開、`abi.C` で C11 の型宣言を生成できる。`std.ffi.CStr`/`Ptr`/`MutPtr` があり、ポインタ演算だけ `std.Unsafe` サービスが必要という権限設計。macOS では Objective-C ブロックまで扱える。wasm32 ターゲットもある。",
    "code": "extern service Libc {\n    fn write(fd: i32, buf: [u8]) -> i64 = \"write\"\n}\n\n@repr(C) @derive(abi.C, Copy)\npub struct Quad { rect: simd<f32, 4>, color: u32 }\n// abi.C.c_decl(..) で対応する C11 宣言を生成できる\n\n@export(\"my_init\")  // C から呼べるように公開\npub fn my_init() -> i32 { 0 }"
  },
  "eval": {
    "status": "no",
    "note": "eval はない。コンパイル時コード生成 (`@derive`) があり、モデルチェックや property-based testing という「静的・生成的」方向の言語なので、実行時の動的コード評価は設計思想上も入りにくい。wasm32 ターゲットの存在は動的な配布には使えるが eval ではない。",
    "code": "// 該当機能なし。動的に作りたい振る舞いは\n// enum のタグで分岐するか、service/layer で差し替える"
  },
  "inheritance-control": {
    "status": "no",
    "note": "継承そのものがないので、制限する対象がない。final/sealed に相当する概念は不要で、「閉じた分岐」は enum が、「開いた実装差し替え」は service/layer が担う。多態の閉開を言語機能として選べるのは enum 側の設計で、継承ベースの言語とは発想が違う。",
    "code": "// クラスがないので継承の制御という概念自体がない。\n// 閉じたい分岐は enum (網羅性が保証される)、\n// 開きたい振る舞いは service + layer"
  },
  "multiple-dispatch": {
    "status": "no",
    "note": "メソッドは `fn T.f` の形で第一引数の型に紐付く関連関数であり、オーバーロードもマルチメソッドもない。`T.f` が「型の名前空間にある普通の関数」というミニマルな設計。Julia のような動的な多重ディスパッチは構造的に入らない。",
    "code": "// 該当機能なし。第一引数の型に紐付くだけ。\npub fn Line.total(l: Line) -> u64 { l.qty * 3u64 }\n// 引数の組み合わせでディスパッチはされない"
  },
  "records-structs": {
    "status": "yes",
    "note": "struct は言語の中心。フィールドにデフォルト値を書け、`Row { n: 6, ..old }` の更新構文 (コピー元から残りを取る。Copy でないフィールドは move になる)、`Row { next, n: 0 }` の省略記法がある。`@repr(C)`/`@repr(transparent)` でレイアウト制御もできる。",
    "code": "pub struct Line { sku: str, qty: u64 = 1 }\n\nlet l = Line { sku: \"abc\" }          // qty はデフォルトの 1\nlet l2 = Line { qty: 5, ..l }        // 残りは l から (更新構文)\nlet sku = \"xyz\"\nlet l3 = Line { sku, qty: 2 }        // フィールド省略記法"
  },
  "properties-accessors": {
    "status": "no",
    "note": "プロパティ構文 (フィールドに見えるが実はメソッド) はない。フィールドアクセスは常に素直で、計算して返すものは `l.total()` のような普通のメソッド呼び出し。`priv` フィールドに「読みはパッケージ、書きは namespace」という細かい規則はあるが、ゲッター/セッターの構文とは別物。",
    "code": "// プロパティはない。メソッドとして書く\npub fn Line.total(l: Line) -> u64 { l.qty * 3u64 }\nlet t = l.total()   // l.total ではない"
  },
  "implicit-conversions": {
    "status": "no",
    "note": "徹底的にない。整数の widening すら暗黙には行われず、`to_u64()` 等の明示変換が必要。この手の言語では珍しいレベルの潔癖さで、`as` キャストも存在しない。型の不一致で困ったら変換メソッドを書くしかない設計。",
    "code": "let x: u8 = 5\n// let y: u64 = x          // 暗黙変換はない。エラー\nlet y: u64 = x.to_u64()    // 明示的に変換する\n\n// 文字列の + 連結すらない。s.push(t) で書く"
  },
  "for-comprehension": {
    "status": "no",
    "note": "for 内包表記や do 記法はない。`for` は副作用のための構文で、集める系は `Vec.map`/`filter`/`fold` を使う。モナド的な合成記法という発想自体がなく (そもそも高階カインドがない)、効果の合成は `?`/`??` と `scope` で書く。",
    "code": "// 内包表記はない。map/filter/fold で書く\nlet evens = Vec.filter(xs) { x => x % 2u64 == 0u64 }\nlet total = Vec.fold(xs, 0u64) { (acc, x) => acc + x }"
  },
  "concurrency-primitives": {
    "status": "yes",
    "note": "`std.sync` に `Atomic<T>` (inline、ヒープを食わない)、`Mutex<T>` (linear でゼロヒープ、`m.with { mut v => .. }` で掴む)、`Shared<T>` (linear な atomic RC。`share()` で fork に渡す) が揃う。再帰ロックや poison はトラップ。キャッシュライン対策の `CachePadded` や `@align(128)` まで用意された本格仕様。",
    "code": "let counter = std.sync.Atomic.new(0u64)\ncounter.fetch_add(1u64, std.sync.Ordering.SeqCst)\n\nlet m = std.sync.Mutex.new(Vec.new<u64>())\nm.with { mut v => v.push(1u64) }  // ロック中だけ触れる\n\n// スレッドをまたぐ共有は linear な Shared\nlet s = std.sync.Shared.new(42u64)\nfork { s.share() }"
  },
  "numeric-literals": {
    "status": "yes",
    "note": "アンダースコア区切り (`5_000`、`0xffff_ffff`)、型サフィックス (`5u64`)、16 進など揃っている。特徴は型が決まらないリテラルを `untyped_literal` として弾く点で、「リテラルは必ず型が分かる」ことを強制する方向。",
    "code": "let a = 5_000u64\nlet b = 0xffff_ffffu64     // 16 進 + 区切り\nlet c: u64 = 42            // 型注釈でもよい\n\n// let x = 5   // untyped_literal でエラー。\n// 型が一意に決まらないリテラルは書けない"
  },
  "labels-goto": {
    "status": "no",
    "note": "goto もラベルつき break もない。多重ループからの脱出は状態つき `loop` か、失敗として `fail` して `?` で抜ける設計。defer/errdefer があるので goto cleanup 的なパターンは不要という割り切り。",
    "code": "// 該当機能なし。ネストしたループを抜けるには\n// loop の状態やフラグで書くか、fail/? で脱出する"
  },
  "unsigned-integers": {
    "status": "yes",
    "note": "`u8`/`u16`/`u32`/`u64` と符号つき `i8`..`i64` が全幅揃う。`usize` 相当はなくサイズも `u64` 系で通す。シフト量の範囲外はトラップ、変換は wrap、という一貫したルール。",
    "code": "let small: u8 = 255\nlet big: u64 = 18_446_744_073_709_551_615\nlet signed: i64 = -42\n\n// シフト量がビット幅を超えると shift_out_of_bounds で trap\n// @overflow(wrap) ではマスクされる"
  },
  "function-overloading": {
    "status": "no",
    "note": "オーバーロードはない。`fn T.f` も含めて名前は一意で、引数の型や個数で同名関数を分けることはできない。ジェネリクスで書くか、名前を分ける。構造体パラメータ+ラベルの方式があるので、オーバーロードで分ける動機の一部はそちらで吸収される。",
    "code": "// 同名で引数違いの関数は定義できない。\n// generics で書くか、new/from_* のような命名規約で分ける\n// T.new / T.from_* / T.open というコンストラクタの規約がある"
  },
  "partial-application": {
    "status": "no",
    "note": "カリー化も部分適用の構文もない。クロージャが second-class (キャプチャするものは保存できない) なので、部分適用で作った関数を持ち回るスタイルは根本的に書けない。引数を固定したい場合は struct に入れてメソッドにするか、呼び出し側で毎回書く。",
    "code": "// 該当機能なし。キャプチャクロージャを保存できないので\n// 「一部引数を固定した関数値」という発想自体が成立しない"
  },
  "spread-rest": {
    "status": "partial",
    "note": "struct の更新構文 `Row { n: 6, ..old }` があり、残りのフィールドを既存値から取れる (Copy でないフィールドは move になる点に注意)。配列や Vec のスプレッド、rest パラメータはない。用途としては struct 更新が主なので、そこはカバーされている。",
    "code": "let updated = Config { port: 9090, ..old_config }\n// old_config から残りのフィールドを取る。\n// Copy でないフィールドは move されるので注意\n\n// Vec の中身をスプレッドする構文はない"
  },
  "bitwise-ops": {
    "status": "yes",
    "note": "ビット演算は通常どおりあるが、シフト量がビット幅を超えると `shift_out_of_bounds` でトラップされるのが特徴。`@overflow(wrap)` ではシフト量がマスクされる。SIMD では `boolx32.bitmask()` のようなビット操作 API もある。",
    "code": "let mask = 0xff00ff00u32\nlet x = mask & flags | bits\nlet shifted = value << 3   // シフト量は範囲検査される\n\n// wrapping が欲しい時は関数につける\n@overflow(wrap)\nfn hash(v: u64) -> u64 { v << 5 ^ v >> 3 }"
  },
  "effect-handlers": {
    "status": "partial",
    "note": "代数的エフェクトハンドラとは違うが、`needs`/`provide` はかなり近い発想。関数は `needs { Clock }` で「この効果を使う」を型に書き、`provide { Clock.Fixed }` でスコープ的に実装を差し込む。テストで時計やファイルシステムを差し替えられるのはこのおかげ。OCaml 式のハンドラ (継続を掴む) ではなく DI 的な静的結線なので△としたが、「型つき効果+ハンドリング」としては実用度が高い部類。",
    "code": "fn clock_in(u: User) -> () needs { std.sys.Clock, std.db.Db } {\n    let now = std.sys.Clock.now()  // 効果を型で宣言\n    ..\n}\n\n// テストでは本物の時計を固定時計に差し替える\ntest \"clock\" {\n    provide { std.sys.Clock.Fixed } {\n        assert std.sys.Clock.now() == 0\n    }\n}"
  },
  "string-unicode": {
    "status": "yes",
    "note": "`str` は UTF-8 で、所有する `str` と借用の `view str` が区別される。`s[a..b]` は UTF-8 境界をまたぐと `utf8_boundary` でトラップ。文字単位の巡回は `text.chars()`。外部入力のバイト列は `std.bytes.Bytes` に集めてから `bytes.to_str()?` で検証つき変換、という流儀が明確。24 バイト構造で短い文字列はインライン。",
    "code": "let s = \"こんにちは\"\nfor c in s.chars() { use(c) }   // 文字単位は chars()\n\n// スライスは境界で切らないと trap\n// s[0..2]  // 文字の途中なら utf8_boundary で死ぬ\n\n// 外部からの入力は Bytes 経由で検証\nlet text = bytes.to_str()?   // 不正 UTF-8 は失敗になる"
  },
  "value-vs-reference": {
    "status": "yes",
    "note": "全てが値型で、参照セマンティクスのオブジェクトは存在しない。共有が必要な場合だけ `Shared<T>` (linear な atomic RC) を明示的に作る。`@derive(Copy)` を付けた型はビットコピー、それ以外は affine (move か clone)。「暗黙に共有されない」ことを言語全体で保証している点で最も徹底した部類。",
    "code": "// 全て値型。代入や渡しは move か copy で、\n// 参照が勝手に共有されることはない\nlet a = Point { x: 1.0, y: 2.0 }\nlet b = a   // Copy なら複製、でなければ move\n\n// 共有したい時だけ明示的に:\nlet shared = std.sync.Shared.new(state)"
  },
  "equality-semantics": {
    "status": "yes",
    "note": "`==` は `std.Eq` の実装にディスパッチされ、通常は `@derive(Eq)` で構造的な等価性を生成する。アイデンティティ比較という概念がない (全て値型で、参照同一性を比べる対象がない) ので、「等しい」の意味が素直。Ord も同様に derive でき、比較はタグ優先。",
    "code": "@derive(Eq, Ord)\npub struct Version { major: u64, minor: u64 }\n\nlet same = v1 == v2   // 構造的な等価性 (derive 生成)\n// 参照同一性の比較という概念は言語に存在しない"
  },
  "expression-oriented": {
    "status": "yes",
    "note": "`if` と `match` は式で値を返す。`break 値` でループも式になり、`try/catch` も値を返す。変数への代入や副作用のための文と、値を作る式の区別はあるが、制御構造がほぼ式として使えるので式指向の部類に入る。",
    "code": "let label = if n > 100 { \"big\" } else { \"small\" }\n\nlet desc = match status {\n    .Open => \"open\",\n    .Paid { at } => \"paid\",\n    .Cancelled(..) => \"cancelled\",\n}\n\n// ループも値を返せる\nlet sum = loop (i: u64 = 0, acc: u64 = 0) {\n    if i > n { break acc }\n    continue(i + 1, acc + i)\n}"
  },
  "type-alias-newtype": {
    "status": "yes",
    "note": "`type X = u64` がエイリアスで、さらに `where` 句つきだと refinement 型になる (`type Percent = u64 where self <= 100` は範囲外リテラルをコンパイル時に拒否)。newtype 的なラッパーは `@repr(transparent)` つきの1フィールド struct で作るのが公式パターンで、ゼロコスト。",
    "code": "type Percent = u64 where self <= 100  // refinement 型\n\n// newtype は transparent struct で\n@repr(transparent)\npub struct UserId { priv raw: u64 }\n// 実行時コストゼロで u64 とは別型になる"
  },
  "delegation": {
    "status": "no",
    "note": "委譲の言語機能はない。継承も trait object もないので、Kotlin の by や Go の埋め込みに相当するものはない。コンポジションは普通にフィールド+メソッド転送で書く。service/layer が振る舞いの差し替えの公式ルート。",
    "code": "// 該当機能なし。転送は手で書く\npub fn Outer.inner_work(o: Outer) -> u64 { o.inner.work() }"
  },
  "bounds-checking": {
    "status": "yes",
    "note": "配列・スライスのアクセスは常に範囲検査され、違反は `bounds_check` トラップ (リリースでも残る)。コンパイラはループ内で長さチェックがあれば余分な境界チェックを除去する最適化を持ち、「安全だが遅い」ではなく「検査しつつ速い」を目指す設計。回避用は `v.get(i)?` で Option にできる。",
    "code": "let x = v[i]        // 範囲外なら trap (bounds_check)\n\n// Option で受けたければ:\nmatch v.get(i) {\n    .Some(x) => use(x),   // get は clone することに注意\n    .None => 0,\n}\n// 借用で済むなら get_view が流儀"
  },
  "gc-memory": {
    "status": "yes",
    "note": "GC が一切なく、所有権ベースの確定的解放。隠れた参照カウントもコピーオンライトもなく、スレッド間共有が必要な時だけ `Shared<T>` (atomic RC) を明示する。`linear` 型で「解放漏れ」自体をコンパイルエラーにできるのは GC 言語にはない強み。ヒープ確保の回数すら `@budget` で制限できる。",
    "code": "// GC なし。所有者がスコープを抜けた時点で解放\n{\n    let v = Vec.new<u64>()\n    v.push(1u64)\n}   // ここで確定解放\n\n// アロケーション予算まで張れる\n@budget(max_heap_allocs: 0)\nfn hot_path() -> u64 { .. }   // 確保したら trap"
  },
  "shadowing": {
    "status": "partial",
    "note": "ドキュメントにシャドーイングの明確な言及がない。`let` が mutable デフォルトなので再代入で済む設計であり、シャドーイングの動機が薄いという事情はある。pre-alpha で仕様の明文化が追いついていない領域なので、現状は「不明・未保証」と見るのが正直なところ。",
    "code": "let x = 1u64\nx = x + 1u64   // let は mutable なので再代入で済む\n\n// 同名の再宣言 (shadowing) ができるかは\n// pre-alpha 時点のガイドに記載がない"
  },
  "gradual-typing": {
    "status": "no",
    "note": "動的型との共存はない。全て静的に型付けられ、any 的な逃げ道もない。FFI 境界ですら `Ptr<T>` の型つきポインタで表現される。型を曖昧にしたい場合は enum でタグつき union を作るのが流儀。",
    "code": "// any 型のようなものはない。\n// 動的な値が欲しければ enum で表す:\n@derive(Show)\nenum Json {\n    Null, Bool(bool), Num(f64), Str(str),\n    Arr(Vec<Json>), Obj(Map<str, Json>),\n}"
  },
  "simd-vectors": {
    "status": "yes",
    "note": "`simd<f32, 4>` のような SIMD 型が言語にあり、`std.simd` にロード/ストアや `bitmask()` などの操作がある。`@repr(C)` struct に直接埋め込める。wasm32 でも SIMD128 がデフォルトで有効。x86-64-v3 (AVX2) がデフォルトターゲットというモダンな前提。",
    "code": "@repr(C) @derive(Copy)\npub struct Quad {\n    rect: simd<f32, 4>,   // SIMD ベクトルがそのままフィールドに\n    color: u32,\n}\n\n// std.simd.*.load_slice / store_slice でまとめて処理\n// u8x32 2本の方が u8x64 より速い、といった指針が公式にある"
  },
  "assertions": {
    "status": "yes",
    "note": "`assert` が組み込みで、テスト内または `std.test.Asserts` サービス経由で使える。`==` の失敗では両辺の値を表示する。契約 (`requires`/`ensures`) と refinement 型が別レイヤーであり、デバッグ用の `dbg(expr)` (値を返しつつ表示) もある。表明・契約・型の3段構え。",
    "code": "test \"greets\" {\n    assert greet(\"blood\") == \"hello, blood\"\n    // 失敗時は両辺の値が表示される\n}\n\n// テスト外で assert するには Asserts サービスが要る\nfn check(x: u64) -> u64 requires x > 0 { x }  // 契約はこちら"
  },
  "nested-local-functions": {
    "status": "partial",
    "note": "クロージャは `{ x => .. }` と書けるが、キャプチャするものは呼び出し引数に直接渡す場合に限られる (second-class)。名前つきのネストした関数定義はガイドに記載がなく、定義は基本的にトップレベルの namespace に置く設計と読める。ローカルでの手続きの切り出しは制約が大きい。",
    "code": "// クロージャは書けるが呼び出し引数専用\nxs.filter { x => x > threshold }\n\n// 名前つきのローカル関数はガイドに記載なし。\n// 定義は namespace のトップレベルに置くのが基本形"
  },
  "annotations-decorators": {
    "status": "yes",
    "note": "`@` 属性が言語の至る所にある。`@derive` (コード生成)、`@repr(C/transparent)` (レイアウト)、`@inline`/`@cold` (最適化ヒント)、`@overflow(wrap)` (算術の意味変更)、`@budget` (リソース制限)、`@export`/`@c_fn` (FFI)、`@tag`/`@skip`/`@timeout`/`@target` (テスト)、`@align` と、意味を持つ属性の種類が非常に多い。",
    "code": "@derive(Copy, Eq, Show, std.json.Codec)\n@repr(C)\npub struct Header { version: u8 }\n\n@inline(never) @cold\nfn error_path() -> () { .. }\n\n@budget(max_steps: 1_000_000)\ntest \"bounded\" { .. }"
  },
  "statics-singletons": {
    "status": "partial",
    "note": "クラスがないので静的メンバーという概念はないが、`const` (コンパイル時定数) と `fn T.f` 形式の関連関数が近い役割を果たす。`T.new`/`T.from_*`/`T.open` というコンストラクタ命名規約があり、型の名前空間に関数をぶら下げる文化。グローバルな可変シングルトンは所有権の設計上そもそも作りにくい。",
    "code": "priv const LIMIT: u64 = 5_000   // namespace 内の定数\n\n// 型に紐付く関連関数が静的メソッド的な役割\npub fn Config.default() -> Config {\n    Config { port: 8080 }\n}\nlet c = Config.default()"
  },
  "raw-multiline-strings": {
    "status": "yes",
    "note": "raw 文字列は `r#\"..\"#` で、補間やエスケープが効かない生の文字列になる。`$$` がドル記号のエスケープ。複数行文字列についてはガイド上の明確な専用構文の記載はないが、raw 文字列でカバーする形。",
    "code": "let path = r#\"C:\\Users\\me\\file.txt\"#   // エスケープ不要\nlet literal = \"$$HOME\"                    // $$ は生のドル記号\n\n// 補間したくない、バックスラッシュだらけの文字列に r#\"\"#"
  },
  "pointers-references": {
    "status": "partial",
    "note": "安全なコードでは生ポインタを触らない設計で、`std.ffi.Ptr`/`MutPtr` の `read`/`write`/算術には `std.Unsafe` サービスが必要。それ自体は capability として型システムに組み込まれていて、「unsafe であること」がサービスの依存として可視化される。日常は `view` (借用) で済ませ、ポインタは FFI 境界の話。",
    "code": "// 普段は view (借用) を使う。ポインタは出ない\nfn head(s: view str) -> u64 { s.len().to_u64() }\n\n// 生ポインタは FFI 用。算術には Unsafe サービスが必要\nfn raw_read(p: std.ffi.Ptr<u8>) -> u8 needs { std.Unsafe } {\n    p.read()\n}"
  },
  "concepts-constraints": {
    "status": "yes",
    "note": "ジェネリクスには trait 境界 (`<T: Ord>`) を書ける。独特なのは `Discard` 制約で、素の `<T>` は暗黙に「捨ててよい型」を要求し、linear な値も受けたい場合は `?Discard` と書く。`totality_violation` (Ord の比較が停止し効果を持たないことの証明) のような独自の検査もある。associated types がないのは上限。",
    "code": "fn sort<T: Ord>(mut xs: Vec<T>) -> () { .. }\n\n// linear な値も受け入れるなら ?Discard\nfn consume<T: ?Discard>(move x: T) -> () { .. }\n\n// 関数値にも制約を書ける\nfn twice<T>(x: T, f: T -> T from { f }) -> T { f(f(x)) }"
  },
  "significant-whitespace": {
    "status": "no",
    "note": "ブレース `{}` ベースで、インデントは意味を持たない。セミコロンは省略 (`omit ;`) で、行末が文の終わりになる点だけ改行に意味がある。コメントは `//` と `///` のみでブロックコメントはない、というミニマルな字句設計。",
    "code": "// ブレースで書く。セミコロンはなし\nif cond {\n    do_a()\n} else {\n    do_b()\n}\n\n// /* */ は存在しない。// と /// だけ"
  },
  "homoiconicity": {
    "status": "no",
    "note": "コードとデータが同じ構造という性質はない。メタプログラミングは `@derive` によるコンパイル時コード生成で行うが、これは「型の構造を検査してコード文字列/AST を生成する」方向で、Lisp のような同図像性とは別物。",
    "code": "// 該当機能なし。メタプログラミングは @derive の\n// コンパイル時コード生成で行う (構文マクロではない)"
  },
  "doc-comments": {
    "status": "yes",
    "note": "`///` がドキュメントコメント。コメントは `//` と `///` の2種だけでブロックコメントは存在しないという潔い字句設計。`blood map --docs` でパッケージのドキュメントを引けるなど、ツールとの統合もある。",
    "code": "/// 1 行を秒に変換する。\n/// 60 秒を超えるアイドルでタイムアウトが発火しないよう、\n/// デフォルトより短く保つこと。\npub const INTERVAL_MS: u64 = 5_000\n\n// 実際のコード例では API 契約の注意書きが /// で書かれている"
  },
  "conditional-compilation": {
    "status": "partial",
    "note": "`#[cfg]` のような汎用の条件コンパイルはガイドにない。テストには `@target(os: \"macos\")` 属性があり、ターゲットは `wasm32-wasip1` 等のビルドターゲットや `std.sys.caps_snapshot()` による実行時の機能検出で分岐する流儀。pre-alpha なので今後変わりうる領域。",
    "code": "// テストのターゲット限定はできる\n@target(os: \"macos\")\ntest \"kqueue\" { .. }\n\n// コードの条件コンパイルではなく、実行時の機能検出が流儀:\n// std.sys.caps_snapshot() で kernel 機能の有無を見る"
  },
  "weak-references": {
    "status": "no",
    "note": "GC がないので弱参照という概念がそもそもない。`Shared<T>` (atomic RC) は linear で「必ず release する」ことが強制されるため、参照カウントのサイクル問題を弱参照で解く、という発想自体が不要。キャッシュ的なものは明示的な lifetime 管理で書く。",
    "code": "// GC 言語の weak reference に相当するものはない。\n// Shared<T> は linear で、release 漏れはコンパイルエラー"
  },
  "resource-cleanup": {
    "status": "yes",
    "note": "この言語の最も強い領域の1つ。`defer` (任意の構造的脱出で走る)、`errdefer` (失敗時だけ)、`linear` 型 (解放漏れがコンパイルエラー) の3層。defer は `return`/`?`/`fail`/`break`/`continue` でも逆順で実行され、trap だけは defer をスキップする (致命的なので)。",
    "code": "fn process(path: str) -> () needs { std.sys.Fs } fails { std.sys.IoError } {\n    let fd = std.sys.Fs.open(path, std.sys.OpenHow.Read)?\n    defer std.sys.Fs.close_quiet(move fd)\n\n    let buf = std.mem.Arena.new()\n    errdefer cleanup(move buf)  // 失敗時だけ走る\n    ..\n}\n// linear な fd は close を忘れるとコンパイル自体が通らない"
  },
  "serialization": {
    "status": "yes",
    "note": "`@derive(std.json.Codec)` で JSON の encode/decode をコンパイル時生成できる。公式パッケージも充実していて、CBOR・MessagePack・Protobuf (`proto.gen` はコード生成つき)・CSV・TOML・YAML・Arrow・Parquet まで揃う。`@derive(bind.Pack)` でバイナリの pack/unpack も生成できる。",
    "code": "@derive(Copy, std.json.Codec)\npub struct User { name: str, age: u64 }\n\n// JSON の encode/decode が自動生成される。\n// バイナリなら:\n@derive(bind.Pack)\npub struct Header { version: u8, flags: u16 }"
  },
  "builtin-testing": {
    "status": "yes",
    "note": "おそらく全言語でも最強クラス。`test` ブロックが言語に組み込まれ、property-based testing (生成→shrink)、モデルチェック (`verify` で到達状態を探索し違反への最短パスを出す)、決定的な VM ファイバーでの並行テスト、`--fuzz`、replay トークンまで公式。ファイルシステムや時計を偽装するレイヤーも std にある。",
    "code": "test \"round trip\" (seed: u64) {\n    verify.property(seed: seed, trials: 200) { mut t =>\n        let bits = t.draw<u64>()\n        decode(encode(bits)) == bits\n        // 失敗したら小さい反例に shrink される\n    }\n}\n\n// モデルチェック: 状態遷移を全部探索して不変条件を検査\n// verify.spec -> explore/liveness/linearizable"
  },
  "datetime": {
    "status": "partial",
    "note": "`std.sys.Clock` がサービスとしてあり (テストで `Clock.Fixed`/`SimClock` に差し替えられるのが大きい)、ナノ秒の時刻は取れる。タイムゾーンは公式パッケージ `time`、カレンダー的な日時計算はライブラリ頼み。pre-alpha で std の日時 API はまだ薄い部類だが、テスト容易性の設計は一級。",
    "code": "fn log(msg: str) -> () needs { std.sys.Clock } {\n    let now = std.sys.Clock.now()   // ns 単位\n    ..\n}\n\n// テストでは時計を固定・シミュレートできる\ntest \"timeout\" {\n    provide { std.sys.Clock.Fixed } { .. }\n}\n// タイムゾーンは pkg/time"
  }
};

for (const e of EXPRESSIONS) {
  const b = BLOOD_ENTRIES[e.id];
  if (b) e.entries.blood = b;
}
