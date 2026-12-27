// D言語 (DMD v2.x) のエントリ。CTFE・range・UFCS・mixin・DbC が特色。

const D_ENTRIES = {
  "union-types": {
    "status": "partial",
    "note": "言語レベルの判別可能な共用体はないが、標準ライブラリの `std.sumtype` が ADT 的な型とパターンマッチ風の `match` を提供する。ライブラリ実装なので網羅性検査などは言語組み込みのものより弱い。",
    "code": "import std.sumtype;\n\nalias Shape = SumType!(Circle, Rect);\n\nauto area(Shape s) {\n    return s.match!(\n        (Circle c) => PI * c.r * c.r,\n        (Rect r) => r.w * r.h,\n    );\n}"
  },
  "literal-types": {
    "status": "no",
    "note": "リテラル値そのものを型にする機能はない。コンパイル時定数 (`enum`) と template の値パラメータで「値を型に結びつける」ことはできるが、TS のような値の型としての表現ではない。",
    "code": "// 該当機能なし。コンパイル時定数は書けるが型ではない\nenum red = \"red\";\n// template 値パラメータで型を値に依存させることはできる\ntemplate Fixed(size_t N) { alias int[N] arr; }"
  },
  "pattern-matching": {
    "status": "partial",
    "note": "言語組み込みのパターンマッチはなく、switch は整数/enum/文字列の古典的なもの。`std.sumtype` の `match` がライブラリレベルで実現しているが、言語組み込みのものと比べると網羅性や構文の自然さで劣る。",
    "code": "// 言語の switch は古典的\nswitch (x) {\n    case 1: .. break;\n    default: ..\n}\n\n// ADT への match はライブラリ\nshape.match!(\n    (Circle c) => useCircle(c),\n    _ => fallback(),\n);"
  },
  "raii": {
    "status": "yes",
    "note": "struct は値型でデストラクタを持ち、スコープを抜けると確定的に呼ばれる。さらに `scope(exit)`/`scope(failure)`/`scope(success)` という独特のスコープガード構文があり、任意の処理を脱出条件に紐付けられる。これは D が生み出して Zig の defer/errdefer 等に影響した機能。",
    "code": "void write(string path) {\n    auto f = File(path, \"w\");\n    scope(exit) f.close();        // どう抜けても実行\n    scope(failure) rollback();    // 例外時だけ\n    scope(success) commit();      // 正常時だけ\n    f.write(data);\n}"
  },
  "operator-overloading": {
    "status": "yes",
    "note": "`opBinary`/`opUnary`/`opCmp`/`opEquals` 等でほぼ全ての演算子をオーバーロードできる。`opDispatch` は未定義メソッド呼び出しを動的に解釈する強力な抜け道で、DSL 構築に使われる。演算子の意味づけの自由度は C++ 級。",
    "code": "struct Vec2 {\n    double x, y;\n    Vec2 opBinary(string op)(Vec2 rhs) const\n        if (op == \"+\")\n    {\n        return Vec2(x + rhs.x, y + rhs.y);\n    }\n    // 逆算・複合代入・比較も個別に定義できる\n}"
  },
  "ownership": {
    "status": "partial",
    "note": "GC 前提の言語で、Rust 的な所有権システムはない。`scope` ポインタの脱出検査 (DIP1000) と実験的な `@live` による move 検査があるが、包括的な借用チェッカーではない。手動メモリ管理や `@nogc` は書けるが、安全性はプログラマの責任。",
    "code": "// scope は参照がスコープを脱出しないことを検査\nvoid process(scope int* p) {\n    // p を逃がすとコンパイルエラー\n}\n\n// @live は実験的な move/ownership 検査\n// Rust ほど包括的ではない"
  },
  "zero-cost-abstraction": {
    "status": "yes",
    "note": "ネイティブコンパイルで、struct は値型・レイアウト制御可能、`@nogc` でアロケーション禁止をコンパイル時に強制できる。range ベースの遅延パイプラインはゼロコスト抽象化の典型例として設計されている。GC があるが外れる道が整っている点が C++ 的。",
    "code": "@nogc nothrow:\n\nint sum(Args...)(Args args) {  // ゼロコストの variadic\n    int acc;\n    static foreach (a; args) acc += a;  // コンパイル時展開\n    return acc;\n}\n\n// align でレイアウト制御\nalign(64) struct CacheLine { int[16] data; }"
  },
  "integer-overflow": {
    "status": "partial",
    "note": "デフォルトは C 同様の wrap (2 の補数) で検査されない。`core.checkedint` にオーバーフローを検出する演算 (`addu`/`mulu` 等) があり、`-checkaction` や assert で自衛はできるが、デフォルトで安全という設計ではない。符号なし/つき整数は全幅ある。",
    "code": "import core.checkedint;\n\nbool overflow;\nauto r = addu(a, b, overflow);\nif (overflow) handleOverflow();\n\n// 素の a + b は黙って wrap する (C と同じ)"
  },
  "utility-types": {
    "status": "yes",
    "note": "`__traits` によるコンパイル時イントロスペクションと `std.traits` の型関数群が強力で、「型から型を作る」メタプログラミングは D の本領。template + `static if` で型の構造を見て分岐し、`std.traits` の `Fields`/`ReturnType`/`TemplateOf` などで分解できる。TS の utility types とは系統が違うが表現力は高い。",
    "code": "import std.traits;\n\n// 型の構造をコンパイル時に検査できる\nstatic assert(is(ReturnType!foo == int));\n\n// 条件つきテンプレートで型を選別\nauto stringify(T)(T v) if (is(T == struct)) {\n    static foreach (name; FieldNameTuple!T) {\n        // フィールド名をコンパイル時に列挙\n    }\n}"
  },
  "template-literal-types": {
    "status": "no",
    "note": "文字列リテラル型や、その合成を型レベルで行う機能はない。文字列をコンパイル時に扱う力はある (mixin で文字列をコードとして埋め込める) が、型の中に文字列リテラルを持つ話とは別物。",
    "code": "// 該当機能なし。\n// コンパイル時の文字列処理は mixin の方向:\nmixin(\"int x = 42;\");  // 文字列をコードとしてコンパイル時展開"
  },
  "structural-typing": {
    "status": "no",
    "note": "クラス・struct ともに名前的型付け。ただし template の制約は構造的に振る舞う (「この型が必要な操作を持つか」を `static if` + `__traits` で検査できる) ので、ジェネリックなコードの中では実質ダックタイピングができる。",
    "code": "// テンプレート制約は構造的に検査できる\nvoid use(R)(R r) if (__traits(compiles, r.front()) && __traits(compiles, r.empty()))\n{\n    // front/empty を持つ任意の型を受け入れる (range の思想)\n}"
  },
  "multithreading": {
    "status": "yes",
    "note": "`core.thread` のスレッドと、`std.concurrency` のメッセージパッシング (スレッド間は immutable なデータか独占参照だけ送れる) がある。`shared` が型修飾子として存在し、共有データを型で区別するのが特徴。並列は `std.parallelism` の taskPool がある。",
    "code": "import std.concurrency;\n\nauto tid = spawn(&worker, thisTid);\nsend(tid, immutable(Message)(42));  // immutable しか送れない\nreceive(\n    (Result r) { writeln(r); },\n);\n\n// 並列 map 的なもの\ntaskPool.map!heavy(items);"
  },
  "multiprocess": {
    "status": "yes",
    "note": "`std.process` で子プロセスの spawn・パイプ・環境変数など一通り揃う。言語組み込みではないが標準ライブラリとして完備している。",
    "code": "import std.process;\n\nauto pipes = pipeProcess([\"gcc\", \"-c\", \"main.c\"]);\nwait(pipes.pid);\n\n// 環境変数・リダイレクトも揃う"
  },
  "compile-time-eval": {
    "status": "yes",
    "note": "CTFE (Compile-Time Function Execution) は D の代名詞。引数がコンパイル時に分かれば普通の関数がそのままコンパイル時に走り、`enum x = foo(42)` で結果が定数になる。`static if`/`static foreach` でコンパイル時の分岐と繰り返し、mixin でコード生成までシームレスに繋がる。この分野では Zig と双璧。",
    "code": "int fib(int n) { return n < 2 ? n : fib(n-1) + fib(n-2); }\n\nenum f10 = fib(10);  // コンパイル時に普通の関数が走る\n\n// コンパイル時に文字列を作ってコードとして展開\nenum code = generateAccessors!(Point);\nmixin(code);"
  },
  "dependent-types": {
    "status": "no",
    "note": "依存型はない。template の値パラメータ (型がコンパイル時定数にパラメータ化される) は「型が値に依存する」に一部似るが、値を型の項として自由に扱う依存型システムとは違う。",
    "code": "// 値パラメータつき型はあるが依存型ではない\nstruct Matrix(size_t R, size_t C) {\n    double[R * C] data;\n}"
  },
  "higher-kinded-types": {
    "status": "no",
    "note": "型コンストラクタをパラメータに取る高階カインド多相はない。template をテンプレートパラメータに渡すことはできる (template template parameter) ので部分的な代替にはなるが、カインドの型システムではない。",
    "code": "// template template parameter で代用はできる\nauto map(alias Container, T)(T[] xs) { .. }\n// だが厳密な HKT の型検査はない"
  },
  "null-safety": {
    "status": "no",
    "note": "クラス参照は null になり得、null チェックを型システムが強制しない。`std.typecons.Nullable` はあるが、言語が null 安全性を保証する設計ではない。この点は D のモダンさの中で大きな欠落の1つ。",
    "code": "import std.typecons;\n\nNullable!int x;   // ライブラリのラッパー。強制力は弱い\n// クラス参照は普通に null を指しうる"
  },
  "typed-errors": {
    "status": "no",
    "note": "例外は Java 型の unchecked で、シグネチャに何を投げるか書かない (書けない)。`nothrow` で投げないことは保証できるが、「どの失敗があり得るか」を型で追跡する仕組みはない。",
    "code": "// throws の宣言はない。投げないことだけ宣言できる\nint parse(string s) nothrow {\n    try return to!int(s);\n    catch (Exception e) return 0;\n}"
  },
  "immutability-default": {
    "status": "partial",
    "note": "`immutable`/`const` が型修飾子として強力 (`immutable` は絶対に変わらないことを保証し、スレッド間共有も安全) だが、デフォルトは mutable。`immutable` の保証の硬さ自体は言語の美点で、他言語の const より強い。",
    "code": "immutable int[] data = [1, 2, 3];\n// data[0] = 5;  // コンパイルエラー。どこからも変えられない\n\n// immutable はスレッド間で安全に共有できる\n// (std.concurrency で送れるのは実質 immutable だけ)"
  },
  "async-concurrency": {
    "status": "partial",
    "note": "async/await の言語組み込み構文はない。コアにはファイバー (core.thread の Fiber) があり、vibe.d 等のライブラリがイベント駆動の非同期を実現している。std.concurrency のメッセージパッシングは言語級の整備だが、async 構文ではない。",
    "code": "import core.thread.fiber;\n\nauto fib = new Fiber({\n    foreach (i; 0 .. 10) {\n        process(i);\n        Fiber.yield();   // ファイバーは組み込み\n    }\n});\n\n// async/await 構文はなくライブラリ頼み"
  },
  "macros": {
    "status": "yes",
    "note": "`mixin` が2種類ある: template mixin (AST を埋め込む) と string mixin (文字列をコードとしてコンパイル)。CTFE で文字列を構築して mixin する流れは非常に強力で、DSL やボイラープレート生成の定番。衛生的マクロとは違うが、テンプレートと組み合わせた実用度は高い。",
    "code": "// コンパイル時にコードを文字列として生成\nstring makeGetter(string type, string name) {\n    return type ~ \" get\" ~ name ~ \"() { return \" ~ name ~ \"; }\";\n}\n\nstruct Config {\n    int level;\n    mixin(makeGetter(\"int\", \"level\"));\n    // int getlevel() { return level; } が展開される\n}"
  },
  "extension-methods": {
    "status": "yes",
    "note": "UFCS (Uniform Function Call Syntax) により、あらゆる自由関数が第一引数の型のメソッドのように呼べる。つまり既存の型に対して事実上メソッドを追加できる。`arr.map!f.filter!g` のような range チェーンが自然に見えるのも UFCS のおかげ。",
    "code": "// 自由関数として定義するだけで\nint double(int x) { return x * 2; }\n\n// メソッドのように呼べる (int は組み込み型でも)\nauto y = 21.double();  // 42\n\n// だから range パイプラインが綺麗に繋がる\nauto r = arr.map!square.filter!even.array;"
  },
  "named-arguments": {
    "status": "yes",
    "note": "デフォルト引数は昔からあり、名前付き引数も比較的最近のバージョンで言語に入った (v2.103 以降)。可変長引数もサポートされ、関数呼び出しの柔軟さは揃っている。",
    "code": "void connect(string host, int port = 8080, bool tls = true) { .. }\n\nconnect(\"example.com\");                    // デフォルト\nconnect(\"example.com\", port: 9090);        // 名前付き引数\nconnect(\"example.com\", tls: false, port: 80);  // 順不同"
  },
  "generics": {
    "status": "yes",
    "note": "template がジェネリクスの担い手で、C++ より構文が軽い。制約は `if` 条件つきテンプレート宣言で書き、`__traits` や `std.traits` を使って「この型は何ができるか」を構造的に検査する。特殊化・variadic・mixin との統合まで含めて D の中核機能。",
    "code": "// 制約つきジェネリクス\nauto sum(R)(R range) if (isInputRange!R) {\n    ElementType!R acc;\n    foreach (x; range) acc += x;\n    return acc;\n}\n\n// variadic も自然に書ける\nvoid printAll(Args...)(Args args) {\n    static foreach (a; args) writeln(a);\n}"
  },
  "repl": {
    "status": "partial",
    "note": "`rdmd` や `dub run` でスクリプト的に即実行できる (`#!/usr/bin/env rdmd` のシバンも使える)。対話型 REPL としては drepl などの非公式なものがあり、公式の成熟した REPL はない。",
    "code": "// ファイルをコンパイルせず直接実行できる\n//   rdmd script.d\n//   dub run\n// 対話 REPL は非公式 (drepl 等)"
  },
  "linear-types": {
    "status": "no",
    "note": "線形型はない。move セマンティクス (`core.lifetime.move`) はあるが「必ず1回だけ消費する」ことを型で強制する仕組みはなく、GC 言語なので必要性も薄い。`@live` の実験的検査はこの方向の片鱗だが本格運用の段階ではない。",
    "code": "// 該当機能なし。move はあるが消費の強制ではない\nimport core.lifetime;\nauto b = move(a);  // a は空状態になるがチェックは緩い"
  },
  "lazy-evaluation": {
    "status": "yes",
    "note": "関数パラメータに `lazy` を付けると、引数が「使われる時にだけ評価される」ようになる言語組み込みの機能。これは他言語にほとんどないDの独自機能で、logging のような「使われなければ計算したくない」処理に直結する。range による遅延イテレーションも併せて遅延評価への親和性は高い。",
    "code": "// lazy パラメータ: 実際に使われた時だけ評価される\nvoid log(lazy string message) {\n    if (logEnabled) writeln(message);\n}\n\nlog(expensiveComputation());  // 無効なら計算されない!"
  },
  "runtime-reflection": {
    "status": "partial",
    "note": "`typeid`/`TypeInfo` で実行時の型情報を取れるが、構造の詳細な検査はコンパイル時の `__traits` が本領。実行時に型のメンバーを列挙・操作するフルリフレクションはない。RTTI の追加はオプションで絞れる。",
    "code": "auto ti = typeid(obj);\nwriteln(ti.name);   // 実行時に型名は取れる\n\n// 詳細な構造の検査はコンパイル時の __traits でやる文化\nstatic foreach (m; __traits(allMembers, MyStruct)) { .. }"
  },
  "destructuring": {
    "status": "partial",
    "note": "言語レベルの分割代入はない。`foreach (k, v; assocArray)` で連想配列を分解したり、template の `AliasSeq` が自動展開される程度。タプルは `std.typecons.Tuple` でライブラリ提供で、構文での分解は弱い。",
    "code": "// 連想配列は foreach で分解できる\nforeach (key, value; aa) { .. }\n\n// タプルの分解は expand 経由でやや回り道\nimport std.typecons;\nauto t = tuple(1, \"a\");\nwriteln(t[0]);  // インデックスアクセスが基本"
  },
  "string-interpolation": {
    "status": "yes",
    "note": "比較的最近 (v2.104 以降)  interpolated expression sequence が入り、`i\"..\"` 形式で式を埋め込めるようになった。`%` や format による従来の方式に加えて、言語レベルの補間構文として機能する。",
    "code": "auto name = \"world\";\n\n// 新しい補間構文\nauto msg = text(i\"hello, $(name)!\");\n\n// 従来は format\nimport std.format;\nauto old = format(\"hello, %s! n=%d\", name, 42);"
  },
  "first-class-functions": {
    "status": "yes",
    "note": "delegate がキャプチャつきクロージャ、function pointer がキャプチャなしで、ともに第一級。ネストした関数は外のスコープをキャプチャでき、delegate として持ち出せる (GC があるので生存期間の心配がない)。ラムダの構文も軽い。",
    "code": "int counter = 0;\nauto inc = () => ++counter;   // キャプチャする delegate\n\n// ネスト関数も delegate として持ち出せる\nint delegate() makeCounter() {\n    int n = 0;\n    return () => ++n;   // GC があるので安全\n}\n\n// 関数ポインタとの区別は静的に検査される"
  },
  "iterator-comprehension": {
    "status": "yes",
    "note": "range ベースの遅延イテレーションは D の中核設計で、`std.range`/`std.algorithm` の組み合わせは入力 range・forward range・random access range という階層を持つ。内包表記はないが、UFCS チェーンで同等以上に読みやすく書ける。",
    "code": "import std.algorithm, std.range;\n\nauto result = arr\n    .map!(x => x * x)\n    .filter!(x => x % 2 == 0)\n    .take(10)\n    .array;\n\n// 全部遅延で、array で初めて評価される。\n// enumerate/zip/chunks/slide など豊富"
  },
  "traits-interfaces": {
    "status": "yes",
    "note": "クラスは単一継承だが interface は複数実装でき、通常の polymorphism は揃っている。struct には継承はないが template 制約による構造的な「概念」チェック (range 概念の階層) がD流のtrait的な役割を果たしている。",
    "code": "interface Drawable {\n    void draw();\n}\n\nclass Circle : Drawable {\n    override void draw() { .. }\n}\n\n// struct 側は template 制約が概念的な役割\nvoid use(R)(R r) if (isInputRange!R) { .. }"
  },
  "tail-call-optimization": {
    "status": "no",
    "note": "末尾呼び出し最適化の保証はない。コンパイラが行うことはあるかもしれないが、言語仕様として依存できるものではなく、深い再帰はループに書き換えるか trampoline を自前で組む。",
    "code": "// 該当機能なし。再帰は深さ制限を意識する\n// Fibonacci 程度なら問題ないが、\n// 末尾再帰を主戦法にする設計はできない"
  },
  "actor-csp": {
    "status": "yes",
    "note": "`std.concurrency` が言語の標準として組み込みのメッセージパッシングを提供する。`spawn`/`send`/`receive` でスレッド間に immutable なデータだけを送る設計で、「shared でないものは送れない」という型レベルの制約がある。CSP というより Erlang 風のメッセージパッシングに近い。",
    "code": "import std.concurrency;\n\nvoid worker(Tid parent) {\n    receive((int n) { send(parent, n * 2); });\n}\n\nauto tid = spawn(&worker, thisTid);\nsend(tid, 21);\nreceive((int result) { assert(result == 42); });\n// 送れるのは immutable か独占データだけ (型で強制)"
  },
  "arbitrary-precision": {
    "status": "yes",
    "note": "`std.bigint` の `BigInt` が標準ライブラリにある。演算子オーバーロードで普通の整数のように書ける。10進小数 (decimal) は標準にないが、BigInt の存在で多倍長の要件はカバーされる。",
    "code": "import std.bigint;\n\nBigInt x = 1;\nforeach (i; 1 .. 101) x *= i;\nwriteln(x);  // 100! を正確に表示\n\n// リテラル埋め込みも可能"
  },
  "optional-chaining": {
    "status": "no",
    "note": "`?.` や `??` はない。null チェーンは if で書くか、テンプレートでラップする。クラス参照が null になり得る言語なのに、それを安全に扱う構文がないのは弱点の1つ。",
    "code": "// 該当機能なし\nif (user !is null && user.address !is null) {\n    use(user.address.city);\n}\n// a?.b?.c のようには書けない"
  },
  "range-slicing": {
    "status": "yes",
    "note": "スライスは D の中核機能で、配列の `arr[2..5]` はコピーしないビュー。`$` が長さを表すのも独特で便利。`arr[]` で全体スライス、`arr[a .. $ - 1]` のような末端からの計算も自然に書ける。range の概念と併せて「スライスで考える」文化。",
    "code": "int[] arr = [1, 2, 3, 4, 5];\n\nauto mid = arr[1 .. 4];      // [2,3,4] コピーなし\nauto tail = arr[2 .. $];     // $ は arr.length\nauto all = arr[];            // 全体のスライス\n\nmid[0] = 99;  // arr[1] が変わる (ビューなので)"
  },
  "generators": {
    "status": "partial",
    "note": "`yield` はないが、input range を自前で実装すれば同等のことが書ける (空・先頭・次へ、の3操作を定義する)。ファイバーを使ってジェネレータ風に書くこともできる。構文の軽さでは yield ある言語に劣るが、range 設計の汎用性でカバーされる。",
    "code": "// yield はないが range を定義すれば同等\nstruct FibRange {\n    int a = 0, b = 1;\n    bool empty() const { return false; }   // 無限\n    int front() const { return a; }\n    void popFront() { auto t = a + b; a = b; b = t; }\n}\n\nfibRange.take(10).writeln;  // [0,1,1,2,3,5,8,13,21,34]"
  },
  "pipeline-operator": {
    "status": "partial",
    "note": "専用のパイプライン演算子はないが、UFCS があるので `arr.map!f.filter!g.array` のように事実上のパイプラインが自然に書ける。F# の `|>` のような明示的な演算子は不要に近い。",
    "code": "// パイプライン演算子はないが UFCS で同等\nauto r = arr\n    .map!(x => x * 2)\n    .filter!(x => x > 4)\n    .array;\n// arr |> map |> filter とほぼ同じ見た目になる"
  },
  "tuples-multiple-returns": {
    "status": "partial",
    "note": "言語レベルのタプル型はなく、`std.typecons.Tuple` のライブラリ提供。返り値に使えるが、分解の構文が弱い。複数の値を返すには `out` パラメータや struct を使うことも多い。",
    "code": "import std.typecons;\n\nTuple!(int, string) divmod(int a, int b) {\n    return tuple(a / b, \"remainder: \" ~ (a % b).to!string);\n}\n\nauto r = divmod(17, 5);\nwriteln(r[0]);  // インデックスか名前でアクセス"
  },
  "design-by-contract": {
    "status": "yes",
    "note": "DbC は D の伝統的な売りで、`in`/`out` ブロックによる事前・事後条件と `invariant` によるクラス不変条件が言語組み込み。`assert` と合わせて契約ベースの設計が素直に書ける。Eiffel の流れを汲む数少ない実用言語の1つ。",
    "code": "int sqrt(int x)\nin {\n    assert(x >= 0);   // 事前条件\n}\nout(result) {\n    assert(result * result <= x);  // 事後条件\n}\n\nclass Account {\n    invariant {\n        assert(balance >= 0);   // 常に成り立つべき条件\n    }\n}"
  },
  "mixin-traits": {
    "status": "yes",
    "note": "`mixin template` が文字通り mixin の機能で、テンプレートに書いたコードを構造体やクラスの中にそのまま展開できる。Ruby の module や Scala の trait に近い役割を、よりメタプログラミング寄りの形で果たす。継承とは別のコード共有手段として確立している。",
    "code": "mixin template Comparable() {\n    int opCmp(typeof(this) rhs) const {\n        return this.id - rhs.id;\n    }\n}\n\nstruct User {\n    int id;\n    mixin Comparable!();   // opCmp が展開される\n}"
  },
  "variables": {
    "status": "yes",
    "note": "`auto` で型推論つき宣言、`immutable`/`const`/`shared` が型修飾子として付く。`auto x = 5` のように書け、明示的に `int x = 5` とも書ける。修飾子が型システムの一部なので、immutable が参照透過に硬い保証を持つ。",
    "code": "auto x = 5;            // int と推論\nimmutable pi = 3.14159; // 二度と変わらない\nshared counter = 0;     // スレッド間共有を型で示す\n\n// scope は脱出検査つきの参照に使う修飾子"
  },
  "functions": {
    "status": "yes",
    "note": "`auto` 戻り値・テンプレート・`in`/`out` 契約・`nothrow`/`@safe`/`@nogc`/`pure` の属性と、シグネチャに載る情報が多い。`@safe`/`@trusted`/`@system` のメモリ安全性の区分けは言語レベルの仕組み。",
    "code": "int add(int a, int b) pure nothrow @safe @nogc {\n    return a + b;\n}\n\n// 属性がシグネチャの一部として検査される\nvoid risky() @system { /* ポインタ操作可 */ }\nvoid safe() @safe { /* メモリ安全が強制される */ }"
  },
  "classes-inheritance": {
    "status": "yes",
    "note": "クラスは単一継承 + interface 複数実装で、参照型。struct は値型で継承なしという明確な住み分け。`final`/`abstract`/`override` (override は必須) と修飾子が揃っていて、継承の制御は行き届いている。",
    "code": "abstract class Shape {\n    abstract double area();\n}\n\nclass Circle : Shape {\n    double r;\n    override double area() { return PI * r * r; }\n    // override を書かないとコンパイルエラーになる\n}\n\n// struct は値型で継承しない"
  },
  "exceptions": {
    "status": "yes",
    "note": "Java 系の例外で、`throw`/`try`/`catch`/`finally`。`Exception` (回復可能) と `Error` (回復不能・catch すべきでない) が分かれている。`scope(failure)` との組み合わせで例外時のクリーンアップが書きやすい。unchecked なので型による追跡はない。",
    "code": "try {\n    auto data = readFile(path);\n    process(data);\n} catch (FileException e) {\n    stderr.writeln(\"io: \", e.msg);\n} catch (Exception e) {\n    stderr.writeln(\"error: \", e.msg);\n} finally {\n    cleanup();\n}\n// scope(failure) rollback() という選択肢もある"
  },
  "enums-adt": {
    "status": "partial",
    "note": "enum は値の列挙で、ペイロードを持つ ADT ではない。ADT 的な表現は `std.sumtype` ライブラリで補う。`enum` はコンパイル時定数の宣言にも使われる (`enum x = 42` はメモリを持たないマニフェスト定数) という独特の多用さ。",
    "code": "enum Color { red, green, blue }\nColor c = Color.red;\n\n// enum は定数宣言にも使う (変数ではない)\nenum maxSize = 1024;\n\n// ペイロードつきは std.sumtype で"
  },
  "type-inference": {
    "status": "yes",
    "note": "`auto` でローカル変数と戻り値の型を推論できる。テンプレートの引数も実引数から推論される。全体を推論する ML 系ではなく、宣言時に初期化式があれば推論する、という実用的な範囲。",
    "code": "auto x = 42;              // int\nauto s = \"hello\";          // string\nauto arr = [1, 2, 3];      // int[]\n\n// 戻り値も推論できる\nauto square(int n) { return n * n; }  // int を返すと推論"
  },
  "loops": {
    "status": "yes",
    "note": "`for`/`while`/`do-while` に加えて `foreach` が強力 (逆順の `foreach_reverse` まである)。range ベースのコレクションを直接回せ、連想配列はキーと値を同時に取れる。ラベルつき break/continue もある。",
    "code": "foreach (i, x; arr) {        // インデックスつき\n    writeln(i, \": \", x);\n}\n\nforeach (key, value; assocArray) { .. }\n\nforeach_reverse (x; arr) { .. }  // 逆順専用構文\n\nouter: foreach (x; xs) {\n    foreach (y; ys) {\n        if (cond) break outer;   // ラベルつき脱出\n    }\n}"
  },
  "arrays-literals": {
    "status": "yes",
    "note": "`[1, 2, 3]` で配列リテラル。動的配列 `int[]` と固定長 `int[3]` が区別され、スライスはコピーしないビュー。`~` が結合演算子 (配列も文字列も)。",
    "code": "int[] dynamic = [1, 2, 3];\nint[3] fixed = [1, 2, 3];     // 固定長は別型\n\nauto combined = dynamic ~ [4, 5];  // ~ で結合\n\n// 多次元も書ける\nauto matrix = [[1, 2], [3, 4]];"
  },
  "maps-literals": {
    "status": "yes",
    "note": "連想配列 (associative array) は言語組み込みで、リテラル構文 `[\"key\": value]` がある。これは他の言語では稀で、D の地味に便利な機能の1つ。キーは任意のハッシュ可能な型。",
    "code": "// 連想配列は言語組み込み + リテラル構文つき\nint[string] scores = [\"alice\": 90, \"bob\": 75];\n\nscores[\"carol\"] = 82;\nwriteln(scores[\"alice\"]);\n\nif (auto p = \"alice\" in scores) {\n    writeln(*p);\n}\n\nscores.remove(\"bob\");"
  },
  "lambdas": {
    "status": "yes",
    "note": "`(x) => x * 2` の短い形式と `delegate`/`function` の明示的な形式がある。テンプレート引数に渡すときは `arr.map!(x => x * x)` のように書け、キャプチャの有無で delegate/function が静的に区別される。",
    "code": "auto f = (int x) => x * 2;\n\narr.map!(x => x * x).array;  // テンプレートに直接渡せる\n\n// 明示的な形式\nauto g = delegate(int x) => x + offset;\nauto h = function(int x) => x * 2;   // キャプチャなし"
  },
  "default-varargs": {
    "status": "yes",
    "note": "デフォルト引数・可変長引数ともにあり。可変長は型つきの variadic template と C スタイルの `...` の両方が使える。名前付き引数も新しいバージョンで追加されている。",
    "code": "void log(string msg, int level = 1) { .. }\n\n// 型安全な variadic\nvoid printAll(Args...)(Args args) {\n    static foreach (a; args) writeln(a);\n}\n\nprintAll(1, \"two\", 3.0);  // 型が違っても通る"
  },
  "regex-literal": {
    "status": "yes",
    "note": "`std.regex` が標準ライブラリで、さらに `ctRegex` はコンパイル時に正規表現をパースして専用コードを生成する (CTFE の実力の見せ場)。実行時パースより速い正規表現が欲しい時のDならではの機能。",
    "code": "import std.regex;\n\nauto re = regex(r\"(\\w+)@(\\w+)\");       // 実行時コンパイル\nauto fast = ctRegex!r\"(\\w+)@(\\w+)\";    // コンパイル時にコード生成!\n\nauto m = matchFirst(\"user@host\", re);\nif (!m.empty) writeln(m[1]);"
  },
  "modules": {
    "status": "yes",
    "note": "`import std.stdio` の通常のモジュールシステム。`import std.stdio : writeln` でシンボル限定、`static import` で修飾必須化、`public import` で再エクスポートと一通り揃う。dub がパッケージマネージャ兼ビルドツール。",
    "code": "import std.stdio;              // 全体\nimport std.algorithm : map, filter;  // 必要なものだけ\nstatic import std.conv;         // std.conv.to!int(...) と修飾必須\npublic import mylib.core;       // 再エクスポート"
  },
  "casting-conversion": {
    "status": "yes",
    "note": "`cast(T)` が明示キャストで、ユーザー定義は `opCast` で制御できる。`std.conv.to` が安全な変換の uniform な入口 (`to!int(\"42\")`)。`alias this` による暗黙変換も制御可能。キャストの意味を型側で握れるのは柔軟。",
    "code": "auto x = cast(int)f;          // 明示キャスト\n\nstruct Celsius {\n    double value;\n    T opCast(T)() const if (is(T == double)) {\n        return value;\n    }\n}\n\nimport std.conv;\nauto n = to!int(\"42\");          // 例外つき安全変換"
  },
  "visibility": {
    "status": "yes",
    "note": "`public`/`private`/`protected`/`package`/`export` の修飾子が揃う。D の `private` は「モジュール内だけ」という Java/C# と違う意味なので注意 (クラスメンバーではなくモジュールがカプセル化の単位)。",
    "code": "private int internal_;     // 同じモジュール内だけ見える\npackage int shared_;       // パッケージ内だけ\npublic int open_;          // 公開\n\n// D ではモジュールがカプセル化の単位。\n// class の private も同じファイルからは見える"
  },
  "custom-operators": {
    "status": "no",
    "note": "新しい演算子記号を作ることはできない。既存の演算子の意味を変えることはできる (opBinary 等) が、Haskell のような自由な演算子定義はない。DSL は opDispatch や mixin で作る方向。",
    "code": "// 新しい記号は作れない。既存の記号の意味だけ変えられる\nstruct Vec {\n    auto opBinary(string op)(Vec rhs) if (op == \"+\") { .. }\n    // <~ や |> のような新演算子は定義できない\n}"
  },
  "type-narrowing": {
    "status": "partial",
    "note": "`if (auto x = cast(SubType)obj)` というキャスト+条件のイディオムはあるが、TS のようなフロー解析による自動 narrowing はない。dynamic cast の結果を変数に束縛して書く古典的なスタイル。",
    "code": "// キャストが成功した時だけ if の中に入る\nif (auto circle = cast(Circle)shape) {\n    useCircle(circle);   // circle は Circle 型\n}\n\n// フローによる自動絞り込みはない"
  },
  "ffi-c-interop": {
    "status": "yes",
    "note": "`extern(C)` で C の関数・構造体を直接宣言してリンクできる。C++ との相互運用 (`extern(C++)`) も限定的にある。`importC` で C ソースをそのままコンパイルに混ぜる機能まであり、C 資産との統合は D の地味に強い領域。",
    "code": "extern(C) int printf(const char*, ...);\nextern(C) struct timespec { long tv_sec; long tv_nsec; }\n\n// C を直接呼べる。ゼロコストで FFI 宣言の手間も小さい\nprintf(\"hello %d\\n\", 42);\n\n// importC で .c ファイルを一緒にコンパイルもできる"
  },
  "eval": {
    "status": "no",
    "note": "実行時の eval はない。string mixin はコンパイル時限定。CTFE が強力なので動的なコード実行の動機は薄く、動的性が必要なら delegate や scritping 言語の埋め込みで対処する。",
    "code": "// 実行時 eval はない。\n// mixin(\"int x = 42;\") はコンパイル時に確定する必要がある"
  },
  "inheritance-control": {
    "status": "yes",
    "note": "`final` (クラス・メソッド)・`abstract` があり、`override` の明記が必須 (書き忘れはエラー)。意図しないオーバーライドを防ぐ設計で、継承の制御は厳密な部類。",
    "code": "final class Sealed {}   // 継承できない\n\nabstract class Base {\n    abstract void work();\n    final void template_() {   // オーバーライド不可\n        work();\n    }\n}\n\nclass Child : Base {\n    override void work() { .. }  // override は必須\n}"
  },
  "multiple-dispatch": {
    "status": "no",
    "note": "仮想関数は第一引数 (this) による単一ディスパッチ。引数の型の組み合わせによる動的な多重ディスパッチはなく、オーバーロードはコンパイル時に静的に解決される。visitor パターンで書くのが流儀。",
    "code": "// 静的オーバーロードはあるが動的な多重ディスパッチはない\nvoid collide(Circle a, Circle b) { .. }\nvoid collide(Circle a, Rect b) { .. }\n// Shape 型の参照で呼ぶと静的型で決まる"
  },
  "records-structs": {
    "status": "yes",
    "note": "struct は値型で、デストラクタ・ポストブリット・演算子オーバーロードまで持てる本格的なもの。クラスとの住み分け (値 vs 参照) が言語設計の軸になっている。フィールドの初期値・メソッド・属性全般が揃う。",
    "code": "struct Point {\n    double x = 0, y = 0;   // デフォルト値\n\n    double length() const {\n        return sqrt(x * x + y * y);\n    }\n\n    // struct は値型: 代入はコピー\n    // デストラクタやコピー制御も定義できる\n}"
  },
  "properties-accessors": {
    "status": "yes",
    "note": "`@property` 属性があり、フィールドのように見えるが実はメソッド、という書き方ができる。D は昔からこの機能を持っていて、public フィールドを後からプロパティに変えてもソース互換を保てる。",
    "code": "class Circle {\n    private double r;\n\n    @property double radius() const { return r; }\n    @property void radius(double v) { r = v; }\n}\n\nc.radius = 5;    // 代入に見えるが setter が走る\nwriteln(c.radius);  // 読み出しは getter"
  },
  "implicit-conversions": {
    "status": "yes",
    "note": "`alias this` が独特の暗黙変換機構で、「この型が要求された時、代わりにこのメンバーを使う」を宣言できる。`opCast` は明示キャスト用。プリミティブな拡大変換も暗黙に行われる。制御可能ながら強力で、濫用すると読みにくくなる諸刃の剣。",
    "code": "struct Wrapper {\n    int value;\n    alias value this;   // int が欲しい所に Wrapper を渡せる\n}\n\nvoid takesInt(int x) { .. }\nWrapper w;\ntakesInt(w);   // w.value に暗黙変換される"
  },
  "for-comprehension": {
    "status": "no",
    "note": "内包表記や do 記法はない。range パイプライン (`map`/`filter`/`array`) で書くのがD流で、UFCS のおかげで内包表記に負けない読みやすさになっている。",
    "code": "// 内包表記はない。range で書く\nauto evens = arr.filter!(x => x % 2 == 0).array;\n// [x for x in arr if x % 2 == 0] に相当"
  },
  "concurrency-primitives": {
    "status": "yes",
    "note": "`shared` が型修飾子としてあり、共有データを型で区別する。`core.atomic` に atomic 操作、`core.sync` に Mutex/Semaphore/Condition と揃う。`synchronized` ブロック (Java 風) もある。メッセージパッシングへ誘導する設計思想が強い。",
    "code": "import core.atomic;\n\nshared int counter;   // shared が型につく\natomicOp!\"+=\"(counter, 1);   // atomic にインクリメント\n\nimport core.sync.mutex;\nauto m = new Mutex();\nsynchronized (m) {\n    // ロック中の処理\n}"
  },
  "numeric-literals": {
    "status": "yes",
    "note": "アンダースコア区切り・16進/2進/8進・サフィックス (`u`/`L`/`f`) 等揃っている。`1_000_000` のような区切りは昔からサポートされていた。複素数リテラルがあった過去 (現在は std.complex) という経緯もある。",
    "code": "auto a = 1_000_000;\nauto b = 0xFFFF_FFFF;\nauto c = 0b1010_1010;\nauto d = 42uL;      // unsigned long\nauto e = 3.14f;     // float"
  },
  "labels-goto": {
    "status": "yes",
    "note": "goto があり、ラベルつき break/continue もある。ネストしたループからの脱出は `break outer` で書ける。システムプログラミング言語としての低レベル制御は残っている。",
    "code": "outer: foreach (x; xs) {\n    foreach (y; ys) {\n        if (cond) break outer;   // 外側まで抜ける\n        if (skip) continue outer;\n    }\n}\n\ngoto cleanup;   // 素の goto もある\ncleanup:"
  },
  "unsigned-integers": {
    "status": "yes",
    "note": "`ubyte`/`ushort`/`uint`/`ulong` が符号なしで全幅揃い、`byte`/`short`/`int`/`long` が符号つき。`size_t` は環境幅の符号なし。文字は `char`/`wchar`/`dchar` で UTF-8/16/32 のコード単位を表す。",
    "code": "ubyte b = 255;       // 1 バイト符号なし\nuint n = 4_000_000_000u;\nulong big = ulong.max;\nsize_t sz = arr.length;   // 環境幅の符号なし"
  },
  "function-overloading": {
    "status": "yes",
    "note": "引数の型・個数によるオーバーロードが自由にできる。テンプレートの特殊化も含めて解決は強力。UFCS でメソッド風に呼ばれる自由関数もオーバーロードの対象になる。",
    "code": "void print(int x) { writeln(\"int\"); }\nvoid print(string s) { writeln(\"string\"); }\nvoid print(T)(T x) if (is(T == struct)) { writeln(\"struct\"); }\n\nprint(42);       // int\nprint(\"hi\");     // string\nprint(Point());  // テンプレート版"
  },
  "partial-application": {
    "status": "partial",
    "note": "`std.functional.partial` で部分適用が書ける (ライブラリ提供)。カリー化は言語にない。delegate でラップする方が素直な場面も多い。",
    "code": "import std.functional;\n\nint add(int a, int b) { return a + b; }\nauto add5 = partial!(add, 5);\nwriteln(add5(3));   // 8\n\n// 言語機能ではなくライブラリ"
  },
  "spread-rest": {
    "status": "partial",
    "note": "variadic template の `Args` は自動展開されるので、テンプレート内では spread に近いことができる。配列を引数に展開する実行時の構文はない。型の列 (AliasSeq) はコンパイル時に展開される。",
    "code": "// テンプレートでは展開される\nvoid f(Args...)(Args args) {\n    static foreach (a; args) writeln(a);  // コンパイル時展開\n}\n\n// arr の要素を実行時に引数へ展開する構文はない"
  },
  "bitwise-ops": {
    "status": "yes",
    "note": "`&` `|` `^` `~` `<<` `>>` `>>>` (符号なし右シフト) が揃う。`core.bitop` にビット操作の組み込み関数 (popcnt・byteswap 等) があり、インライン asm も使える。システムプログラミング言語としての装備は十分。",
    "code": "auto x = a & b | c ^ ~d;\nauto s = v >>> 3;   // 符号なし右シフトもある\n\nimport core.bitop;\nauto n = popcnt(bits);   // ハードウェア命令に落ちる"
  },
  "effect-handlers": {
    "status": "no",
    "note": "エフェクトシステムやハンドラはない。`pure`/`nothrow`/`@nogc` という属性は効果の「なし」を宣言する方向で、効果を型として追跡してハンドリングする仕組みとは逆の発想。",
    "code": "// エフェクトハンドラはない。属性は否定の宣言:\nvoid f() pure nothrow @nogc { .. }\n// この関数は副作用・例外・GC確保をしないと強制される"
  },
  "string-unicode": {
    "status": "yes",
    "note": "`string`/`wstring`/`dstring` が UTF-8/16/32 の immutable 配列として第一級で、符号化が型で区別される。`std.uni` に Unicode アルゴリズム、`std.utf` に透過的なデコード (`byChar`/`byCodePoint`)。文字列補間・生文字列の選択肢も豊富で、文字列まわりは強い言語。",
    "code": "string s = \"こんにちは\";    // UTF-8 (immutable(char)[])\ndstring ds = \"こんにちは\"d;   // UTF-32 (1要素=1コードポイント)\n\nimport std.utf;\nforeach (dchar c; s.byCodePoint) {\n    // UTF-8 を透過的にデコードして回せる\n}\n\n// wstring (UTF-16) との変換も標準装備"
  },
  "value-vs-reference": {
    "status": "yes",
    "note": "struct は値型、class は参照型という明確な住み分けが言語設計の中心。配列は参照セマンティクスのスライス。struct のコピーはポストブリットで制御でき、参照が欲しい時は `ref` パラメータや class を使う。意識的な選択が言語の型システムに埋め込まれている。",
    "code": "struct Point { int x, y; }   // 値型: 代入はコピー\nclass Node { int v; }         // 参照型: 代入は参照のコピー\n\nPoint a, b;\nb = a;      // 値がコピーされる\nb.x = 5;    // a.x は変わらない\n\nvoid modify(ref int x) { x = 10; }  // ref で参照渡し"
  },
  "equality-semantics": {
    "status": "yes",
    "note": "`==` は構造的な等価性 (struct は `opEquals` で制御)、`is` は参照/アイデンティティの比較という明確な区別。配列も要素ごとの比較になる。クラスで `==` をオーバーロードしない場合は参照比較になる点は注意。",
    "code": "struct Point { int x, y; }\n\nassert(Point(1,2) == Point(1,2));   // 構造的に等しい\n\nauto arr1 = [1,2], arr2 = [1,2];\nassert(arr1 == arr2);   // 要素が等しければ true\nassert(arr1 !is arr2);  // でも別の配列 (is は同一性)"
  },
  "expression-oriented": {
    "status": "no",
    "note": "if/for は文で値を返さない。三項演算子はある。`static foreach` などコンパイル時の世界は別として、実行時の制御構造は文指向。C 系統の伝統的なスタイル。",
    "code": "// if は文なので値を返さない\nauto x = cond ? 1 : 2;   // 三項演算子で書く\n\n// let y = if (cond) 1 else 2 のようには書けない"
  },
  "type-alias-newtype": {
    "status": "yes",
    "note": "`alias` で型に別名を付けられる (純粋なエイリアス)。`alias this` や1フィールド struct で newtype 的なラッパーも作れる。`alias` は型以外にもシンボル全般に使える汎用の仕組み。",
    "code": "alias Meters = double;   // エイリアス (同じ型)\n\n// 厳密に別型にしたければ struct で包む\nstruct UserId {\n    long value;\n    alias value this;   // 必要なら暗黙変換も許可\n}\n// UserId と long は別型になる"
  },
  "delegation": {
    "status": "partial",
    "note": "委譲専用の構文はないが、`alias this` が「この型をそのメンバーのように振る舞わせる」ので実質的な委譲として使える場面がある。`opDispatch` で未定義メソッドを転送する動的な委譲も書ける。",
    "code": "struct Outer {\n    Inner inner;\n    alias inner this;   // Inner のメソッドが Outer から呼べる\n}\n\n// opDispatch なら動的な転送も書ける\nauto opDispatch(string name, Args...)(Args args) {\n    return mixin(\"inner.\" ~ name)(args);\n}"
  },
  "bounds-checking": {
    "status": "yes",
    "note": "配列の範囲チェックはデフォルトで有効 (`@safe` コードでは必須、`-boundscheck=off` で外せる)。違反は `RangeError` が投げられる。リリースビルドでもデフォルトで残る設定で、「外す」のは明示的な選択。",
    "code": "auto arr = [1, 2, 3];\n// arr[5];  // RangeError が飛ぶ (デフォルト)\n\n// @safe コードではチェックを外せない\n// 外すのは -boundscheck=off の明示的な選択"
  },
  "gc-memory": {
    "status": "yes",
    "note": "GC があるが、`@nogc` 属性でアロケーションをコンパイル時に禁止でき、malloc/free や自前アロケータ (`std.experimental.allocator`) で手動管理もできる。GC と手動管理の併用を前提に設計された珍しい言語で、「GC があるけれど外せる」ことを型で保証できる。",
    "code": "void noAlloc() @nogc {\n    // ここで new やアロケーションをするとコンパイルエラー\n}\n\n// GC がある世界と手動の世界を型で分けられる\nimport std.experimental.allocator;\nauto p = theAllocator.make!Point(1, 2);   // 手動確保\ntheAllocator.dispose(p);                  // 手動解放"
  },
  "shadowing": {
    "status": "partial",
    "note": "D はローカル変数のシャドーイングをエラーにする場面が多い。同じスコープでの再宣言はもちろん、内側のスコープで外の変数を隠すことも制限される。「意図しないシャドーイングを防ぐ」という明示的な設計判断で、これは他の C 系言語と違う点。",
    "code": "int x = 1;\n{\n    // int x = 2;   // エラー! 外側の x を隠せない\n    x = 2;          // これは代入なので OK\n}\n\n// モジュールレベルの名前との衝突も警告されることがある"
  },
  "gradual-typing": {
    "status": "no",
    "note": "完全な静的型付けで、動的な型はない。`std.variant` の `Variant`/`Algebraic` で動的な値を表現することはできるが、型システムが段階的に緩む話ではない。",
    "code": "// any 的な型はない。動的な値はライブラリで:\nimport std.variant;\nVariant v = 42;\nv = \"hello\";   // 実行時に型が変わる箱"
  },
  "simd-vectors": {
    "status": "yes",
    "note": "`core.simd` にベクトル型と演算があり、`__vector` でSIMD レジスタに載る型を直接書ける。DMD/LDC ともに SIMD サポートがあり、特に LDC は最適化が強い。インライン asm も使える。",
    "code": "import core.simd;\n\n__vector(float[4]) a, b;\nauto c = a + b;   // SIMD 加算\n\n// float4 のような型で直接書ける"
  },
  "assertions": {
    "status": "yes",
    "note": "`assert` は組み込みで、リリースビルドでは取り除かれるが `-checkaction` で挙動を制御できる。契約 (`in`/`out`/`invariant`) と合わせて表明の文化が強く、unittest とも一体になっている。`static assert` はコンパイル時表明。",
    "code": "assert(x > 0, \"x must be positive\");   // メッセージつき\n\n// コンパイル時の表明\nstatic assert(int.sizeof == 4);\n\n// unittest で実際に使う\nunittest {\n    assert(add(2, 3) == 5);\n}"
  },
  "nested-local-functions": {
    "status": "yes",
    "note": "ネストした関数が書け、外のスコープをキャプチャできる。delegate として外に持ち出すと GC が延命してくれるので安全。ネスト関数の存在がテンプレート・mixin と合わせてDのメタプログラミングの柔軟さを支えている。",
    "code": "void outer() {\n    int count = 0;\n\n    void increment() {   // ネスト関数\n        count++;          // 外の変数をキャプチャ\n    }\n\n    increment();\n    // delegate として返すと外に持ち出せる\n}"
  },
  "annotations-decorators": {
    "status": "yes",
    "note": "UDA (User-Defined Attributes) があり、`@myattr` のように任意の値や型を宣言に付けられる。コンパイル時に `__traits` で読み出せるので、フレームワークがアノテーション駆動のメタプログラミングをする土台になる。vibe.d 等が活用している。",
    "code": "struct Route { string path; }\n\n@Route(\"/users\")   // ユーザー定義属性\nvoid getUsers() { .. }\n\n// コンパイル時に属性を読んで処理できる\nstatic foreach (attr; __traits(getAttributes, getUsers)) {\n    // Route(\"/users\") が取れる\n}"
  },
  "statics-singletons": {
    "status": "yes",
    "note": "`static` メンバーはクラス/struct どちらにもあり、モジュールレベルの変数は実質シングルトン。`shared static this()` / `static this()` のモジュールコンストラクタがあり、初期化のタイミングを制御できる。スレッドローカルがデフォルトで、`shared`/`__gshared` で共有になる。",
    "code": "class Config {\n    static int maxConnections = 100;   // 静的メンバー\n    static Config instance;            // シングルトン的な使い方\n}\n\n// モジュールレベル変数は TLS がデフォルト\nint threadLocal;      // スレッドごとに別\n__gshared int global; // 本当にグローバルにするなら明示"
  },
  "raw-multiline-strings": {
    "status": "yes",
    "note": "文字列リテラルの形式が異常に豊富。`r\"..\"` が raw、`q\"..\"` やヒアドキュメント `q\"EOF .. EOF\"` が複数行、バッククォート文字列 `` `..` `` も raw。token string `q{ .. }` は中身がDのコードとして字句解析され mixin と相性が良い。",
    "code": "auto raw = r\"C:\\no\\escape\";       // raw 文字列\nauto also = `C:\\no\\escape`;        // バッククォートも raw\n\n// ヒアドキュメント\nauto multi = q\"EOF\nline1\nline2\nEOF\";\n\n// トークン文字列: mixin 用のコードを書きやすい\nmixin(q{ int x = 42; });"
  },
  "pointers-references": {
    "status": "yes",
    "note": "生ポインタが使え、ポインタ演算もできる。`@safe` ではポインタ演算やキャストが制限され、`@system`/`@trusted` の世界との境界が型で管理される。`ref` パラメータが参照渡しで、ポインタと参照の使い分けが明確。",
    "code": "int x = 42;\nint* p = &x;         // ポインタは取れる\n*p = 10;\n\nvoid safe() @safe {\n    // ここではポインタ演算はコンパイルエラー\n}\n\nvoid raw() @system {\n    int* q = p + 1;   // @system なら自由\n}"
  },
  "concepts-constraints": {
    "status": "yes",
    "note": "テンプレート制約は `if` 条件つき宣言で書き、`std.traits` の述語 (`isInputRange`/`isNumeric` 等) や `__traits(compiles, ..)` で構造的に検査する。「概念」を名前つきで書く機能はないが、表現力は concept 級。range 概念の階層はこの仕組みで標準ライブラリに組み込まれている。",
    "code": "// 制約つきテンプレート\nauto use(R)(R r) if (isInputRange!R && isNumeric!(ElementType!R))\n{\n    // input range で数値要素を持つものだけ\n}\n\n// 任意の式がコンパイルできるかで制約できる\nvoid f(T)(T x) if (__traits(compiles, x.foo())) { .. }"
  },
  "significant-whitespace": {
    "status": "no",
    "note": "ブレースとセミコロンの C 系構文。インデントは意味を持たない。",
    "code": "// ブレース + セミコロン\nif (cond) {\n    doA();\n} else {\n    doB();\n}"
  },
  "homoiconicity": {
    "status": "no",
    "note": "コードとデータが同じ構造ではない。string mixin で文字列からコードを生成する方向はあるが、それは同図像性ではなく単なるコード生成。トークン文字列 `q{..}` はコードをデータのように持ち回る一歩手前ではある。",
    "code": "// 同図像性はない。mixin は文字列→コードの生成\nmixin(\"int x = 42;\");   // 文字列がコードになるだけ"
  },
  "doc-comments": {
    "status": "yes",
    "note": "`///` や `/** */` の ddoc コメントが組み込みで、コンパイラが `-D` で HTML ドキュメントを生成できる。`Params:`/`Returns:`/`Examples:` のセクション規約があり、unittest をドキュメントの例として埋め込む機能まである。",
    "code": "/// Adds two numbers.\n/// Params:\n///   a = first number\n///   b = second number\n/// Returns: the sum\nint add(int a, int b) { return a + b; }\n\n/// この unittest はドキュメントの例として表示される\nunittest {\n    assert(add(2, 3) == 5);\n}"
  },
  "conditional-compilation": {
    "status": "yes",
    "note": "`version()` ブロックが組み込みの条件コンパイルで、プラットフォーム・コンパイラ・カスタム識別子で分岐できる。`static if` は型やコンパイル時定数での分岐、`debug` ブロックはデバッグビルドだけ有効。段階の違う条件分岐が揃っている。",
    "code": "version (linux) {\n    // Linux だけ\n} else version (Windows) {\n    // Windows だけ\n}\n\nversion (FeatureX) { .. }   // -version=FeatureX で有効化\n\ndebug {\n    writeln(\"debug only\");   // -debug 時だけ\n}\n\nstatic if (is(T == struct)) { .. }  // コンパイル時条件"
  },
  "weak-references": {
    "status": "no",
    "note": "GC 言語だが弱参照の標準的な仕組みはない。キャッシュのような用途は自前で管理する。GC が conservative なので、そもそも弱参照の設計は難しい背景がある。",
    "code": "// 該当機能なし。GC は conservative で、\n// 弱参照のライブラリも標準にはない"
  },
  "resource-cleanup": {
    "status": "yes",
    "note": "struct のデストラクタ (RAII) と `scope(exit)`/`scope(failure)`/`scope(success)` のスコープガードの二本立て。後者は任意の処理を脱出条件に紐付けられて、try/finally より簡潔で例外時と正常時を分けられる。D が生んだこの機能は Zig や他言語に影響を与えた。",
    "code": "void process() {\n    auto f = File(\"data.txt\");\n    scope(exit) f.close();         // 必ず実行\n\n    auto conn = connect();\n    scope(failure) conn.rollback();  // 例外時だけ\n    scope(success) conn.commit();    // 正常時だけ\n    // try/finally より意図が明確\n}"
  },
  "serialization": {
    "status": "partial",
    "note": "`std.json`/`std.xml`/`std.csv` は標準ライブラリにあるが、構造体との自動マッピングは限定的。本格的なシリアライズは外部ライブラリ (asdf, mir-ion, vibe.data 等) を使うのが実情で、@derive 的な自動生成は言語にない。",
    "code": "import std.json;\n\nauto j = parseJSON(`{\"a\": 1}`);\nwriteln(j[\"a\"].integer);\n\n// struct への自動マッピングは弱く、\n// 本格運用は外部ライブラリ頼み"
  },
  "builtin-testing": {
    "status": "yes",
    "note": "`unittest` ブロックが言語組み込みで、`-unittest` で実行できる。テストがコードと同じファイルに書け、ddoc の例として埋め込める。「テストが言語の一部」という点では古参の実装。カバレッジ計測 (`-cov`) もコンパイラ組み込み。",
    "code": "int add(int a, int b) { return a + b; }\n\nunittest {   // 言語組み込みのテストブロック\n    assert(add(2, 3) == 5);\n    assert(add(-1, 1) == 0);\n}\n\n// dmd -unittest -run main.d で実行。\n// -cov でカバレッジも取れる"
  },
  "datetime": {
    "status": "yes",
    "note": "`std.datetime` は充実していて、`DateTime`/`Duration`/`SysTime`・タイムゾーン (`PosixTimeZone` 等)・区間演算まで揃う。`dur\"seconds\"` のような構文で期間を自然に書けるのが地味に便利。",
    "code": "import std.datetime;\n\nauto now = Clock.currTime();\nauto later = now + dur\"hours\"(2) + dur\"minutes\"(30);\n\nauto d = Date(2024, 12, 25);\nwriteln(d.dayOfWeek);\n\n// タイムゾーン変換も標準装備"
  }
};

for (const e of EXPRESSIONS) {
  const d = D_ENTRIES[e.id];
  if (d) e.entries.dlang = d;
}
