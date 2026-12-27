// Nim (v2.x) のエントリ。マクロ・UFCS・多重ディスパッチ・ARC による確定的メモリ管理が特色。

const NIM_ENTRIES = {
  "union-types": {
    "status": "yes",
    "note": "object variant (case object) が言語組み込みの判別可能な共用体。`case kind:` で分岐し、網羅性や無効なフィールドアクセスはコンパイル時に検査される。再帰的な構造も ref と組み合わせて書ける。",
    "code": "type Shape = object\n  case kind: ShapeKind\n  of skCircle:\n    radius: float\n  of skRect:\n    w, h: float\n\nproc area(s: Shape): float =\n  case s.kind\n  of skCircle: PI * s.radius * s.radius\n  of skRect: s.w * s.h"
  },
  "literal-types": {
    "status": "no",
    "note": "リテラル値そのものを型にする機能はない。`distinct` 型や static パラメータで値を型に結びつける方向はあるが、TS のような値レベルの型ではない。",
    "code": "# 該当機能なし。static パラメータは値を型レベルに持ち込める\nproc repeat[N: static int](s: string): string =\n  result = s.repeat(N)\n# だが \"red\" という値だけを取る型ではない"
  },
  "pattern-matching": {
    "status": "partial",
    "note": "`case` は整数・enum・文字列に使え、object variant の判別と組み合わせられるが、ネストした分解や網羅性つきの本格的なパターンマッチは言語にない。ライブラリやマクロで拡張する方向。",
    "code": "case shape.kind\nof skCircle:\n  echo shape.radius\nof skRect:\n  echo shape.w * shape.h\n# of の網羅チェックはあるが、ネストした分解はない"
  },
  "raii": {
    "status": "yes",
    "note": "Nim 2 では `--mm:arc`/`--mm:orc` がデフォルトで、参照カウントベースの確定的な破棄が行われる。`=destroy`/`=copy`/`=sink` フックで独自の破棄処理を定義でき、デストラクタとして使える。GC の停止時間がないので組み込み用途にも使われる。",
    "code": "type FileHandle = object\n  fd: int32\n\nproc `=destroy`(h: var FileHandle) =\n  if h.fd >= 0: close(h.fd)\n  # スコープを抜けると確定的に呼ばれる"
  },
  "operator-overloading": {
    "status": "yes",
    "note": "演算子のオーバーロードが自由にできるだけでなく、記号の組み合わせで新しい演算子を定義できる。優先順位は記号の組み合わせから決まる。ユーザー定義演算子の自由度は Haskell 級で、DSL 構築の武器になる。",
    "code": "proc `+`(a, b: Vec2): Vec2 =\n  Vec2(x: a.x + b.x, y: a.y + b.y)\n\n# 新しい演算子も作れる\nproc `+++`(x: int): int = x + 3\necho 5 +++ 2   # 8"
  },
  "ownership": {
    "status": "partial",
    "note": "Nim 2 の `--mm:arc`/`--mm:orc` で move セマンティクスと所有権の検査が入った (`=sink`/`=copy` の区別、cursor による借用)。Rust ほど厳密な借用チェッカーではないが、コピーを避けて所有権を移す方向の検査はある。実効性はコンパイラの成熟度次第の面もある。",
    "code": "proc process(x: sink string) =\n  # x は所有権を移動されてくる (コピーなし)\n  echo x\n\nvar s = \"hello\"\nprocess(move s)   # 移動後は使えない\n# cursor は借用として読むだけ"
  },
  "zero-cost-abstraction": {
    "status": "yes",
    "note": "ネイティブコンパイルで、インラインイテレータは展開後ゼロコストになる。ジェネリクスも monomorphize され、ランタイムのオーバーヘッドがない。`--mm:arc` で停止時間のない確定的メモリ管理も可能で、組み込み・ゲーム用途に耐える設計。",
    "code": "# インラインイテレータはゼロコストで展開される\niterator countup(n: int): int {.inline.} =\n  var i = 0\n  while i < n:\n    yield i\n    inc i\n\nfor x in countup(10): echo x  # ループにそのまま展開される"
  },
  "integer-overflow": {
    "status": "partial",
    "note": "整数オーバーフローはデバッグビルドでは `OverflowDefect` で検出されるが、リリース (`-d:release`/`-d:danger`) ではチェックが外れ wrap する。モードによって挙動が変わるので、リリースでの安全性は自分で確認が必要。符号なし整数は全幅ある。",
    "code": "var x: int8 = 120\nx += 20\n# デバッグ: OverflowDefect が投げられる\n# リリース/デンジャー: wrap する (-112 等)"
  },
  "utility-types": {
    "status": "yes",
    "note": "template と generics の組み合わせに加えて、`when` によるコンパイル時分岐とマクロによる型のイントロスペクションがある。「型から型を作る」「型の構造を見てコードを生成する」方向は Nim のメタプログラミングの本領。",
    "code": "template isOption(T: typedesc): bool =\n  # 型を調べて bool を返す型関数\n  compiles(declval[T].isSome)\n\n# when でコンパイル時に分岐\nwhen T is seq[int]:\n  proc process(x: T) = echo \"seq\"\nelse:\n  proc process(x: T) = echo \"other\""
  },
  "template-literal-types": {
    "status": "no",
    "note": "文字列リテラル型や、その合成はない。マクロで文字列をコンパイル時に操作してコード生成はできるが、型レベルの文字列ではない。",
    "code": "# 該当機能なし。コンパイル時文字列操作はマクロの方向\nmacro makeGetter(name: static string): untyped =\n  # コンパイル時に文字列を加工してコード生成\n  result = parseStmt(\"proc get\" & name & \"*(): int = 0\")"
  },
  "structural-typing": {
    "status": "no",
    "note": "名前的型付け。ただし generics の制約や concept は構造的に「この型はこの操作を持つか」を見るので、ジェネリックなコードの中では実質ダックタイピングができる。",
    "code": "# concept は構造的な制約\ntype Drawable = concept d\n  d.draw() is void\n\nproc render(x: Drawable) = x.draw()\n# draw を持つ任意の型を受け入れる"
  },
  "multithreading": {
    "status": "yes",
    "note": "`std/threadpool` の spawn/parallel、生スレッドの `createThread`、チャネルでの通信が揃う。`--mm:arc` で共有の安全性が向上した。`parallel` 文による細かい並列制御もある。共有の安全性はコンパイラが検査するが、ロックフリーではないので注意は必要。",
    "code": "import std/threadpool\n\nlet results = spawn heavyComputation()\necho ^results   # join して結果を取る\n\nparallel:\n  for i in 0 ..< items.len:\n    process(items[i])   # 並列に回る\n\n# チャネルでメッセージも送れる"
  },
  "multiprocess": {
    "status": "yes",
    "note": "`std/osproc` で子プロセスの起動・パイプ・終了待ちができる。標準ライブラリとして完備。",
    "code": "import std/osproc\n\nlet output = execProcess(\"ls -la\")\nlet p = startProcess(\"gcc\", args=[\"main.c\"])\ndiscard p.waitForExit()"
  },
  "compile-time-eval": {
    "status": "yes",
    "note": "コンパイル時評価は Nim の強みの1つ。`const` はコンパイル時評価され、`static:` ブロックはコンパイル時に実行される。マクロはコンパイル時に NimVM (NimScript) で走り、AST を操作してコードを生成する。CTFE の実力は D に迫る。",
    "code": "const answer = block:\n  var acc = 0\n  for i in 1 .. 10: acc += i\n  acc   # コンパイル時に 55 と確定\n\nstatic:\n  echo \"compiling...\"   # コンパイル時に実行\n  # ファイルを読んだりコードを生成したりできる"
  },
  "dependent-types": {
    "status": "no",
    "note": "依存型はない。`static[T]` パラメータでコンパイル時定数を型に埋め込めるが、値に依存する型ではなくジェネリクスのコンパイル時版。",
    "code": "# static パラメータはあるが依存型ではない\nproc makeArray[N: static int](): array[N, int] =\n  result = default(array[N, int])"
  },
  "higher-kinded-types": {
    "status": "no",
    "note": "高階カインド型はない。ジェネリクスは具体型への特殊化で、型コンストラクタを多相的に扱うことはできない。",
    "code": "# 該当機能なし。Seq[T] のような具体型への特殊化のみ"
  },
  "null-safety": {
    "status": "partial",
    "note": "ref 型は nil になり得、デフォルトでは nil チェックは強制されない。実験的な strictNil チェックがあり、Option は `std/options` でライブラリ提供。型による null 安全性は完全には強制されないが、整備は進んでいる。",
    "code": "import std/options\n\nproc findUser(id: int): Option[User] =\n  if id > 0: some(User(id: id)) else: none(User)\n\n# ref は nil になり得るので、strictNil チェックを有効にすると\n# コンパイラが nil の可能性を追跡する (実験的)"
  },
  "typed-errors": {
    "status": "partial",
    "note": "`{.raises.}` プラグマで「どの例外を投げうるか」を proc の効果として追跡できる。`raises: []` なら投げないことを強制できる。ただしデフォルトは例外で、効果の追跡はオプトインの側面がある。Java の checked exception に近い発想を pragma で実現している。",
    "code": "proc parseInt(s: string): int {.raises: [ValueError].} =\n  # ValueError だけ投げると宣言。他はコンパイルエラー\n  result = parseIntHelper(s)\n\nproc safe(): void {.raises: [].} =\n  # 例外を投げないことを強制\n  discard"
  },
  "immutability-default": {
    "status": "yes",
    "note": "`let` が immutable で `var` が mutable。`const` はコンパイル時定数。`let` で束縛した値は再代入できない。ref 型の参照先は別として、束縛のイミュータブルさは Rust と同じ設計。",
    "code": "let x = 42      # immutable。再代入できない\nvar y = 10      # mutable\ny = 20          # 再代入できる\nconst pi = 3.14 # コンパイル時定数\n\n# let は束縛だけでなく、param もデフォルト immutable"
  },
  "async-concurrency": {
    "status": "yes",
    "note": "`std/asyncdispatch` の async/await がマクロベースで組み込まれている。`{.async.}` プラグマで非同期関数を書き、`await` で待つ。イベントループベースで、JavaScript の Promise に似たモデル。",
    "code": "import std/asyncdispatch\n\nproc fetchData(url: string): Future[string] {.async.} =\n  result = await httpGet(url)\n\nproc main() {.async.} =\n  let data = await fetchData(\"http://example.com\")\n  echo data\n\nwaitFor main()"
  },
  "macros": {
    "status": "yes",
    "note": "Nim の代名詞。`macro` はコンパイル時に NimVM で走り、AST (NimNode) を直接操作してコードを生成する。衛生的で、テンプレートはその簡易版。async/await 自体がマクロで実装されているほど強力で、言語機能の多くがマクロで書かれている。",
    "code": "macro debug(args: varargs[untyped]): untyped =\n  result = newStmtList()\n  for arg in args:\n    # AST を操作してコードを生成\n    result.add quote do:\n      echo `arg`.astToStr, \" = \", `arg`\n\ndebug x + y   # \"x + y = ..\" と表示されるコードに展開"
  },
  "extension-methods": {
    "status": "yes",
    "note": "proc は第一引数の型のメソッドのように呼べる (UFCS に相当)。`x.add(y)` と `add(x, y)` は同じなので、任意の型に後からメソッド風の呼び方を追加できる。既存型への拡張は事実上自由。",
    "code": "proc double(x: int): int = x * 2\n\necho 21.double()   # メソッド風に呼べる (42)\necho double(21)    # 同じ\n\n# 組み込み型にも後から追加できる"
  },
  "named-arguments": {
    "status": "yes",
    "note": "名前付き引数とデフォルト引数の両方がある。呼び出し時に名前で指定すれば順不同で、読みやすさも確保できる。可変長引数も `varargs` でサポート。",
    "code": "proc connect(host: string, port = 8080, tls = true) =\n  echo host, \":\", port\n\nconnect(\"example.com\")                    # デフォルト\nconnect(\"example.com\", port = 9090)       # 名前付き\nconnect(tls = false, host = \"example.com\")  # 順不同"
  },
  "generics": {
    "status": "yes",
    "note": "ジェネリクスは `[T]` で書き、型制約や concept で制限できる。特殊化は monomorphize されゼロコスト。`when` でコンパイル時分岐もでき、型レベルのプログラミングの土台になる。",
    "code": "proc max[T](a, b: T): T =\n  if a > b: a else: b\n\n# 制約つき\nproc sort[T: SomeNumber](xs: var seq[T]) =\n  xs.sort(cmp)\n\n# when でコンパイル時に分岐\nproc process[T](x: T): string =\n  when T is int: \"int\"\n  elif T is string: \"string\"\n  else: \"other\""
  },
  "repl": {
    "status": "partial",
    "note": "公式に `nim secret` という隠し REPL があり、`inim` というコミュニティの REPL が人気。`nim r` でファイルをコンパイルせず実行できる。成熟した公式 REPL というほどではないが、対話的な試行は可能。",
    "code": "# nim secret で対話実行 (非公式)\n# nim r script.nim でコンパイルせず実行\n# inim (community) が使いやすい REPL"
  },
  "linear-types": {
    "status": "no",
    "note": "線形型はない。ARC/ORC の所有権は affine に近いが、「必ず1回消費」を型で強制する線形性はない。`=destroy` は確定的に呼ばれるが、それはRAIIの話で線形型とは別。",
    "code": "# 該当機能なし。move/sink はあるが消費の強制ではない"
  },
  "lazy-evaluation": {
    "status": "no",
    "note": "遅延評価の言語機構はない。イテレータで遅延的なシーケンスは作れるが、関数の引数を遅延させる `lazy` キーワードのような仕組みはない。マクロで似たことはできる。",
    "code": "# 該当機能なし。イテレータで遅延シーケンスは書ける\niterator lazySeq(): int {.closure.} =\n  var i = 0\n  while true:\n    yield i\n    inc i\n# だが引数の遅延評価は言語にない"
  },
  "runtime-reflection": {
    "status": "partial",
    "note": "実行時リフレクションは限定的。`typeinfo` モジュールで基本的な型情報は取れるが、構造体のフィールドを動的に列挙したり操作したりするフルリフレクションはない。メタプログラミングはコンパイル時のマクロに倒れている。",
    "code": "# 実行時の型情報は限定的。型の判定はできる\nif x is MyType:\n  echo \"it's MyType\"\n\n# 詳細な構造の検査はマクロ (コンパイル時) でやる文化"
  },
  "destructuring": {
    "status": "yes",
    "note": "タプルの分解が `let (a, b) = t` で書ける。オブジェクトのフィールド分解はないが、タプルの分解は自然に使える。for ループでも分解できる。",
    "code": "let (name, age) = (\"Alice\", 30)\n\n# for でも分解\nfor (x, y) in [(1, 2), (3, 4)]:\n  echo x + y\n\n# タプルはフィールド名つきも書ける\ntype Point = tuple[x, y: float]\nlet p: Point = (x: 1.0, y: 2.0)\necho p.x"
  },
  "string-interpolation": {
    "status": "yes",
    "note": "`std/strformat` の `fmt\"..\"` が文字列補間。`{expr}` で任意の式を埋め込める。`fmt` はマクロで実装されていて、フォーマット指定もできる。`&` による連結はあるが、補間の方が読みやすい。",
    "code": "import std/strformat\n\nlet name = \"world\"\nlet n = 42\necho fmt\"hello, {name}! n = {n}\"\n# \"hello, world! n = 42\"\n\necho fmt\"{n:5}\"   # フォーマット指定もできる"
  },
  "first-class-functions": {
    "status": "yes",
    "note": "proc は第一級で、変数に入れて渡せる。`{.closure.}` のクロージャは外のスコープをキャプチャできる。匿名プロシージャも書け、コールバックやテストのモックに使われる。オーバーロード解決が強いので名前参照も柔軟。",
    "code": "proc add(x, y: int): int = x + y\nlet f = add\necho f(1, 2)   # 3\n\n# クロージャはキャプチャする\nvar count = 0\nlet inc = proc() = count += 1\ninc()\necho count   # 1\n\n# 匿名 proc\nlet double = proc(x: int): int = x * 2"
  },
  "iterator-comprehension": {
    "status": "yes",
    "note": "イテレータは言語の中核で、`inline` イテレータはゼロコストで展開され、`closure` イテレータはジェネレータとして動く。内包表記は `sugar` モジュールの `collect` マクロで書ける。`sequtils` に map/filter 等が揃う。",
    "code": "import std/sugar, std/sequtils\n\n# collect で内包表記風\nlet squares = collect(newSeq):\n  for x in 1 .. 10: x * x\n\n# map/filter も揃う\nlet evens = squares.filter(x => x mod 2 == 0)\n\n# inline iterator はゼロコスト\nfor x in countup(10): echo x"
  },
  "traits-interfaces": {
    "status": "partial",
    "note": "伝統的な interface はなく、動的ディスパッチは `ref object` + `method` で行う。`concept` は構造的な制約で、「この型はこの操作を持つか」を検査する。concept は実験的な側面が長く続いていて、Nim 2 で改善されつつある。",
    "code": "# concept で構造的な制約\ntype Drawable = concept d\n  d.draw() is void\n\nproc render(x: Drawable) = x.draw()\n\n# 動的ディスパッチは method で\nmethod draw(c: Circle) {.base.} = echo \"circle\"\n# interface というキーワードはない"
  },
  "tail-call-optimization": {
    "status": "no",
    "note": "末尾呼び出し最適化の保証はない。コンパイラが最適化することはあるかもしれないが、言語仕様として依存できるものではない。深い再帰はループに書き換える。",
    "code": "# 該当機能なし。再帰は深さに注意"
  },
  "actor-csp": {
    "status": "partial",
    "note": "`std/channels` や threadpool でメッセージパッシングはできるが、Erlang 的なアクターモデルは言語組み込みではない。スレッド間チャネルはあるのでCSP風には書けるが、アクターとしてのフレームワークは外部ライブラリ頼み。",
    "code": "import std/channels\n\nvar ch = initChannel[int]()\nspawn:\n  ch.send(42)\nlet v = ch.recv()\n# アクターモデルというよりチャネル通信"
  },
  "arbitrary-precision": {
    "status": "no",
    "note": "標準ライブラリに多倍長整数はない。外部ライブラリ (`nim-bigint` 等) を使う。`int`/`int64` 等の固定精度のみ。",
    "code": "# 該当機能なし。外部ライブラリを使う\n# nimble install nim-bigint"
  },
  "optional-chaining": {
    "status": "no",
    "note": "`?.` や `??` はない。Option を使うか、nil チェックを書く。ref 型が nil になり得る言語だが、チェーン構文はない。",
    "code": "# 該当機能なし。Option か if で書く\nif user != nil and user.address != nil:\n  echo user.address.city"
  },
  "range-slicing": {
    "status": "yes",
    "note": "`..` で range を書き、配列や文字列のスライスは `s[a..b]`。`^` で末端からの計算 (`s[0..^2]` は最後から2番目まで) ができるのが便利。スライスはコピーしないビュー。",
    "code": "var arr = @[1, 2, 3, 4, 5]\n\necho arr[1 .. 3]    # @[2,3,4]\necho arr[0 .. ^2]   # ^ は末端から。@[1,2,3,4]\n\nfor i in 0 ..< arr.len:   # 0 〜 len-1\n  echo arr[i]\n\nvar s = \"hello\"\necho s[1 .. 3]   # \"ell\""
  },
  "generators": {
    "status": "yes",
    "note": "イテレータがジェネレータそのもの。`yield` で値を返し、`inline` は展開、`closure` は状態を持って再開できる。無限シーケンスも書ける。Python のジェネレータに相当する機能が言語組み込み。",
    "code": "iterator fib(): int {.closure.} =\n  var a, b = 0, 1\n  while true:\n    yield a\n    (a, b) = (b, a + b)\n\nvar gen = fib\nfor _ in 1 .. 10:\n  echo gen()   # 0, 1, 1, 2, 3, 5, 8, 13, 21, 34"
  },
  "pipeline-operator": {
    "status": "no",
    "note": "パイプライン演算子はないが、UFCS があるので `x.map(f).filter(g)` のようにメソッドチェーンで書ける。`|` や `|>` はない。",
    "code": "# UFCS でチェーンする\nimport std/sequtils\nlet r = arr.map(x => x * 2).filter(x => x > 4)\n# |> はないが見た目は同じ"
  },
  "tuples-multiple-returns": {
    "status": "yes",
    "note": "タプルは言語組み込みで、フィールド名つきも書ける。分解代入もできる。複数戻り値の用途はタプルで素直に書ける。",
    "code": "# タプルは第一級\ntype Point = tuple[x, y: float]\n\nproc divmod(a, b: int): (int, int) =\n  (a div b, a mod b)\n\nlet (q, r) = divmod(17, 5)\necho q   # 3\necho r   # 2"
  },
  "design-by-contract": {
    "status": "no",
    "note": "DbC の言語組み込み機能はない。`assert`/`doAssert` はあるが、`in`/`out`/`invariant` のような契約はない。マクロで自作する方向。",
    "code": "# 該当機能なし。assert はあるが契約ではない\nassert x > 0"
  },
  "mixin-traits": {
    "status": "no",
    "note": "トレイトの継承や mixin による実装の共有はない。コード共有は template/macro による生成か、コンポジションで行う。`mixin` キーワードはマクロの衛生管理用で、mixin 継承とは別物。",
    "code": "# 該当機能なし。template でコード生成して共有はできる\ntemplate implementEq(T: typedesc) =\n  proc `==`(a, b: T): bool = a.id == b.id\n# だが mixin 継承ではない"
  },
  "variables": {
    "status": "yes",
    "note": "`let` (immutable)・`var` (mutable)・`const` (コンパイル時定数) の3つ。型推論が効き、明示的に書くこともできる。",
    "code": "let x = 42        # immutable、型推論\nvar y: int = 10   # mutable、型明示\nconst pi = 3.14   # コンパイル時定数\n\ny = 20            # var だけ再代入できる"
  },
  "functions": {
    "status": "yes",
    "note": "`proc` が基本で、`func` は副作用なしを示す。`{.pragma.}` で効果や属性を付ける。オーバーロード解決が強く、UFCS でメソッド風に呼べる。シグネチャに効果 (`raises` 等) を書けるのも特徴。",
    "code": "proc add(x, y: int): int = x + y\n\n# func は副作用なし\nfunc pure_add(x, y: int): int = x + y\n\n# pragma で効果を宣言\nproc risky(s: string): int {.raises: [ValueError].} =\n  parseInt(s)"
  },
  "classes-inheritance": {
    "status": "yes",
    "note": "object は単一継承で、ref object にすると参照型+動的ディスパッチ。`method` で仮想関数、`base` プラグマで基底メソッドを示す。多重継承はない。struct 的な object は値型で継承もできる。",
    "code": "type\n  Animal = ref object of RootObj\n    name: string\n  Dog = ref object of Animal\n    breed: string\n\nmethod speak(a: Animal) {.base.} = echo \"...\"\nmethod speak(d: Dog) = echo \"woof\"\n\n# object は値型でも継承できる"
  },
  "exceptions": {
    "status": "yes",
    "note": "`raise`/`try`/`except`/`finally` の例外がある。`CatchableError` と `Defect` (バグ・回復不能) が分かれていて、`Defect` は catch すべきでない。`{.raises.}` で効果を追跡できるのが特徴。",
    "code": "try:\n  risky()\nexcept ValueError as e:\n  echo \"value error: \", e.msg\nexcept CatchableError as e:\n  echo \"other: \", e.msg\nfinally:\n  cleanup()\n\n# Defect (バグ) は catch しないのが流儀"
  },
  "enums-adt": {
    "status": "yes",
    "note": "enum は名前つきの値の列挙で、`$` で文字列化できる。object variant (case object) でペイロードつきの ADT も書ける。`pure` プラグマで名前空間を分けられる。",
    "code": "type Color = enum red, green, blue\n\necho red        # \"red\" と表示される\n\n# ADT 的なものは object variant\ntype Shape = object\n  case kind: ShapeKind\n  of skCircle: radius: float\n  of skRect: w, h: float"
  },
  "type-inference": {
    "status": "yes",
    "note": "`let x = 42` で型を推論。proc の引数も `auto` で書ける。ジェネリクスの型引数は実引数から推論される。ML 系のような全局推論ではないが実用的な範囲。",
    "code": "let x = 42        # int\nlet s = \"hello\"   # string\nlet arr = @[1, 2] # seq[int]\n\n# proc の引数も auto で推論\nproc show(x: auto) = echo x"
  },
  "loops": {
    "status": "yes",
    "note": "`for` は range・配列・イテレータを回せ、`while`/`block` もある。`break`/`continue` で制御し、`block name:` でラベルつき脱出もできる。`for` でタプルを分解しながら回せるのも便利。",
    "code": "for i in 0 ..< 10: echo i    # 0 〜 9\nfor x in items: echo x\nfor (k, v) in pairs(map): echo k, v\n\nblock outer:\n  for x in xs:\n    for y in ys:\n      if cond: break outer   # ラベルつき脱出"
  },
  "arrays-literals": {
    "status": "yes",
    "note": "`[1, 2, 3]` で固定長配列、`@[1, 2, 3]` で seq (動的配列)。`array[N, T]` と `seq[T]` が区別される。`newSeq` で構築もできる。",
    "code": "var fixed: array[3, int] = [1, 2, 3]\nvar dynamic: seq[int] = @[1, 2, 3]\n\ndynamic.add(4)\necho dynamic.len   # 4\n\n# 多次元も書ける\nvar matrix = @[@[1, 2], @[3, 4]]"
  },
  "maps-literals": {
    "status": "partial",
    "note": "連想配列は `std/tables` の `Table`/`OrderedTable`/`CountTable` でライブラリ提供。リテラル構文はないが `initTable` や `toTable` で構築できる。組み込みリテラルがないのは惜しい。",
    "code": "import std/tables\n\nvar scores = initTable[string, int]()\nscores[\"alice\"] = 90\nscores[\"bob\"] = 75\n\n# toTable でシーケンスから変換\nlet pairs = @[(\"a\", 1), (\"b\", 2)]\nlet m = pairs.toTable"
  },
  "lambdas": {
    "status": "yes",
    "note": "`proc(x: int): int = x * 2` の匿名プロシージャや、`=>` の sugar 形式でラムダが書ける。クロージャはキャプチャでき、イテレータやコールバックに使われる。`std/sugar` の `=>` で軽く書けるのが便利。",
    "code": "import std/sugar\n\n# sugar の => で軽い\nlet double = (x: int) => x * 2\necho double(5)   # 10\n\n# 正式な形式\nlet add = proc(x, y: int): int = x + y\n\n# キャプチャもできる\nvar offset = 10\nlet addOffset = proc(x: int): int = x + offset"
  },
  "default-varargs": {
    "status": "yes",
    "note": "デフォルト引数と可変長引数 (`varargs`) の両方がある。`varargs[T]` は型安全で、`varargs[untyped]` はマクロで任意の引数を受けられる。",
    "code": "proc greet(name = \"world\", punctuation = \"!\") =\n  echo \"hello, \", name, punctuation\n\n# 可変長引数\nproc sum(nums: varargs[int]): int =\n  result = 0\n  for n in nums: result += n\n\necho sum(1, 2, 3, 4)   # 10"
  },
  "regex-literal": {
    "status": "yes",
    "note": "`std/re` または `std/nre` で正規表現が使える。`re\"pattern\"` の形式でコンパイル時に正規表現を検査できる。PCRE ベースで機能は十分。",
    "code": "import std/re\n\nlet pattern = re\"(\\w+)@(\\w+)\"\nlet m = \"user@host\".match(pattern)\nif m.isSome:\n  echo m.get.captures[0]   # \"user\""
  },
  "modules": {
    "status": "yes",
    "note": "`import module` でインポート。`import module as x` で別名、`from module import sym` で特定シンボルだけ、`include` でファイルをテキスト的に埋め込む。nimble がパッケージマネージャ。",
    "code": "import std/strutils\nimport std/sequtils as sq\nfrom std/os import fileExists\ninclude mymodule   # テキスト的に埋め込む"
  },
  "casting-conversion": {
    "status": "yes",
    "note": "`cast[T](x)` がビットキャスト、`T(x)` が変換。`toInt`/`toFloat` などの変換 proc もある。`converter` で暗黙変換を定義できる (後述)。cast は危険なので注意が必要。",
    "code": "let f = 3.14\nlet i = int(f)        # 変換 (丸め)\nlet bits = cast[int32](3.14f)   # ビットキャスト (危険)\n\n# 型安全な変換は T(x) を使う"
  },
  "visibility": {
    "status": "yes",
    "note": "シンボルに `*` を付けると export される。付けないシンボルはモジュール内だけ。`import` した側は `module.symbol` でアクセスする。カプセル化はシンプルだが効果的。",
    "code": "proc publicProc*(): int = 42   # * で公開\nproc privateProc(): int = 0    # 公開されない\n\ntype\n  PublicType* = object\n    field*: int   # フィールドも個別に制御"
  },
  "custom-operators": {
    "status": "yes",
    "note": "記号の組み合わせで自由に演算子を定義できる。優先順位は最初の記号から決まる規則。これは Haskell に近い自由度で、DSL 構築の強力な武器になる。",
    "code": "# 新しい演算子を作れる\nproc `<+>`(a, b: int): int = a + b * 2\n\necho 3 <+> 4   # 11\n\n# 矢印っぽい演算子も\nproc `|>`(x: int, f: proc(x: int): int): int = f(x)\n# パイプラインも自作できる"
  },
  "type-narrowing": {
    "status": "partial",
    "note": "`is` で型判定はできるが、TS のようなフロー解析による自動 narrowing はない。`of` 演算子で object variant の case を検査し、キャストして使う。",
    "code": "if x is string:\n  echo x.len   # x は string として使える\n\n# object variant の判別\ncase shape.kind\nof skCircle: echo shape.radius\nof skRect: echo shape.w\n# フローによる自動絞り込みはない"
  },
  "ffi-c-interop": {
    "status": "yes",
    "note": "`{.importc.}`/`{.exportc.}`/`{.extern.}` で C との相互運用が非常に簡単。ヘッダを include して直接 C の関数を呼べる。`{.emit.}` で C コードを埋め込むこともできる。C 資産との統合は Nim の強みの1つ。",
    "code": "proc printf(format: cstring): int {.importc, header: \"<stdio.h>\".}\n\nprintf(\"hello %d\\n\", 42)\n\n# exportc で C から呼べるようにもできる\nproc nimFunc(x: int): int {.exportc.} = x * 2"
  },
  "eval": {
    "status": "partial",
    "note": "NimScript (Nim のサブセット) はコンパイラに組み込まれた VM で実行でき、コンパイル時のメタプログラミングに使われる。実行時に NimScript を eval するには compiler をライブラリとして埋め込む必要があり、手軽ではない。",
    "code": "# コンパイル時の NimScript は強力\nstatic:\n  echo \"compile time\"\n  # ファイルを読んだりコードを生成できる\n\n# 実行時 eval は compiler as a library が必要"
  },
  "inheritance-control": {
    "status": "partial",
    "note": "`final` プラグマで継承を防げる。`method` の動的ディスパッチは `base` で基底を示す。ただし sealed class のような「閉じた階層」の概念はなく、interface による実装制限もない。制御は限定的。",
    "code": "type Final = object {.final.}   # 継承できない\n\ntype Base = ref object of RootObj\nmethod work(b: Base) {.base.} = discard\n# method は動的ディスパッチ。base で基底を示す"
  },
  "multiple-dispatch": {
    "status": "yes",
    "note": "`method` はマルチメソッドで、複数の引数の型に基づいて動的にディスパッチされる。これは Julia や Common Lisp に近い機能で、オーバーロード (静的) とは別物。visitor パターンが要らない場面がある。",
    "code": "type\n  Shape = ref object of RootObj\n  Circle = ref object of Shape\n  Rect = ref object of Shape\n\nmethod collide(a, b: Shape) = echo \"generic\"\nmethod collide(a: Circle, b: Circle) = echo \"circle-circle\"\nmethod collide(a: Circle, b: Rect) = echo \"circle-rect\"\n\n# 実行時の型の組み合わせでディスパッチされる"
  },
  "records-structs": {
    "status": "yes",
    "note": "object は値型でフィールド・メソッドを持てる。ref object は参照型。tuple もレコード的に使える。`{.acyclic.}` や `{.final.}` などのプラグマで属性を制御できる。",
    "code": "type Point = object\n  x, y: float\n\nproc length(p: Point): float =\n  sqrt(p.x * p.x + p.y * p.y)\n\n# 値型なので代入はコピー\nvar a = Point(x: 1, y: 2)\nvar b = a\nb.x = 5   # a.x は変わらない"
  },
  "properties-accessors": {
    "status": "no",
    "note": "プロパティ構文 (フィールドに見えるが実はメソッド) はない。ただし UFCS があるので `x.len` と `len(x)` は同じで、フィールドアクセスとproc呼び出しの見た目が統一されている。これはプロパティとは違うが実用的な代替になっている。",
    "code": "# プロパティ構文はないが UFCS で統一されている\nproc length*(p: Point): float =\n  sqrt(p.x * p.x + p.y * p.y)\n\necho p.length   # len(p) と同じ。フィールドのように見える"
  },
  "implicit-conversions": {
    "status": "yes",
    "note": "`converter` で暗黙変換を定義できる。`converter toInt(x: string): int` のように書くと、int が必要な場所に string を渡しても自動で変換される。便利だが、濫用すると何が起きているか分からなくなるので注意が必要な機能。",
    "code": "converter toInt(x: string): int =\n  parseInt(x)\n\nproc needsInt(x: int) = echo x\nneedsInt(\"42\")   # string が自動で int に変換される\n# 便利だが濫用注意"
  },
  "for-comprehension": {
    "status": "partial",
    "note": "言語組み込みの内包表記はないが、`std/sugar` の `collect` マクロで内包表記風に書ける。`sequtils` の map/filter も揃っている。do 記法はない。",
    "code": "import std/sugar\n\n# collect で内包表記風\nlet squares = collect(newSeq):\n  for x in 1 .. 10: x * x\n\n# map/filter でも\nimport std/sequtils\nlet evens = squares.filter(x => x mod 2 == 0)"
  },
  "concurrency-primitives": {
    "status": "yes",
    "note": "`std/locks` に Lock/Cond、`std/atomics` に atomic 操作がある。`shared` なデータへのアクセスはコンパイラが検査する。`std/isolated` でスレッド間の所有権移動を安全にできる。ロックフリーの原子操作も揃う。",
    "code": "import std/locks, std/atomics\n\nvar lock: Lock\ninitLock(lock)\n\nvar counter: Atomic[int]\ncounter.store(0)\ndiscard counter.fetchAdd(1)   # atomic に加算\n\nwithLock lock:\n  # ロック中の処理\n  discard"
  },
  "numeric-literals": {
    "status": "yes",
    "note": "アンダースコア区切り・16進/8進/2進・サフィックスが揃う。`1_000_000`、`0xFF`、`0b1010`、`5'i8` のように書ける。カスタムリテラルも定義できる。",
    "code": "let a = 1_000_000\nlet b = 0xFF_FF\nlet c = 0b1010_1010\nlet d = 5'i8        # 型サフィックス\n\n# カスタムリテラルも定義できる\nproc `'big`(s: string): auto = parseBigInt(s)\n# 123'big と書ける"
  },
  "labels-goto": {
    "status": "yes",
    "note": "`block name:` と `break name` でラベルつき脱出ができる。goto はない。ネストしたループからの脱出はラベルで書ける。",
    "code": "block outer:\n  for x in xs:\n    for y in ys:\n      if cond:\n        break outer   # 外側まで抜ける\n      if skip:\n        break inner   # 内側だけ抜ける"
  },
  "unsigned-integers": {
    "status": "yes",
    "note": "`uint`/`uint8`/`uint16`/`uint32`/`uint64` が符号なしで全幅揃う。`int`/`int8`..`int64` が符号つき。`byte` は uint8 のエイリアス。",
    "code": "var a: uint8 = 255\nvar b: uint64 = 18_446_744_073_709_551_615'u64\nvar c: int64 = -42\nvar d: byte = 0xFF   # uint8 の別名"
  },
  "function-overloading": {
    "status": "yes",
    "note": "引数の型・個数によるオーバーロードが自由にできる。解決は強力で、ジェネリクスとの組み合わせも含めて最適な候補が選ばれる。UFCS でメソッド風に呼ばれるものも対象。",
    "code": "proc show(x: int) = echo \"int\"\nproc show(x: string) = echo \"string\"\nproc show[T](x: seq[T]) = echo \"seq\"\n\nshow(42)      # int\nshow(\"hi\")    # string\nshow(@[1,2])  # seq"
  },
  "partial-application": {
    "status": "no",
    "note": "カリー化や部分適用の構文はない。クロージャでラップして書く。",
    "code": "# 該当機能なし。クロージャで書く\nproc add(x, y: int): int = x + y\nlet add5 = proc(y: int): int = add(5, y)\necho add5(3)   # 8"
  },
  "spread-rest": {
    "status": "partial",
    "note": "`varargs` で可変長引数は書けるが、配列を引数に展開するスプレッド構文はない。`apply` 的なものはマクロで書く方向。",
    "code": "proc sum(nums: varargs[int]): int =\n  result = 0\n  for n in nums: result += n\n\necho sum(1, 2, 3)\n# 配列を展開する構文はない"
  },
  "bitwise-ops": {
    "status": "yes",
    "note": "`and`/`or`/`xor`/`not`/`shl`/`shr` がビット演算。`std/bitops` に popcount や rotate などの操作がある。`asm` 文でインラインアセンブリも使える。",
    "code": "let x = a and b or c xor not d\nlet s = v shl 3\n\nimport std/bitops\nlet n = countSetBits(bits)   # popcount"
  },
  "effect-handlers": {
    "status": "no",
    "note": "代数的エフェクトハンドラはない。`{.raises.}`/`{.tags.}` で効果を追跡する仕組みはあるが、それは効果の宣言であってハンドリングではない。",
    "code": "# エフェクトハンドラはない。効果の追跡はできるが\nproc f() {.raises: [IOError], tags: [].} = discard\n# ハンドリングする構文はない"
  },
  "string-unicode": {
    "status": "partial",
    "note": "string はバイト列で、UTF-8 を前提とするが強制ではない。`std/unicode` に rune 操作、`std/encodings` で変換。文字列補間・マルチライン・raw 文字列は揃う。Unicode の扱いはライブラリレベルで、型による区別はない。",
    "code": "let s = \"こんにちは\"\n# string はバイト列。UTF-8 前提だが強制ではない\n\nimport std/unicode\nfor r in s.runes:\n  echo r   # rune (コードポイント) 単位で回せる\n\n# 補間は strformat で"
  },
  "value-vs-reference": {
    "status": "yes",
    "note": "object は値型、ref object は参照型という明確な住み分け。`var`/`ptr`/`ref` で参照の度合いを制御できる。値型のコピーは `=copy` フックで制御可能。",
    "code": "type\n  Point = object    # 値型\n    x, y: float\n  Node = ref object # 参照型\n    val: int\n\nvar a = Point(x: 1, y: 2)\nvar b = a      # コピー\nb.x = 5        # a.x は変わらない\n\nvar n1 = Node(val: 1)\nvar n2 = n1    # 参照のコピー\nn2.val = 5     # n1.val も 5 になる"
  },
  "equality-semantics": {
    "status": "yes",
    "note": "`==` は構造的な等価性で、`is` は参照の同一性。`==` はオーバーロードできる。object の比較はデフォルトでフィールドごとの比較になる。",
    "code": "var a = @[1, 2, 3]\nvar b = @[1, 2, 3]\n\necho a == b   # true (構造的に等しい)\necho a is b   # false (別オブジェクト)\n\n# == はオーバーロードできる\nproc `==`(a, b: Point): bool =\n  a.x == b.x and a.y == b.y"
  },
  "expression-oriented": {
    "status": "partial",
    "note": "`if`/`case`/`try` は式として値を返せるが、多くの構文は文指向。`result` 変数に代入して返すスタイルが多い。完全な式指向ではないが、制御構造を式として使える場面は多い。",
    "code": "# if は式として使える\nlet x = if cond: 1 else: 2\n\n# case も式\ntype Kind = enum k1, k2\nlet label = case kind\n  of k1: \"one\"\n  of k2: \"two\"\n\n# だが for/while は文"
  },
  "type-alias-newtype": {
    "status": "yes",
    "note": "`type X = Y` がエイリアス、`distinct X` が厳密に別型を作る。`distinct` は演算子も継承しないので、newtype として本格的。`{.borrow.}` で必要な演算だけ借りられる。",
    "code": "type Meters = distinct float\ntype Seconds = distinct float\n\n# Meters と Seconds は別型。足せない\nvar m: Meters = 10.Meters\n# var s: Seconds = m   # エラー\n\n# borrow で必要な演算だけ借りる\nproc `+`(a, b: Meters): Meters {.borrow.}\n# これで Meters 同士は足せるが float とは混ざらない"
  },
  "delegation": {
    "status": "no",
    "note": "委譲の言語機能はない。コンポジションはフィールド+proc 転送で書く。",
    "code": "# 該当機能なし。転送は手で書く\nproc work(o: Outer): int = o.inner.work()"
  },
  "bounds-checking": {
    "status": "yes",
    "note": "配列・文字列の範囲チェックはデフォルトで有効。違反は `IndexDefect` で、リリースでも残る。`--boundChecks:off` で外せるが明示的な選択。デバッグでは確実に検出される。",
    "code": "var arr = @[1, 2, 3]\n# echo arr[5]   # IndexDefect が投げられる\n\n# 範囲チェックはデフォルトで有効。\n# 外すのは --boundChecks:off の明示的な選択"
  },
  "gc-memory": {
    "status": "yes",
    "note": "メモリ管理が選べるのが特徴。`--mm:arc` (参照カウント・確定的) が Nim 2 のデフォルトで、`--mm:orc` はサイクルも処理。`--mm:refc` (従来のGC) や `--mm:none` + 手動も可能。GC の停止時間を避けたい組み込み用途にも対応できる。",
    "code": "# nim c --mm:arc main.nim   # 参照カウント (デフォルト)\n# nim c --mm:orc main.nim   # arc + サイクル検出\n# nim c --mm:none main.nim  # 手動管理\n\n# arc ではデストラクタが確定的に走る"
  },
  "shadowing": {
    "status": "yes",
    "note": "シャドーイングは許可されている。内側のスコープで同じ名前を宣言すると外を隠す。再代入は `var` だけなので、シャドーイングの動機は薄いが禁止はされていない。",
    "code": "let x = 1\nif true:\n  let x = 2   # シャドーイング。外の x は隠れる\n  echo x      # 2\necho x          # 1"
  },
  "gradual-typing": {
    "status": "no",
    "note": "完全な静的型付け。動的な型はない。マクロで動的なコードを生成することはできるが、実行時に型を曖昧にする仕組みはない。",
    "code": "# 該当機能なし。全て静的に型付けされる"
  },
  "simd-vectors": {
    "status": "partial",
    "note": "言語組み込みの SIMD 型はない。コンパイラの自動ベクトル化や、外部ライブラリ (`nim-simd` 等) で SIMD を使う。インライン asm で直接書くこともできる。",
    "code": "# 言語組み込みの SIMD 型はない\n# asm 文で直接書くか、外部ライブラリを使う\nasm \"\"\"\n  movaps %xmm0, %xmm1\n\"\"\""
  },
  "assertions": {
    "status": "yes",
    "note": "`assert` はデバッグで有効、`doAssert` はリリースでも残る。`static assert` はコンパイル時。テストモジュールと組み合わせて使う。",
    "code": "assert x > 0          # デバッグのみ\ndoAssert x > 0        # リリースでも残る\nstatic: assert sizeof(int) == 4   # コンパイル時"
  },
  "nested-local-functions": {
    "status": "yes",
    "note": "proc はネストして定義でき、外のスコープをキャプチャできる。クロージャとして外に持ち出すこともできる。テストやヘルパーの局所化に便利。",
    "code": "proc outer() =\n  var count = 0\n\n  proc increment() =   # ネストした proc\n    count += 1          # 外をキャプチャ\n\n  increment()\n  echo count"
  },
  "annotations-decorators": {
    "status": "yes",
    "note": "`{.pragma.}` が属性で、ユーザー定義のプラグマも作れる。`{.deprecated.}`/`{.inline.}`/`{.raises.}` など組み込みのものは多い。マクロと組み合わせてアノテーション駆動のメタプログラミングができる。",
    "code": "proc old() {.deprecated.} = discard\nproc fast() {.inline.} = discard\n\n# ユーザー定義プラグマ\ntemplate mytag: untyped = discard\nproc tagged() {.mytag.} = discard\n# マクロで読み出して処理できる"
  },
  "statics-singletons": {
    "status": "partial",
    "note": "クラスがないので静的メンバーという概念はないが、モジュールレベルの `var`/`const`/`let` は実質シングルトン。`static` ブロックはコンパイル時実行用で、静的メンバーとは別物。object に紐付く定数は enum や const で名前空間を切る。",
    "code": "# モジュールレベルは実質シングルトン\nvar instanceCount = 0\nconst maxConn = 100\n\n# object に紐付く静的なものは enum や const で\ntype Config = object\nconst defaultPort = 8080   # モジュールスコープ"
  },
  "raw-multiline-strings": {
    "status": "yes",
    "note": "`r\"..\"` が raw 文字列、三連引用 `\"\"\"..\"\"\"` が複数行。エスケープを無効にしたり複数行をそのまま書いたりできる。",
    "code": "let raw = r\"C:\\no\\escape\"   # エスケープなし\n\nlet multi = \"\"\"\nline1\nline2\n\"\"\"   # 複数行そのまま\n\necho raw, multi"
  },
  "pointers-references": {
    "status": "yes",
    "note": "`ptr`/`ref`/`addr` でポインタと参照を扱える。`ptr` は unsafe な生ポインタ、`ref` は GC/ARC 管理の参照。`addr` でアドレス取得。ポインタ演算も可能。",
    "code": "var x = 42\nvar p: ptr int = addr x\np[] = 10   # デリファレンスは []\n\nvar r: ref int\nnew(r)\nr[] = 20   # ref も管理される"
  },
  "concepts-constraints": {
    "status": "partial",
    "note": "`concept` で「この型はこの操作を持つか」を構造的に検査できる。ジェネリクスの制約に使う。長らく実験的だったが Nim 2 で改善されつつある。型クラスのような包括的なシステムではないが、構造的な制約としては機能する。",
    "code": "type Comparable = concept x, y\n  (x < y) is bool\n\nproc sort[T: Comparable](xs: var seq[T]) =\n  # T は < で比較できる必要がある\n  xs.sort(cmp)"
  },
  "significant-whitespace": {
    "status": "yes",
    "note": "Python と同じくインデントが構文。ブレースはなく、コロンとインデントでブロックを表す。タブは使えずスペースのみ。セミコロンも不要。",
    "code": "if cond:\n  doA()\nelse:\n  doB()\n\nfor x in items:\n  echo x\n  # インデントがブロックの範囲"
  },
  "homoiconicity": {
    "status": "partial",
    "note": "厳密な同図像性 (コード=データ) ではないが、マクロが AST (NimNode) を直接操作する構造になっていて、Lisp のマクロに近いメタプログラミングができる。「コードをデータとして操作する」実質はあるが、構文とデータが同じ形ではない。",
    "code": "# マクロは AST を直接操作する\nmacro inspect(x: untyped): untyped =\n  echo x.treeRepr   # AST の構造を見られる\n  result = x\n\n# Lisp ほど同図像ではないが、\n# コードをデータとして操作する実質はある"
  },
  "doc-comments": {
    "status": "yes",
    "note": "`##` がドキュメントコメント。`nim doc` で HTML ドキュメントを生成できる。reStructuredText や Markdown で書ける。",
    "code": "## Adds two numbers.\n## `a` is the first number.\n## `b` is the second number.\nproc add(a, b: int): int = a + b\n\n# nim doc main.nim で HTML 生成"
  },
  "conditional-compilation": {
    "status": "yes",
    "note": "`when` がコンパイル時分岐で、`defined` や `compileOption` で条件を検査できる。`when defined(linux)` や `when isMainModule` など、プラットフォームやモジュールのコンテキストで分岐できる。",
    "code": "when defined(linux):\n  echo \"linux\"\nelif defined(windows):\n  echo \"windows\"\n\nwhen isMainModule:\n  echo \"main module\"   # 直接実行された時だけ\n\nwhen compileOption(\"threads\"):\n  echo \"threads enabled\""
  },
  "weak-references": {
    "status": "no",
    "note": "弱参照の標準的な仕組みはない。ARC/ORC は参照カウントなのでサイクルは `orc` のサイクル検出で処理する。弱参照が必要なキャッシュは自前で管理する。",
    "code": "# 該当機能なし。--mm:orc のサイクル検出で代替する方向"
  },
  "resource-cleanup": {
    "status": "yes",
    "note": "`defer` が組み込みで、スコープを抜ける時に実行される。`=destroy` フックで型の破棄処理を定義でき、ARC/ORC では確定的に呼ばれる。RAII と defer の二本立て。",
    "code": "proc process() =\n  let f = open(\"data.txt\")\n  defer: f.close()   # スコープを抜けると実行\n\n  # =destroy で型の破棄処理も定義できる\n  # ARC では確定的に呼ばれる"
  },
  "serialization": {
    "status": "partial",
    "note": "`std/json` で JSON のパースと生成はできるが、object との自動マッピングは限定的。`std/jsonutils` で toJson/fromJson が強化された。本格的なシリアライズは外部ライブラリ (serialization, jsony 等) を使うことが多い。",
    "code": "import std/json, std/jsonutils\n\nlet j = %*{\"name\": \"alice\", \"age\": 30}\necho j[\"name\"].getStr\n\n# object へのマッピングは jsonutils で\nlet jsonStr = $(%* Point(x: 1, y: 2))\n# だが本格運用は外部ライブラリが多い"
  },
  "builtin-testing": {
    "status": "yes",
    "note": "`std/unittest` が標準ライブラリで、`suite`/`test`/`check`/`require` の構造で書ける。`--mm:arc` でも動き、テストの実行は `testament` や `nimble test` で。言語組み込みではないが標準装備。",
    "code": "import std/unittest\n\nsuite \"math\":\n  test \"addition\":\n    check add(2, 3) == 5\n    require add(0, 0) == 0\n\n  test \"overflow\":\n    expect OverflowDefect:\n      discard int8.high + 1"
  },
  "datetime": {
    "status": "yes",
    "note": "`std/times` に `DateTime`/`Time`/`Duration` があり、タイムゾーン・パース・フォーマットが揃う。`initDateTime` や `now()` で操作できる。期間の計算も自然に書ける。",
    "code": "import std/times\n\nlet now = now()\nlet future = now + 2.hours + 30.minutes\n\necho now.format(\"yyyy-MM-dd HH:mm:ss\")\necho now.utc   # UTC に変換"
  }
};

for (const e of EXPRESSIONS) {
  const n = NIM_ENTRIES[e.id];
  if (n) e.entries.nim = n;
}
