// 追加の表現行。EXPRESSIONS.push で追加するだけでよい。
// 行の並び順は点数で自動ソートされるので、ここでの順序は表示に影響しない。
// このファイルは JSON 形式で統一されている (クォート事故防止のため生成スクリプトで書き込まれたもの)。

EXPRESSIONS.push({
  "id": "pattern-matching",
  "title": "型安全なパターンマッチ",
  "subtitle": "値の形で分岐しつつ中身を取り出し、網羅性も検査する",
  "description": "値の構造 (どのケースか、どんな値を持つか) で分岐し、同時に中身を変数に束縛する機能。「型安全」とは、コンパイル時にパターンの網羅性や型の整合が検査されることを指す。ユニオン型の行が「表現できるか」なら、こちらは「分解する側の構文と検査」。動的言語にもパターンマッチの構文はあるが、静的検査がなければ型安全とは言えない。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "discriminated union + switch / 条件分岐の narrowing が事実上のパターンマッチ。never への代入で網羅性も検査できる。ただしネストしたパターンや専用構文はなく、専用構文のある言語よりは見劣りする。",
      "code": "type Shape =\n  | { kind: \"circle\"; radius: number }\n  | { kind: \"rect\"; width: number; height: number };\n\nfunction area(s: Shape): number {\n  // kind で絞り込むと中身の型が付く\n  if (s.kind === \"circle\") {\n    return Math.PI * s.radius ** 2;\n  }\n  return s.width * s.height; // rect に narrow される\n}"
    },
    "rust": {
      "status": "yes",
      "note": "match が言語の中核。ネスト・ガード・参照の分解まででき、網羅性はコンパイルエラー。if let / let-else など派生構文も豊富な最強格。",
      "code": "match shape {\n    Shape::Circle { radius } if radius > 100.0 => big(),\n    Shape::Circle { radius } => pi * radius * radius,\n    Shape::Rect { width, height } => width * height,\n    // ネストや条件 (ガード) も書ける。\n    // 網羅しないとコンパイルエラー\n}"
    },
    "go": {
      "status": "partial",
      "note": "type switch はあるが、値の分解 (フィールドの束縛) やネストはできず、網羅性検査もない。構造体のフィールドマッチングのようなものは言語に存在しない。",
      "code": "type Shape interface{ isShape() }\ntype Circle struct{ R float64 }\ntype Rect struct{ W, H float64 }\n\nfunc area(s Shape) float64 {\n    switch v := s.(type) {\n    case Circle: // 型で分岐はできるが…\n        return math.Pi * v.R * v.R\n    case Rect:\n        return v.W * v.H\n    }\n    return 0 // 網羅性は検査されない。default を忘れても通る\n}"
    },
    "csharp": {
      "status": "yes",
      "note": "is/switch 式のパターンが強力。型パターン・プロパティパターン・位置パターン (Deconstruct)・ガード (when) があり、union 型との組み合わせでは網羅性も検査される。",
      "code": "string Describe(object o) => o switch\n{\n    Circle { Radius: > 100 } => \"big circle\",\n    Circle(var r) => $\"circle {r}\",\n    Rect { Width: var w, Height: var h } => $\"rect {w}x{h}\",\n    _ => \"other\",\n};"
    },
    "cpp": {
      "status": "partial",
      "note": "パターンマッチング構文はない (C++26 でも入らなかった)。std::variant + std::visit が型安全な分岐だが、ネストやガードのある構文的なマッチングではない。",
      "code": "using Shape = std::variant<Circle, Rect>;\n\ndouble area(const Shape& s) {\n    return std::visit([](const auto& v) -> double {\n        using T = std::decay_t<decltype(v)>;\n        if constexpr (std::is_same_v<T, Circle>)\n            return 3.14159 * v.r * v.r;\n        else\n            return v.w * v.h;\n    }, s); // 分岐はできるが「パターンマッチ構文」ではない\n}"
    },
    "swift": {
      "status": "yes",
      "note": "switch は強力なパターンマッチ。associated values の束縛、where ガード、if case など。網羅性はコンパイルエラー。",
      "code": "enum Shape {\n    case circle(radius: Double)\n    case rect(w: Double, h: Double)\n}\n\nfunc area(_ s: Shape) -> Double {\n    switch s {\n    case .circle(let r) where r > 0: // 束縛 + ガード\n        return .pi * r * r\n    case .circle:\n        return 0\n    case .rect(let w, let h):\n        return w * h\n    } // 網羅しないとコンパイルエラー\n}"
    },
    "java": {
      "status": "yes",
      "note": "Java 21 で record パターン + switch の型パターンが正式機能。sealed 型との組み合わせで網羅性も検査される。ネストした分解も可能になり、JVM 言語では大きく前進した。",
      "code": "double area(Shape s) {\n    return switch (s) {\n        case Circle(double r) -> Math.PI * r * r;\n        case Rect(double w, double h) -> w * h;\n    };\n}"
    },
    "kotlin": {
      "status": "yes",
      "note": "when 式で型による分岐とスマートキャスト。sealed との組み合わせで網羅性検査。ただしネストした分解パターンは弱く、分解は data class の componentN 頼み。",
      "code": "sealed interface Shape\ndata class Circle(val r: Double) : Shape\ndata class Rect(val w: Double, val h: Double) : Shape\n\nfun area(s: Shape): Double = when (s) {\n    is Circle -> Math.PI * s.r * s.r // スマートキャスト\n    is Rect -> s.w * s.h\n} // else を書かなくてよい (sealed なので網羅検査済み)"
    },
    "scala": {
      "status": "yes",
      "note": "パターンマッチは言語の中核で最も得意な領域のひとつ。ケースクラスのネスト分解、ガード、シーケンスパターン、@switch による検査。extractor (unapply) で拡張もできる。",
      "code": "enum Shape {\n  case Circle(r: Double)\n  case Rect(w: Double, h: Double)\n}\n\ndef area(s: Shape): Double = s match\n  case Circle(r) if r > 0 => math.Pi * r * r // ガード\n  case Circle(_)           => 0.0\n  case Rect(w, h)          => w * h\n// 網羅し忘れはコンパイラが警告"
    },
    "moonbit": {
      "status": "yes",
      "note": "match はネスト・ガードつきで、enum の中身もその場で束縛できる。網羅し忘れは警告 (エラーではない)。文字列リテラルへのマッチなど値パターンも強い。",
      "code": "enum Shape {\n  Circle(Double)\n  Rect(Double, Double)\n}\n\nfn area(s : Shape) -> Double {\n  match s {\n    Circle(r) => 3.14159 * r * r // 中身をその場で束縛\n    Rect(w, h) => w * h\n  } // 網羅し忘れは警告\n}"
    },
    "php": {
      "status": "partial",
      "note": "match 式 (8.0) は値の一致で分岐するだけで、型パターンや分解はない。検査も実行時。instanceof の連鎖か match(true) イディオムで代用する。",
      "code": "function area(Shape $s): float {\n    return match (true) { // match(true) イディオム\n        $s instanceof Circle => M_PI * $s->r ** 2,\n        $s instanceof Rect   => $s->w * $s->h,\n        default => throw new InvalidArgumentException(),\n        // 網羅性は実行時まで分からない\n    };\n}"
    },
    "haskell": {
      "status": "yes",
      "note": "パターンマッチは言語の本質部分。ネスト、ガード、view patterns、パターンシノニムまで。網羅性は警告 (GHC2024 ではデフォルト有効)。この機能の本家筋のひとつ。",
      "code": "data Shape = Circle Double | Rect Double Double\n\narea :: Shape -> Double\narea (Circle r) | r > 0 = pi * r * r  -- ガード\narea (Circle _)         = 0\narea (Rect w h)         = w * h\n-- ネストした分解も自然に書ける"
    },
    "fsharp": {
      "status": "yes",
      "note": "match は網羅性警告つきで強力。アクティブパターンという「パターンを関数で拡張する」独自機構があり、表現力はトップクラス。",
      "code": "type Shape =\n    | Circle of r: float\n    | Rect of w: float * h: float\n\nlet area shape =\n    match shape with\n    | Circle r when r > 0.0 -> System.Math.PI * r * r\n    | Circle _ -> 0.0\n    | Rect (w, h) -> w * h\n// 網羅し忘れは警告"
    },
    "ocaml": {
      "status": "yes",
      "note": "Haskell と同じく本家筋。ネスト・ガード・多相バリアントのパターン、網羅性はコンパイラ検査 (警告)。exception パターンなど独自の発展もある。",
      "code": "type shape =\n  | Circle of float\n  | Rect of float * float\n\nlet area = function\n  | Circle r when r > 0.0 -> Float.pi *. r *. r\n  | Circle _ -> 0.0\n  | Rect (w, h) -> w *. h"
    },
    "python": {
      "status": "partial",
      "note": "match 文 (3.10) は構文的には本格的 (クラスパターン・ネスト・ガード)。ただし検査は実行時のみで、型安全ではない。mypy 等と組み合わせれば union に対する網羅性は静的に見てもらえる。",
      "code": "match shape:\n    case Circle(r=r) if r > 0:  # クラスパターン + ガード\n        area = math.pi * r * r\n    case Circle():\n        area = 0.0\n    case Rect(w=w, h=h):\n        area = w * h\n    # 網羅性は実行時まで分からない (mypy なら検査可)"
    },
    "ruby": {
      "status": "no",
      "note": "case/in によるパターンマッチ構文はある (2.7〜実験的、3.x で安定)。ただし静的な型がないので「型安全」ではなく、網羅性チェックもない。この行の趣旨には合わない。",
      "code": "case shape\nin Circle => { r: }\n  Math::PI * r * r   # 構文はある\nin Rect => { w:, h: }\n  w * h\nelse\n  # 網羅性の検査はない。型安全でもない\nend"
    },
    "c": {
      "status": "no",
      "note": "switch は整数の等値分岐でしかなく、パターンマッチではない。分解も網羅性検査もない (enum に対する -Wswitch 警告があるだけ)。",
      "code": "struct shape {\n    enum { CIRCLE, RECT } tag; /* タグは手動管理 */\n    union {\n        struct { double r; } circle;\n        struct { double w, h; } rect;\n    };\n};\n\ndouble area(struct shape *s) {\n    switch (s->tag) { /* 整数の分岐でしかない */\n    case CIRCLE: return 3.14159 * s->circle.r * s->circle.r;\n    case RECT:   return s->rect.w * s->rect.h;\n    }\n    return 0; /* タグと union の対応は自己責任 */\n}"
    },
    "julia": {
      "status": "partial",
      "note": "コアにパターンマッチ構文はないが、多重ディスパッチが型による分岐と分解を兼ねる。ただし静的な網羅性検査はなく、Match.jl などの外部パッケージ頼み。",
      "code": "# 多重ディスパッチが分岐を兼ねる\narea(c::Circle) = π * c.r^2\narea(r::Rect) = r.w * r.h\n\n# ただし「全ケースを網羅したか」の静的検査はない。\n# 書き忘れは実行時の MethodError になる"
    },
    "elixir": {
      "status": "partial",
      "note": "パターンマッチは言語の中心機能で、代入ですらマッチ (= は代入ではなくマッチ演算子)。ネスト・ガード・バイナリマッチも強力。ただし静的型検査ではないので「型安全」ではない。構文力はトップ級。",
      "code": "# 関数定義そのものがパターンマッチ\ndef area({:circle, r}) when r > 0, do: :math.pi() * r * r\ndef area({:circle, _}), do: 0.0\ndef area({:rect, w, h}), do: w * h\n\n# ネストやバイナリマッチも強力だが、検査は実行時"
    },
    "clojure": {
      "status": "no",
      "note": "コアにパターンマッチはない (外部ライブラリ core.match にはある)。destructuring はあるが分岐と一体の型安全なマッチングではない。",
      "code": ";; コアにはマッチがない。case は定数分岐のみ:\n(defn area [shape]\n  (case (:type shape)\n    :circle (* Math/PI (:r shape) (:r shape))\n    :rect (* (:w shape) (:h shape))))\n;; 網羅性の検査も分解のパターンもない。\n;; core.match (外部ライブラリ) なら本物が書ける"
    },
    "dart": {
      "status": "yes",
      "note": "Dart 3 で本格的なパターンが入った。オブジェクトパターン・ネスト・ガード、sealed との組み合わせで網羅性はコンパイル時検査。switch 式もある。",
      "code": "sealed class Shape {}\nclass Circle extends Shape { double r; Circle(this.r); }\nclass Rect extends Shape { double w, h; Rect(this.w, this.h); }\n\ndouble area(Shape s) => switch (s) {\n  Circle(:var r) when r > 0 => 3.14159 * r * r, // 束縛 + ガード\n  Circle() => 0,\n  Rect(:var w, :var h) => w * h,\n}; // sealed なので網羅はコンパイル時に検査される"
    },
    "zig": {
      "status": "yes",
      "note": "switch がパターンマッチの役割。tagged union のペイロード capture、範囲パターン、enum の網羅はコンパイルエラー。ネスト分解の表現力は控えめだが型安全ではある。",
      "code": "const Shape = union(enum) {\n    circle: f64,\n    rect: struct { w: f64, h: f64 },\n};\n\nfn area(s: Shape) f64 {\n    return switch (s) {\n        .circle => |r| std.math.pi * r * r, // ペイロードを capture\n        .rect => |rc| rc.w * rc.h,\n    }; // 網羅しないとコンパイルエラー\n}"
    },
    "idris": {
      "status": "yes",
      "note": "依存型言語のパターンマッチはさらに強力で、マッチの結果で型自体が変わる (場合によっては片方のケースが型エラーになることを型が知っている)。網羅性は totality checking で検査。",
      "code": "data Shape = Circle Double | Rect Double Double\n\narea : Shape -> Double\narea (Circle r) = pi * r * r\narea (Rect w h) = w * h\n-- マッチの結果で型自体が絞られるのが依存型の本領"
    },
    "agda": {
      "status": "yes",
      "note": "網羅性は必ず検査され、dependently typed pattern matching では不可能なケースを型が排除する (absurd pattern)。証明の一部なので検査はこの表で最も厳格。",
      "code": "data Shape : Set where\n  circle : Float → Shape\n  rect : Float → Float → Shape\n\narea : Shape → Float\narea (circle r) = π * r * r\narea (rect w h) = w * h\n-- 網羅は必ず検査される。不可能なケースは () で排除"
    },
    "lean": {
      "status": "yes",
      "note": "inductive の分解は網羅が強制され、依存型によりケースごとに型が精密に変わる。match 構文も現代的で読みやすい。",
      "code": "inductive Shape where\n  | circle (r : Float)\n  | rect (w h : Float)\n\ndef area : Shape → Float\n  | .circle r => Float.pi * r * r\n  | .rect w h => w * h\n-- 網羅しないとコンパイルエラー"
    }
  }
});

EXPRESSIONS.push({
  "id": "raii",
  "title": "RAII / 確定的リソース解放",
  "subtitle": "スコープを抜けた瞬間に、確実に解放処理が走る",
  "description": "ファイル・ソケット・メモリなどのリソースを、変数のスコープと結びつけて自動解放する仕組み。C++ のデストラクタと Rust の Drop が代表で、例外が飛んでも解放が保証される。GC 言語はメモリは自動回収されるが、ファイル等の外部リソースの解放タイミングは不定なので、with / using / defer のような明示的な scoped イディオムで代用する。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "TS 5.2 / JS の Explicit Resource Management で `using` 宣言が入り、スコープ脱出時に Symbol.dispose が確実に呼ばれるようになった。try/finally を手で書かなくてよい。",
      "code": "function process() {\n  // スコープを抜けた瞬間に file[Symbol.dispose]() が呼ばれる\n  using file = openFile(\"data.txt\");\n\n  // 例外が飛んでも解放される\n  return file.read();\n}"
    },
    "rust": {
      "status": "yes",
      "note": "Drop トレイトが RAII。スコープを抜けた時点で確実にデストラクタが走り、panic 時の巻き戻しでも実行される。Mutex ガードの解放などもこれで、言語設計の中核。",
      "code": "{\n    let file = File::open(\"data.txt\")?;\n    // file を使う…\n}   // ← ここで file は確実に close される。\n    // 早期 return や panic でも同じ"
    },
    "go": {
      "status": "partial",
      "note": "defer があり、関数を抜ける時に確実に実行される。ただしブロックスコープではなく関数スコープなのと、解放は自分で defer に書く必要がある (RAII ほど自動ではない)。",
      "code": "func process() error {\n    f, err := os.Open(\"data.txt\")\n    if err != nil {\n        return err\n    }\n    defer f.Close()  // 関数を抜ける時に必ず実行\n\n    return doSomething(f)\n}"
    },
    "csharp": {
      "status": "partial",
      "note": "using 宣言 / using 文で IDisposable が確実に Dispose される。ただし対象は IDisposable 実装型に限られ、デストラクタ的な自動機構ではない (GC 前提の言語なので)。",
      "code": "using var file = new StreamReader(\"a.txt\");\n// スコープを抜けた時点で Dispose が確実に呼ばれる。\n// ただし忘れてもコンパイルエラーにはならない"
    },
    "cpp": {
      "status": "yes",
      "note": "RAII の本家。デストラクタがスコープ脱出で確実に走り、例外のスタック巻き戻しでも実行される。スマートポインタ・ロックガードなど標準も充実。言語設計の中心思想そのもの。",
      "code": "void process() {\n    std::ifstream file(\"data.txt\");\n    std::lock_guard lock(mutex);\n    // 例外が飛んでも、スコープを抜ければ\n    // 両方のデストラクタが確実に走る\n}"
    },
    "swift": {
      "status": "partial",
      "note": "ARC の reference counting で class の deinit は参照が切れた時点で走る (GC よりは確定的)。ただし循環参照で遅れない保証はなく、struct には deinit を書けない。defer 文はスコープ脱出時の確定的実行。",
      "code": "func process() {\n    let file = openFile()\n    defer { file.close() }\n    // defer はスコープ脱出時に必ず走る。\n    // class 型なら deinit で解放も書ける\n}"
    },
    "java": {
      "status": "partial",
      "note": "try-with-resources で AutoCloseable の確実な close はできる。ただしこれは明示的イディオムで、GC 言語なのでオブジェクトの破棄タイミング自体は不定。finalize は非推奨。",
      "code": "try (var reader = new BufferedReader(new FileReader(\"a.txt\"))) {\n    return reader.readLine();\n} // try-with-resources で close が自動挿入される。\n  // ただし Closeable 実装クラス限定の仕組み"
    },
    "kotlin": {
      "status": "partial",
      "note": "use {} 拡張関数で Closeable の確実なクローズ。Java と同じく明示的イディオムで、RAII の自動性はない。",
      "code": "File(\"a.txt\").bufferedReader().use { reader ->\n    // use ブロックを抜ければ必ず close される\n    reader.readLine()\n}"
    },
    "scala": {
      "status": "partial",
      "note": "scala.util.Using で同様の scoped 解放ができる。 cats-effect 等の Resource 型は合成可能な解放管理でこの方向では強力だが、ライブラリ頼み。",
      "code": "import scala.util.Using\n\nUsing(new BufferedReader(new FileReader(\"a.txt\"))) { reader =>\n  reader.readLine()\n} // Using で close が保証される。解放時刻そのものは GC 依存"
    },
    "moonbit": {
      "status": "no",
      "note": "デストラクタや確定的解放の言語機能はない。GC 言語で、外部リソースは明示的に close する。",
      "code": "// GC 言語でデストラクタはなく、確定的な解放の仕組みはない。\n// finally で手動解放する:\nfn read_file() -> Unit {\n  let f = open_file(\"a.txt\")\n  try {\n    use_file(f)\n  } finally {\n    close_file(f)\n  }\n}"
    },
    "php": {
      "status": "partial",
      "note": "PHP は参照カウント方式なので、参照が切れた時点でデストラクタが比較的確定的に走る (循環参照は GC 待ち)。ただし scoped な解放構文はなく、RAII というほどの文化はない。",
      "code": "class File {\n    public function __destruct() {\n        // PHP は参照カウント方式なので、\n        // 参照が切れた時点で確定的に呼ばれる (GC 言語では珍しい)\n        fclose($this->handle);\n    }\n}"
    },
    "haskell": {
      "status": "partial",
      "note": "bracket パターンで確実な解放は書けるが関数を明示的に挟むイディオム。GC 言語でデストラクタはなく、ファイナライザは非確定的。ResourT モナド変換子ライブラリが実務では定番。",
      "code": "import System.IO\n\nwithFile \"a.txt\" ReadMode $ \\h -> do\n  contents <- hGetContents h\n  print contents\n-- bracket / withFile で例外時も解放が保証される。\n-- ただし忘れる選択肢も残っている"
    },
    "fsharp": {
      "status": "partial",
      "note": "use キーワードで IDisposable のスコープ解放が書ける。.NET の using と同じく明示的イディオム。",
      "code": "use reader = new StreamReader(\"a.txt\")\n// use 束縛はスコープ脱出で自動 Dispose。\n// C# の using と同じ仕組み"
    },
    "ocaml": {
      "status": "partial",
      "note": "Fun.protect や with_open 系の関数で確実な解放は書けるが明示的。GC 言語でデストラクタはない。",
      "code": "let read_first_line path =\n  let ic = open_in path in\n  Fun.protect\n    ~finally:(fun () -> close_in ic)\n    (fun () -> input_line ic)\n(* Fun.protect で例外時も解放。ただし自前で書く必要がある *)"
    },
    "python": {
      "status": "partial",
      "note": "with 文 (コンテキストマネージャ) は確定的な scoped 解放として確立していて、この用途は得意。ただしオブジェクト破棄のタイミング自体は処理系依存 (CPython は参照カウントで即時、PyPy は不定)。",
      "code": "with open(\"data.txt\") as f:\n    data = f.read()\n# ブロックを抜けた時点で f.close() が確実に呼ばれる。\n# 例外でも同じ\n\n# 複数リソースや async にも対応している"
    },
    "ruby": {
      "status": "partial",
      "note": "ブロックつきの File.open などが scoped 解放のイディオムで、ensure で確実な後処理も書ける。ただしオブジェクトの破棄タイミングは GC 任せで、RAII 的な自動機構はない。",
      "code": "File.open(\"a.txt\") do |f|\n  f.each_line { |line| puts line }\nend\n# ブロックで囲むと close が保証される文化。\n# ただしブロックなしで open することもできてしまう"
    },
    "c": {
      "status": "no",
      "note": "言語機能はない。free/fclose はすべて手動で、早期 return やエラーパスでの解放忘れは C のバグの定番。GCC 拡張の cleanup 属性はあるが標準ではない。",
      "code": "/* RAII はない。goto cleanup イディオムで代用: */\nint process(void) {\n    FILE *f = fopen(\"a.txt\", \"r\");\n    if (!f) return -1;\n    int ret = work(f);\n    if (ret < 0) goto cleanup; /* 解放を1箇所に集約する作法 */\ncleanup:\n    fclose(f); /* 忘れても誰も教えてくれない */\n    return ret;\n}"
    },
    "julia": {
      "status": "partial",
      "note": "do ブロック構文で scoped な解放が自然に書ける (open(...) do io ... end は確実に close される)。ただしオブジェクトの破棄自体は GC で、デストラクタ的な確定的機構ではない。",
      "code": "open(\"a.txt\") do io\n    for line in eachline(io)\n        println(line)\n    end\nend # do ブロックを抜ければ close が保証される"
    },
    "elixir": {
      "status": "no",
      "note": "デストラクタやスコープ解放の機能はない。try/after で後処理は保証できるが明示的。プロセスの死に紐付けて監視・回収する BEAM 流のやり方はあるが、RAII とは別物。",
      "code": "# プロセスがリソースを所有し、プロセスの死と共に解放\n# されるのが BEAM のモデル。ファイル等は:\nFile.open!(\"a.txt\", fn io ->\n  IO.read(io, :line)\nend) # ブロックを抜ければ close。だが「スコープ脱出で自動解放」\n# という言語機能ではない"
    },
    "clojure": {
      "status": "partial",
      "note": "with-open マクロで scoped な close は書ける (try-with-resources のマクロ版)。それ以外の自動解放機構はない。",
      "code": "(with-open [reader (clojure.java.io/reader \"a.txt\")]\n  (doseq [line (line-seq reader)]\n    (println line)))\n;; with-open で close が保証される"
    },
    "dart": {
      "status": "no",
      "note": "デストラクタはなく (GC 言語)、using 的な scoped 解放構文もない。close を手で呼ぶか try/finally で確実に呼ぶ。",
      "code": "// RAII はない。try/finally で手動解放:\nfinal file = File(\"a.txt\").openSync();\ntry {\n  // 使う\n} finally {\n  file.closeSync(); // 忘れてもコンパイルエラーにはならない\n}"
    },
    "zig": {
      "status": "partial",
      "note": "defer がスコープ脱出時に確実に実行される (ブロックスコープでも効くのは Go より強い)。ただしデストラクタ的な自動機構ではなく、解放処理は自分で defer に書く。errdefer はエラーパス専用で巧妙。",
      "code": "fn process() !void {\n    const file = try std.fs.cwd().openFile(\"data.txt\", .{});\n    defer file.close();  // ブロックを抜ければ確実に実行\n\n    // エラーで抜けても close される\n}"
    },
    "idris": {
      "status": "no",
      "note": "GC 言語で RAII はない。線形型を使えば「解放し忘れを型エラーにする」ことは理論上可能だが、標準的な仕組みではない。",
      "code": "-- 線形型で「必ず close する」を型で強制できる\n-- (理論上は最も強い)。ただし RAII という言語機能ではない。\n-- 実用例はまだ少ない"
    },
    "agda": {
      "status": "no",
      "note": "リソース管理の言語機能はない。証明支援系なのでそもそも実用的な入出力リソースの扱いは薄い。",
      "code": "-- 概念がない (GC 言語で、リソース管理は対象外の領域)"
    },
    "lean": {
      "status": "partial",
      "note": "ランタイムが参照カウント方式なので、最後の参照が切れた時点で即時解放される仕組みは内部にある。ただしユーザー向けの RAII/デストラクタ機構としては提供されていない。",
      "code": "-- bracket 的な仕組みはライブラリにあるが、\n-- RAII という言語機能ではない"
    }
  }
});

EXPRESSIONS.push({
  "id": "operator-overloading",
  "title": "演算子オーバーロード",
  "subtitle": "独自型に + や == の意味を定義する",
  "description": "ユーザー定義型に対して + や * 、== などの演算子の意味を定義できるか。数値型 (複素数・行列・金融計算の Decimal など) を作るときに記法が自然になる。乱用を嫌って意図的に持たない言語 (Java・Go) と、演算子を単なる関数/メソッドとして扱う言語 (Scala・Ruby) に分かれる。TypeScript は JavaScript の制約上、持たない。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "JavaScript の仕様上、演算子オーバーロードはない (tc39 に提案すらほぼ立ち消え)。valueOf/toString 経由の暗黙変換に頼ると型が崩壊するので、実務では add() のようなメソッドで諦める。",
      "code": "class Vec2 {\n  constructor(public x: number, public y: number) {}\n  add(o: Vec2) { // a + b とは書けない\n    return new Vec2(this.x + o.x, this.y + o.y);\n  }\n}\nconst c = a.add(b); // メソッドで諦める"
    },
    "rust": {
      "status": "yes",
      "note": "std::ops のトレイト (Add, Mul, PartialEq など) を実装すれば演算子が使える。トレイトなので実装できる意味づけが制限され、乱用を防ぐ設計。",
      "code": "use std::ops::Add;\n\nstruct Vector2 { x: f64, y: f64 }\n\nimpl Add for Vector2 {\n    type Output = Self;\n    fn add(self, rhs: Self) -> Self {\n        Self { x: self.x + rhs.x, y: self.y + rhs.y }\n    }\n}\n\n// v1 + v2 と書ける"
    },
    "go": {
      "status": "no",
      "note": "演算子オーバーロードは意図的に排除された (読みやすさ優先の設計判断)。数値計算ライブラリは Add() メソッドを並べることになる。",
      "code": "type Vec2 struct{ X, Y float64 }\n\nfunc (v Vec2) Add(o Vec2) Vec2 { // a + b とは書けない\n    return Vec2{v.X + o.X, v.Y + o.Y}\n} // 演算子は組み込み型専用"
    },
    "csharp": {
      "status": "yes",
      "note": "operator + などを静的メソッドとして型に定義できる。==/!= やキャスト演算子、true/false 演算子まで対応。struct 型との相性がよい。",
      "code": "public readonly struct Vector2 {\n    public double X { get; }\n    public double Y { get; }\n\n    public static Vector2 operator +(Vector2 a, Vector2 b)\n        => new(a.X + b.X, a.Y + b.Y);\n}"
    },
    "cpp": {
      "status": "yes",
      "note": "ほぼすべての演算子を自由に定義できる最も解放された言語 (スコープ解決やメンバアクセス以外)。自由すぎて乱用の歴史もある。<< のストリーム入出力への流用は有名。",
      "code": "struct Vec2 {\n    double x, y;\n    Vec2 operator+(const Vec2& o) const {\n        return {x + o.x, y + o.y};\n    }\n    bool operator==(const Vec2&) const = default; // C++20〜\n};\nVec2 c = a + b; // 自然に書ける"
    },
    "swift": {
      "status": "yes",
      "note": "既存演算子のオーバーロードに加えて、新しい演算子記号自体を定義できる (優先度グループも指定)。prefix/infix/postfix も。",
      "code": "struct Vec2: Equatable {\n    var x, y: Double\n    static func + (a: Vec2, b: Vec2) -> Vec2 {\n        Vec2(x: a.x + b.x, y: a.y + b.y)\n    }\n}\nlet c = a + b // == は Equatable で自動合成もされる"
    },
    "java": {
      "status": "no",
      "note": "演算子オーバーロードは意図的に排除された (C++ の乱用への反動)。BigDecimal が add() を並べる不自由さは Java あるある。",
      "code": "// 演算子オーバーロードは意図的に排除された設計。\n// BigDecimal が最も分かりやすい被害例:\nBigDecimal total = a.add(b).multiply(c);\n// a + b * c とは書けず、式が読みにくい"
    },
    "kotlin": {
      "status": "yes",
      "note": "operator 修飾子つきの決まった名前のメソッド (plus, times, compareTo など) として定義する方式。演算子と意味の対応が固定されていて乱用しにくい。",
      "code": "data class Vector2(val x: Double, val y: Double) {\n    operator fun plus(o: Vector2) = Vector2(x + o.x, y + o.y)\n}\n\n// v1 + v2 と書ける"
    },
    "scala": {
      "status": "yes",
      "note": "演算子は単なるメソッド (+ は plus ではなく + という名前のメソッド)。識別子に記号が使えるので自然な表記になる。自由度は高く、ライブラリ独自記法が跋扈した歴史も。",
      "code": "case class Vec2(x: Double, y: Double) {\n  def +(o: Vec2) = Vec2(x + o.x, y + o.y)\n}\nval c = a + b // メソッド呼出と演算子は同じ構文\n\n// 独自の演算子記号も定義できる"
    },
    "moonbit": {
      "status": "yes",
      "note": "トレイト (Add 等) の実装で演算子をオーバーロードできる。Rust と似た方式。",
      "code": "struct Vec2 { x : Double; y : Double }\n\nfn op_add(self : Vec2, other : Vec2) -> Vec2 {\n  { x: self.x + other.x, y: self.y + other.y }\n}\n// op_add を実装すると a + b が書ける"
    },
    "php": {
      "status": "no",
      "note": "ユーザー定義の演算子オーバーロードはない。GMP など内部クラスに限定的な例外があるだけ。",
      "code": "class Vec2 {\n    public function __construct(\n        public float $x, public float $y\n    ) {}\n    public function add(Vec2 $o): Vec2 { // a + b は書けない\n        return new Vec2($this->x + $o->x, $this->y + $o->y);\n    }\n} // 演算子の定義は内部クラス (GMP 等) 専用"
    },
    "haskell": {
      "status": "yes",
      "note": "演算子は単なる関数で、型クラス (Num など) を通じてオーバーロードされる。独自演算子の定義も自由で、記号演算子の文化が強い。自由すぎてライブラリごとに記法が違う問題も。",
      "code": "data Vec2 = Vec2 Double Double\n\n-- 演算子は自由に定義できる (infixl で結合性も指定):\ninfixl 6 +^\n(+^) :: Vec2 -> Vec2 -> Vec2\nVec2 x1 y1 +^ Vec2 x2 y2 = Vec2 (x1 + x2) (y1 + y2)\n\n-- Num インスタンスを実装すれば素の + も使える"
    },
    "fsharp": {
      "status": "yes",
      "note": "型に静的メンバとして演算子を定義できる。カスタム演算子も定義可能。",
      "code": "type Vec2 = { X: float; Y: float } with\n    static member (+) (a, b) =\n        { X = a.X + b.X; Y = a.Y + b.Y }\n\nlet c = a + b"
    },
    "ocaml": {
      "status": "partial",
      "note": "演算子は関数なので新しい記号演算子は定義できるが、+ を自分の型に多重定義する仕組みはない (型ごとに Float 用 +. のように演算子が分かれているのがその表れ)。modular implicits 待ちの領域。",
      "code": "(* 既存演算子のオーバーロードはできないが、\n   独自の演算子記号は定義できる *)\nlet (+!) (x1, y1) (x2, y2) = (x1 +. x2, y1 +. y2)\n\nlet c = a +! b (* 専用記号を使う *)"
    },
    "python": {
      "status": "yes",
      "note": "dunder メソッド (__add__, __eq__ など) を定義すれば演算子が使える。NumPy の行列計算などが自然に書けるのはこれのおかげ。",
      "code": "class Vector2:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n\n    def __add__(self, other):\n        return Vector2(self.x + other.x, self.y + other.y)\n\n# v1 + v2 と書ける"
    },
    "ruby": {
      "status": "yes",
      "note": "演算子はメソッドなので再定義できる。+ や == だけでなく [] や <=> (宇宙船演算子) も。DSL 構築に多用される文化。",
      "code": "class Vec2\n  def initialize(x, y) = (@x, @y = x, y)\n  def +(o) = Vec2.new(@x + o.x, @y + o.y)\n  attr_reader :x, :y\nend\n\nc = a + b # メソッドとして自然に定義できる"
    },
    "c": {
      "status": "no",
      "note": "演算子オーバーロードはない。ジェネリックな選択として _Generic (C11) があるが、演算子の意味は変えられない。",
      "code": "struct vec2 { double x, y; };\n\nstruct vec2 vec2_add(struct vec2 a, struct vec2 b) {\n    return (struct vec2){ a.x + b.x, a.y + b.y };\n} /* 関数で諦める。演算子は組み込み型専用 */"
    },
    "julia": {
      "status": "yes",
      "note": "演算子は関数で、多重ディスパッチで自分の型への意味を追加するのが標準的な流儀。Unicode 演算子も使え、数値計算の記法はこの表で最も自然な部類。",
      "code": "struct Vector2\n    x::Float64\n    y::Float64\nend\n\nimport Base: +\n+(a::Vector2, b::Vector2) = Vector2(a.x + b.x, a.y + b.y)\n\n# v1 + v2 と書ける"
    },
    "elixir": {
      "status": "no",
      "note": "既存演算子の再定義はできない。一部のカスタム演算子は定義可能だが制限が厳しく、オーバーロードの文化はない。",
      "code": "defmodule Vec2 do\n  defstruct x: 0.0, y: 0.0\n  def add(a, b), do: %Vec2{x: a.x + b.x, y: a.y + b.y}\nend\n# 演算子の再定義はできない (可読性を重視した設計判断)"
    },
    "clojure": {
      "status": "partial",
      "note": "+ は関数なので自分の型用の加算関数を作ることはできるが、+ そのものを型に応じて多重定義する仕組みはない (マルチメソッドで自作はできる)。前置記法なのでそもそも演算子らしく見えない。",
      "code": ";; + はただの関数なので、名前空間で差し替えられる:\n(ns my.vec\n  (:refer-clojure :exclude [+]))\n\n(defn + [& xs] (reduce add-vecs xs))\n;; ただし型ごとに意味を変える多重定義ではなく、\n;; やっていることは関数の差し替え"
    },
    "dart": {
      "status": "yes",
      "note": "operator + などをメソッドとして定義できる。Kotlin に近い方式で、定義できる演算子の種類は固定。",
      "code": "class Vec2 {\n  final double x, y;\n  Vec2(this.x, this.y);\n  Vec2 operator +(Vec2 o) => Vec2(x + o.x, y + o.y);\n}\n\nfinal c = a + b;"
    },
    "zig": {
      "status": "no",
      "note": "演算子オーバーロードは意図的に排除されている (隠れた制御フローを嫌う設計)。add() のような関数呼び出しになる。",
      "code": "fn add(a: Vec2, b: Vec2) Vec2 {\n    return .{ .x = a.x + b.x, .y = a.y + b.y };\n}\n// 演算子オーバーロードは意図的にない。\n// 「隠れた挙動を持たない」が Zig の設計思想"
    },
    "idris": {
      "status": "yes",
      "note": "演算子は関数で、インターフェース (型クラス相当) によるオーバーロードができる。独自記法の定義力は高い。",
      "code": "data Vec2 = MkVec2 Double Double\n\n-- 演算子はただの関数なので自由に定義できる:\ninfixl 8 +^\n(+^) : Vec2 -> Vec2 -> Vec2\nMkVec2 x1 y1 +^ MkVec2 x2 y2 = MkVec2 (x1 + x2) (y1 + y2)\n\n-- Num インターフェースを実装すれば素の + も使える"
    },
    "agda": {
      "status": "yes",
      "note": "mixfix 記法でほぼ任意の構文を定義でき、演算子の自由度はこの表で最強。証明の可読性のために記法を凝る文化がある。",
      "code": "-- 演算子はただの関数名なので自由に定義できる:\n_+v_ : Vec2 → Vec2 → Vec2\n(vec2 x1 y1) +v (vec2 x2 y2) = vec2 (x1 + x2) (y1 + y2)\n\n-- 任意の Unicode 記号で新しい演算子を作れる"
    },
    "lean": {
      "status": "yes",
      "note": "型クラス (HAdd など) による多重化と、notation による自由な記法定義ができる。数学ライブラリの自然な記法はこれで実現されている。",
      "code": "structure Vec2 where\n  x : Float\n  y : Float\n\ninstance : Add Vec2 where\n  add a b := ⟨a.x + b.x, a.y + b.y⟩\n\n#eval Vec2.mk 1 2 + Vec2.mk 3 4 -- a + b が書ける"
    }
  }
});

EXPRESSIONS.push({
  "id": "ownership",
  "title": "コンパイル時の所有権・借用チェック",
  "subtitle": "二重解放・use-after-free・データ競合をコンパイル時に防ぐ",
  "description": "メモリやリソースの「持ち主」と「貸し出し」を型システムで追跡し、解放忘れ・二重解放・ dangling pointer・データ競合をコンパイルエラーにする仕組み。Rust の所有権システムが唯一無二の本実装。なお GC 言語はメモリ安全ではあるが、それは実行時の回収であって借用チェックではない (データ競合は防げない)。また Elixir や Clojure のように「全て immutable にして共有を捨てる」ことで別解を取る言語もある。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "JS エンジン任せの GC で、所有権や借用の概念はない。SharedArrayBuffer を使うとデータ競合は普通に起こせる。",
      "code": "function process(buf: Uint8Array) {\n  use(buf);\n  use(buf); // 何回でも使える。二重解放の概念は GC が吸収\n}\n// データ競合は起きうる: 共有バッファにロックなしで触れる\n// 「誰がいつまで使うか」は型に現れない"
    },
    "rust": {
      "status": "yes",
      "note": "言語の存在意義そのもの。所有権・借用・ライフタイムをコンパイル時に検査し、GC なしで use-after-free・二重解放・データ競合を防ぐ。&mut の排他性がデータ競合防止の鍵。",
      "code": "let v = vec![1, 2, 3];\nlet r = &v;      // 借用 (読み取り)\n\n// let m = &mut v;  // コンパイルエラー:\n                    // 読み取り借用がある間は可変借用できない\n\nprintln!(\"{r:?}\");\ndrop(v);\n// println!(\"{r:?}\");  // コンパイルエラー:\n                        // 所有者が死んだ後の dangling"
    },
    "go": {
      "status": "no",
      "note": "GC なのでメモリ解放の問題は起きないが、データ競合は普通に起きる。検出はランタイムの race detector (実行時検査) で、コンパイル時の所有権機構はない。",
      "code": "func process() {\n    buf := make([]byte, 1024)\n    go write(buf) // ロックなしで共有できてしまう\n    go read(buf)  // データ競合は実行時検出器 (-race) 頼み\n}\n// 解放は GC。二重解放はないが競合は防げない"
    },
    "csharp": {
      "status": "no",
      "note": "GC 言語。参照の生存期間を型で追う機構はない (unsafe コードや span の ref safety に一部制約はあるが本質的な所有権システムではない)。",
      "code": "// GC 言語なので二重解放は起きないが、\n// 共有データへの同時アクセスは自由に書ける:\nvar list = new List<int>();\nParallel.For(0, 10, _ => list.Add(1)); // 競合する\n// 防ぐには lock や concurrent コレクションを自発的に"
    },
    "cpp": {
      "status": "partial",
      "note": "unique_ptr / move セマンティクスで所有権を表す術はあるが、コンパイラは借用を追跡しない。use-after-move や dangling は未定義動作で静かに腐る。borrow checker はない。",
      "code": "std::string a = \"hello\";\nstd::string b = std::move(a); // move はある\n// しかし a は「空だが有効」な状態で残り、使えてしまう。\n// use-after-move は言語的には合法。\n// データ競合は UB だが、コンパイラは防がない"
    },
    "swift": {
      "status": "partial",
      "note": "変数の排他的アクセス (exclusivity) の検査と、Swift 6 の strict concurrency によるコンパイル時データ競合防止はある。consume/borrow の所有権機能も追加されつつあるが、Rust ほど中心的ではない。ARC + GC なしの構成は近い。",
      "code": "// Swift 6 の strict concurrency では、\n// Sendable でない値を別アクターに渡すとコンパイルエラー:\nactor Store {\n    var items: [Int] = []\n}\n// 共有の方向が型システムに乗るのは Rust に次ぐ厳格さ。\n// ただし所有権の move セマンティクスは限定的"
    },
    "java": {
      "status": "no",
      "note": "GC 言語。データ競合は普通に起き、synchronized などは実行時の約束でしかない。",
      "code": "// GC が解放を担うので二重解放はないが、\n// 共有状態の競合は自由に書ける:\nvar list = new ArrayList<Integer>();\nRunnable r = () -> list.add(1);\n// synchronized 等は自発的に。検査は外部ツール頼み"
    },
    "kotlin": {
      "status": "no",
      "note": "GC 言語。JVM と同じ。",
      "code": "// GC 言語。競合防止は synchronized / 並行コレクションの\n// 自発的な利用頼み。型システムは関知しない"
    },
    "scala": {
      "status": "no",
      "note": "GC 言語。JVM と同じ。",
      "code": "// GC 言語。ただし immutable なデータ構造がデフォルトなので\n// 競合の原因そのものが減る設計。型システムの強制はない"
    },
    "moonbit": {
      "status": "no",
      "note": "GC (および WASMGC) ベースで、所有権チェックの機構はない。",
      "code": "// GC 言語で所有権の概念はない"
    },
    "php": {
      "status": "no",
      "note": "参照カウント + GC。共有ミュータブル状態をスレッドで扱う文化自体が薄い (リクエスト単位で状態が捨てられる)。",
      "code": "// リクエスト内は基本的にシングルスレッドなので\n// データ競合は起きない。所有権という概念もない"
    },
    "haskell": {
      "status": "partial",
      "note": "純粋性と immutable なデータ構造により、そもそもデータ競合が起きにくい。線形型 (LinearTypes 拡張) で所有権的な検査も研究段階ながら存在する。ただし Rust のような実用的な借用チェックではない。",
      "code": "-- GC 言語だが、純粋性によって「そもそも共有可変状態が\n-- 書けない」。競合は発生しない。所有権とは別の解決。\n-- 線形型拡張を使えばリソースの消費は型で制御できる"
    },
    "fsharp": {
      "status": "no",
      "note": "GC 言語。所有権の検査機構はない。",
      "code": "// GC 言語。immutable デフォルトなので実害は少ないが、\n// mutable な共有に対する型レベルの強制はない"
    },
    "ocaml": {
      "status": "no",
      "note": "GC 言語。データ競合については OCaml 5 のマルチコアで課題になったが、型で防ぐ機構はない。",
      "code": "// GC 言語。OCaml 5 以降は並行ドメインがあるが、\n// 所有権の型検査はない (immutability で実害は少ない)"
    },
    "python": {
      "status": "no",
      "note": "GC + 参照カウント。データ競合は GIL が偶然的に緩和してきたが、free-threaded ビルドでは普通の問題になる。",
      "code": "# 参照カウント + GC。共有は自由:\n# ただし GIL があるためバイトコード単位の競合は起きない\n# (それでも論理的な競合は普通に起きる)"
    },
    "ruby": {
      "status": "no",
      "note": "GC。GVL があるがデータ競合は起きる。",
      "code": "# GC 言語。GVL があるが論理競合は普通に起きる。\n# 型による所有権の強制はない"
    },
    "c": {
      "status": "no",
      "note": "すべて手動。二重解放・use-after-free は C のセキュリティ脆弱性の定番で、コンパイラは何も教えてくれない。",
      "code": "free(p);\nfree(p); // 二重解放: UB。コンパイラは黙っている\n// 所有権はコメントと規約で管理するしかない"
    },
    "julia": {
      "status": "no",
      "note": "GC 言語。スレッド間のデータ競合は起き得て、型システムでは防げない。",
      "code": "# GC 言語で所有権の概念はない。\n# 競合はロック等で自発的に防ぐ"
    },
    "elixir": {
      "status": "partial",
      "note": "別解: データはすべて immutable で、プロセス間で共有メモリを持たないため、データ競合が構造的に存在しない。所有権チェックではなく「共有を捨てる」ことで同じ問題を消している。",
      "code": "# プロセス間でデータはコピーされ、共有可変状態が\n# 存在しない。所有権の問題が発生しない設計。\n# だがそれは所有権検査ではなくアーキテクチャの成果"
    },
    "clojure": {
      "status": "partial",
      "note": "Elixir と同じく別解。永続データ構造が immutable なので、参照を共有しても競合しない。変わる状態は atom/ref の STM 経由に限定される。",
      "code": ";; 永続データ構造 + 参照は atom/ref 経由で、\n;; 「誰でも書き換えられる変数」がない。\n;; 所有権でなく immutability で解決している"
    },
    "dart": {
      "status": "no",
      "note": "GC 言語。isolate 間はメモリを共有しないのでデータ競合は起きにくいが、所有権チェックではない。",
      "code": "// GC 言語。Isolate 間はメモリを共有しないので\n// 競合は起きないが、それは所有権検査ではない"
    },
    "zig": {
      "status": "no",
      "note": "手動メモリ管理で所有権の静的検査はない (二重解放の検出はテスト時のアロケータがやってくれる程度)。実行時の安全性チェックはあるがコンパイル時ではない。",
      "code": "var gpa = std.heap.GeneralPurposeAllocator(.{}){};\nconst ptr = try gpa.allocator().create(u8);\ngpa.allocator().destroy(ptr);\ngpa.allocator().destroy(ptr); // 二重解放は検査されない\n// (Debug ビルドではパニックすることがある)\n// 所有権はプログラマの規約。ただし defer や errdefer で\n// 解放忘れは書きにくい設計"
    },
    "idris": {
      "status": "partial",
      "note": "線形型が言語にあり、リソースを「ちょうど1回使う」ことを型で強制できる。QTT (quantity type theory) ベースなので所有権にかなり近いことが型で書ける。ただし Rust のような実務特化の検査ではない。",
      "code": "-- 線形型 (QTT) で「ちょうど1回使う」を型で強制できる。\n-- 所有権とは発想が違うが、二重使用・使用忘れは防げる。\n-- 実用例はまだ少ない"
    },
    "agda": {
      "status": "no",
      "note": "メモリ管理はランタイム任せで、所有権の検査機構はない。",
      "code": "-- 概念がない (リソース管理は対象外の言語)"
    },
    "lean": {
      "status": "partial",
      "note": "ランタイムは参照カウントで、コンパイラが borrow 推論と reuse (使い回し) 最適化を行う。ユーザーが所有権を書く仕組みではないが、裏側の実装はかなり所有権的。",
      "code": "-- 参照カウントベースで、値が一意 (参照カウント1) なら\n-- 破壊的更新に最適化される。ただしそれは型検査ではなく\n-- ランタイム最適化"
    }
  }
});

EXPRESSIONS.push({
  "id": "zero-cost-abstraction",
  "title": "ゼロコスト抽象化・メモリレイアウト制御",
  "subtitle": "抽象化してもランタイムコストがゼロ。配置も制御できる",
  "description": "抽象化 (ジェネリクス・高階関数・型による分離) を使っても、使わなければコストゼロ・使っても手書きと同等にコンパイルされる性質 (ゼロコスト抽象化) と、struct のフィールド配置・アラインメント・パッキングを制御できる性質。組み込み・高性能計算・FFI で効く。GC 言語はオブジェクトがヒープにポインタ経由で散らばるため、配列内に構造体をインラインで敷き詰めることすら難しい。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "JS エンジンがオブジェクトレイアウトを隠蔽し、配列も実質ダック。抽象化のコストはエンジンの JIT 次第で、制御できない。",
      "code": "// 型は消えて JS になるので「型のコスト」はゼロだが、\n// 抽象化 (クラス・クロージャ) のコストは JS のまま残る。\n// メモリレイアウトの制御はできない"
    },
    "rust": {
      "status": "yes",
      "note": "ゼロコスト抽象化は売り文句そのもの (ジェネリクスは単相化、トレイトオブジェクト以外は静的ディスパッチ)。レイアウトは repr(C) / repr(packed) / repr(align) で制御できる。",
      "code": "#[repr(C)]  // C と同じフィールド配置を保証\nstruct Packet {\n    seq: u32,\n    flags: u8,\n}\n\n// ジェネリックな関数は型ごとに単相化され、\n// 手書きと同じ機械語になる (抽象化のコストゼロ)\nfn sum<T: std::ops::Add<Output = T> + Copy>(a: T, b: T) -> T {\n    a + b\n}"
    },
    "go": {
      "status": "partial",
      "note": "struct は値型でレイアウトはコンパイラが詰めてくれるが、パッキング・アライメントの細かい制御はない (unsafe なら多少)。ジェネリクスは shape 単位の実装で完全な単相化ではなく、インターフェース経由は動的ディスパッチ。",
      "code": "// ゼロコストではない抽象化: interface 経由の呼出は\n// 動的ディスパッチでインライン化されにくい。\n// ただし値型の配列はフラットに配置され、制御もそこそこ:\ntype Point struct{ X, Y float64 }\npoints := make([]Point, 100) // ポインタの配列ではない"
    },
    "csharp": {
      "status": "partial",
      "note": "struct は値型で [StructLayout] による配置制御はある。ジェネリクスは実行時まで共有されるが struct では特殊化される。ただし class が基本でヒープ配置が多く、制御は限定的。",
      "code": "// struct は値型でインライン配置される。\n// Span<T> や ref struct でレイアウト制御も比較的強い:\nvar points = new Point[100]; // struct ならフラット配列\n// ただし interface 経由やボクシングはコストが残る"
    },
    "cpp": {
      "status": "yes",
      "note": "ゼロコスト抽象化の原則は C++ の設計思想そのもの (テンプレートは単相化、inline 展開)。alignas / pragma pack / ビットフィールドでレイアウトも制御できる。",
      "code": "template <typename T>\nT add(T a, T b) { return a + b; }\n// 特殊化されて実行時コストはゼロ。\n// レイアウトも完全に制御できる (alignas, pragma pack)。\n// ゼロコスト抽象化はこの言語の設計原則そのもの"
    },
    "swift": {
      "status": "partial",
      "note": "struct は値型でジェネリクスは特殊化されるが、レイアウトの細かい制御は公開されていない。@frozen や UnsafeRawPointer 系で限定的。",
      "code": "// ジェネリクスは特殊化され、struct は値型で置かれる。\n// ただしプロトコル型経由は existential box のコスト:\nfunc use<T: P>(x: T) {} // 特殊化されてゼロコスト\nfunc use2(x: any P) {}   // ボックス化されてコストあり"
    },
    "java": {
      "status": "no",
      "note": "オブジェクトはすべてヒープでレイアウトは JVM の管轄。配列にオブジェクトを敷き詰められずキャッシュ効率も悪い。Valhalla (値オブジェクト) が長年開発中だが、レイアウト制御までは来ない。",
      "code": "// 型消去ジェネリクス + ボクシングで抽象化にコストが残る:\nList<Integer> xs; // int ではなく Integer (ヒープ+間接参照)\n// Valhalla プロジェクト (値型) が長年開発中だが未リリース"
    },
    "kotlin": {
      "status": "partial",
      "note": "JVM の制約は同じだが、value class (inline class) でボックス化なしの型安全ラッパーが書ける。ただし配列内のインライン配置やレイアウト制御はできない。",
      "code": "// JVM ベースで型消去。inline 関数はゼロコストに近い:\ninline fun measure(block: () -> Unit) {\n    val t = System.nanoTime(); block(); println(System.nanoTime() - t)\n} // ラムダのオブジェクト生成が消える"
    },
    "scala": {
      "status": "partial",
      "note": "opaque type alias はコンパイル時のみ存在し実行時コストゼロの型区別ができる。ただし JVM の制約でレイアウト制御はない。",
      "code": "// JVM ベースで型消去。inline (Scala 3) は強力だが、\n// 実行時のレイアウト制御はない。ボクシングも残る"
    },
    "moonbit": {
      "status": "partial",
      "note": "struct は値型的に配置されるが、パッキングやアライメントの制御はない。",
      "code": "// WASM/ネイティブ両対応を意識した設計で、\n// ジェネリクスは特殊化される。レイアウト制御は限定的"
    },
    "php": {
      "status": "no",
      "note": "すべて zval とハッシュテーブル。レイアウト制御は皆無。",
      "code": "// すべてヒープの zval。レイアウト制御も特殊化もない"
    },
    "haskell": {
      "status": "partial",
      "note": "UNPACK pragma や unboxed 型で一部分布制御はでき、最適化も強力。ただしレイアウトを直接制御する仕組みはなく、デフォルトはポインタだらけ。",
      "code": "-- 最適化は非常に強力 (fusion で中間リストが消える) が、\n-- 保証ではなく GHC の最適化頼み:\nsum (map (*2) [1..1000000])\n-- 中間リストは実際には作られない (fusion)"
    },
    "fsharp": {
      "status": "partial",
      "note": "struct と StructLayout は使える (.NET なので)。ただし言語の中心イディオムは class/参照型。",
      "code": "// .NET ランタイム。struct は値型になるが、\n// ジェネリクスは reified で特殊化は JIT 任せ"
    },
    "ocaml": {
      "status": "no",
      "note": "レイアウトはコンパイラが決める (int はタグつき即値、float array は特別扱いなど)。ユーザーからの制御はない。",
      "code": "(* ボクシングが多く、int ですらタグつき。\n   レイアウト制御はほぼない (浮動小数点の配列のみ特別扱い) *)"
    },
    "python": {
      "status": "no",
      "note": "すべてがヒープオブジェクトでレイアウト制御はない。NumPy が速いのは Python を脱出して C 配列を直接触るから。",
      "code": "# すべてがヒープオブジェクト。抽象化のコストは高い"
    },
    "ruby": {
      "status": "no",
      "note": "すべてオブジェクト。制御なし。",
      "code": "# すべてがヒープオブジェクト"
    },
    "c": {
      "status": "yes",
      "note": "レイアウト制御は完全 (pragma pack, aligned attribute, ビットフィールド、手動パディング)。ゼロコスト抽象化は「抽象化する機能がそもそも薄い」ので自明だが、インライン + マクロでやることはやる。",
      "code": "/* 抽象化がほぼ存在しないので、ある意味コストはゼロ。\n   レイアウトは完全に制御できる: */\nstruct __attribute__((packed)) header {\n    uint8_t type;\n    uint32_t len;\n}; /* バイト単位で制御可能 */"
    },
    "julia": {
      "status": "yes",
      "note": "isbits 型は配列内にインラインで敷き詰められ、関数はすべて型特殊化でコンパイルされる。抽象化のコストがほぼゼロで高性能数値計算が書けるのが売り。ただしフィールドの細かい配置制御は限定的。",
      "code": "# 型が具象なら特殊化されるのがデフォルト設計。\n# 配列はフラットに置かれ、ゼロコストに近い:\nfunction sumsq(xs::Vector{Float64})\n    s = 0.0\n    for x in xs\n        s += x^2 # ボクシングなしで展開される\n    end\n    s\nend"
    },
    "elixir": {
      "status": "no",
      "note": "BEAM VM 上で、レイアウト制御はない。バイナリマッチングでビットレベルの読み書きは得意だが、それはデータ表現であってメモリレイアウトではない。",
      "code": "# BEAM 上で動的。レイアウト制御はない"
    },
    "clojure": {
      "status": "no",
      "note": "JVM でレイアウト制御なし。",
      "code": ";; 動的。プリミティブのボクシングを避けるには\n;; 明示的な型ヒントが必要で、ゼロコストではない"
    },
    "dart": {
      "status": "no",
      "note": "GC 言語でレイアウト制御はない。FFI での struct 表現はあるがヒープオブジェクトの配置制御ではない。",
      "code": "// AOT コンパイルでもレイアウト制御はなく、\n// すべてヒープオブジェクト"
    },
    "zig": {
      "status": "yes",
      "note": "packed struct / extern struct / align() でレイアウトを完全に制御できる。ジェネリクスは comptime による単相化なのでゼロコスト。この用途では最強格のひとつ。",
      "code": "const Packet = packed struct {\n    seq: u32,\n    flags: u4,\n    type_: u4,  // ビット単位で詰め込める\n};\n\ncomptime {\n    // コンパイル時にレイアウトを検証できる\n    @compileLog(@sizeOf(Packet));\n}"
    },
    "idris": {
      "status": "no",
      "note": "レイアウト制御はない。",
      "code": "-- 依存型の表現力が目的で、ゼロコストは目指していない"
    },
    "agda": {
      "status": "no",
      "note": "レイアウト制御はない。",
      "code": "-- 証明が目的で実行性能は設計対象外"
    },
    "lean": {
      "status": "partial",
      "note": "small object は即値で扱われ参照カウントの reuse 最適化もある。ただしユーザーからのレイアウト制御は限定的。",
      "code": "-- 参照カウント + 一意性による破壊的更新で、\n-- 純粋言語としては効率的。ただしレイアウト制御は限定的"
    }
  }
});

EXPRESSIONS.push({
  "id": "integer-overflow",
  "title": "整数オーバーフローの制御・厳密な数値型",
  "subtitle": "i32/u64 の区別と、溢れた時に何が起きるかを選べる",
  "description": "整数型のビット幅・符号を型で厳密に区別し、オーバーフロー時の挙動 (ラップ/パニック/飽和/エラー) を制御できるか。Rust・Zig・Swift はデバッグ時にパニックし、wrapping/saturating/checked の演算子が明示的に分かれている。対照的に Java は黙ってラップし、C の符号ありオーバーフローは未定義動作 (最適化で消されることすらある)。Python や Elixir は任意精度なのでそもそも溢れないが、それは制御とは別の話。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "整数型すらない (number は f64)。安全な整数は 2^53 までで、BigInt は別世界。ビット幅の制御もオーバーフローの概念もない。",
      "code": "const x = 2 ** 53 - 1;\nconsole.log(x + 1 === x + 2); // true でも驚かれない\n// 整数は暗黙に float64。i32/u64 の区別は言語にない。\n// オーバーフローではなく精度劣化が静かに起きる"
    },
    "rust": {
      "status": "yes",
      "note": "i8〜i128/u8〜u128/isize/usize を厳密に区別。デバッグではオーバーフローで panic、リリースではラップ。checked_/wrapping_/saturating_/overflowing_ で挙動を明示できる。",
      "code": "let x: u8 = 255;\n\n// x + 1 はデバッグでは panic、リリースでは 0 にラップ\n\nx.checked_add(1)   // Option<u8>: None\nx.wrapping_add(1)  // 0 (明示的なラップ)\nx.saturating_add(1) // 255 (飽和)"
    },
    "go": {
      "status": "partial",
      "note": "int8〜uint64 の厳密な型はあるが、オーバーフローは黙ってラップする (仕様で定義済み)。検査や制御の仕組みはない。",
      "code": "var x int32 = math.MaxInt32\nx++ // 静かに負に巻き戻る (wrap)。検査する方法はない\n// ただし型の区別 (int32/int64/uint) は明確で、\n// 変換は常に明示的"
    },
    "csharp": {
      "status": "yes",
      "note": "checked/unchecked コンテキストでオーバーフロー時に例外を投げるか選べる (プロジェクト単位でも設定可)。厳密な幅つき整数型も揃っている。",
      "code": "int x = int.MaxValue;\nchecked {\n    x++; // checked ブロック内では OverflowException\n}\n// デフォルトは unchecked (巻き戻る)。\n// checked/unchecked を式・プロジェクト単位で選べる"
    },
    "cpp": {
      "status": "partial",
      "note": "符号なしはラップが定義されているが、符号ありのオーバーフローは未定義動作 (最適化で前提にされる)。ライブラリでの検査は可能だが言語機能としての制御は弱い。",
      "code": "int x = INT_MAX;\nx++; // signed のオーバーフローは未定義動作 (UB)!\n// 最適化で「ありえない」と式ごと消されることすらある。\n// unsigned は定義済みで巻き戻る"
    },
    "swift": {
      "status": "yes",
      "note": "デフォルトでオーバーフローはトラップ (実行時停止)。&+ や &- などの専用演算子で明示的にラップできる。Int/UInt/Int8... と厳密な型も揃う。",
      "code": "var x = Int32.max\n// x += 1  // 実行時トラップ (クラッシュ) で気づける\nx &+= 1     // & つき演算子で明示した時だけ巻き戻る\n// 「溢れたら止める」がデフォルトで安全側"
    },
    "java": {
      "status": "partial",
      "note": "int/long は厳密だが、オーバーフローは黙ってラップ (仕様で定義)。Math.addExact 系で例外にできるが明示的。符号なし型はない。",
      "code": "int x = Integer.MAX_VALUE;\nx++; // 静かに巻き戻る。検査は Math.addExact 等を自発的に:\nint y = Math.addExact(x, 1); // ArithmeticException"
    },
    "kotlin": {
      "status": "partial",
      "note": "JVM と同じく黙ってラップ。UInt などの符号なし型はあるが、オーバーフロー制御は変わらない。",
      "code": "var x = Int.MAX_VALUE\nx++ // Java と同じく静かに巻き戻る"
    },
    "scala": {
      "status": "partial",
      "note": "JVM と同じ。",
      "code": "var x = Int.MaxValue\nx += 1 // JVM と同じく静かに巻き戻る"
    },
    "moonbit": {
      "status": "partial",
      "note": "Int/Int64/UInt など固定幅の型はある。オーバーフロー時の挙動制御は限定的。",
      "code": "// Int は固定幅で、オーバーフローは巻き戻る。\n// 型の区別 (Int/UInt/Int64 等) は明確"
    },
    "php": {
      "status": "no",
      "note": "int は 64bit だが、オーバーフローすると黙って float になる (整数としての厳密さを失う)。制御の仕組みはない。",
      "code": "$x = PHP_INT_MAX;\n$x++;\nvar_dump($x); // float になる! 整数が暗黙に浮動小数点へ\n// 検査ではなく型ごと変わる独特の挙動"
    },
    "haskell": {
      "status": "partial",
      "note": "Int (固定幅、黙ってラップ) と Integer (任意精度) を型で選べるのは良いが、固定幅での制御は少ない。",
      "code": "-- Int (固定幅) は巻き戻るが、Integer は任意精度で\n-- そもそも溢れない:\nx = 2^64 :: Integer -- 何桁でも正確\ny = maxBound + 1 :: Int -- こちらは巻き戻る"
    },
    "fsharp": {
      "status": "partial",
      "note": ".NET の checked 相当として Checked モジュールの演算子がある (open Checked で演算子が例外を投げるようになる)。",
      "code": "let mutable x = System.Int32.MaxValue\nx <- x + 1 // 静かに巻き戻る (checked は opt-in)"
    },
    "ocaml": {
      "status": "partial",
      "note": "int は 63bit 固定で黙ってラップ。Int32/Int64/Nativeint は別型。任意精度はライブラリ。",
      "code": "(* int は 63bit 固定幅で静かに巻き戻る。\n   Zarith ライブラリで任意精度を使うのが定石 *)"
    },
    "python": {
      "status": "partial",
      "note": "int は任意精度なのでオーバーフローしない。ただしそれは「制御」ではなく「問題が消える」ので、ビット幅が必要な低レベル用途には struct や numpy で別世界に行く。",
      "code": "x = 2 ** 100  # 任意精度なので溢れない。正確\n# ただし i32/u64 の「区別」という概念自体がない。\n# numpy 等の固定幅では別世界の挙動になる"
    },
    "ruby": {
      "status": "partial",
      "note": "Python と同じく任意精度に自動昇格する。",
      "code": "x = 2**100 # 任意精度 (Bignum 自動昇格) で溢れない\n# 固定幅の区別は言語にない"
    },
    "c": {
      "status": "partial",
      "note": "unsigned のラップは定義されているが、signed のオーバーフローは未定義動作。-fwrapv で挙動を固定できるが言語機能ではなくコンパイラフラグ。厳密な型はある (stdint.h)。",
      "code": "int x = INT_MAX;\nx++; // signed オーバーフローは UB (C++ と同じ)\n// -fwrapv や unsigned で挙動を制御するのが実務"
    },
    "julia": {
      "status": "partial",
      "note": "Int64 など固定幅で黙ってラップ (定義済み)。Base.Checked モジュールで例外を投げる演算もある。BigInt もある。型は豊富だが制御は opt-in。",
      "code": "x = typemax(Int32)\nx + one(x) # 静かに巻き戻る (パフォーマンス優先の設計)\n# ただし型の区別は明確で、BigInt もある:\ny = big(2)^100 # 正確"
    },
    "elixir": {
      "status": "partial",
      "note": "整数は任意精度なのでオーバーフローしない。ビット幅が必要な場合はバイナリ/ビットストリングの世界。",
      "code": "x = 2 ** 1000 # 任意精度なので溢れない\n# 固定幅の区別は言語にない (binary 内では別)"
    },
    "clojure": {
      "status": "partial",
      "note": "long でも + はオーバーフロー時に例外を投げる (Math.addExact 系)。+' でラップも選べ、BigInt へは自動昇格もある。意外と制御はある方。",
      "code": "(inc Long/MAX_VALUE)\n;; => ArithmeticException (デフォルトで検査される!)\n;; 高速性が必要なら unchecked-inc を明示的に使う。\n;; 任意精度は *N サフィックスや bigint"
    },
    "dart": {
      "status": "partial",
      "note": "int は 64bit でネイティブではラップ。ただし Web にコンパイルすると JS の number になるため挙動が変わる、という罠がある。",
      "code": "// Dart 3 以降の int は 64bit 固定で巻き戻る。\n// (かつては任意精度だった。検査の仕組みはない)"
    },
    "zig": {
      "status": "yes",
      "note": "任意ビット幅の整数型 (i7 など) すら作れる。オーバーフローは安全ビルドで panic、+% などで明示的ラップ、@addWithOverflow で検査。制御はこの表で最も細かい。",
      "code": "const x: u8 = 255;\n\n// x + 1 は Debug/ReleaseSafe で panic\n\nconst y = x +% 1;           // 明示的ラップ -> 0\nconst z = @addWithOverflow(x, 1);  // .{ value, overflow_bit }"
    },
    "idris": {
      "status": "yes",
      "note": "固定幅整数に加えて、「値が範囲内である」ことを型で証明できる (依存型の応用)。静的な排除は重いが原理的には最強。",
      "code": "-- Integer は任意精度で数学通り:\nx : Integer\nx = 2 `pow` 100 -- 正確。溢れるという概念がない\n-- 固定幅が必要なら Bits32 等を明示的に選ぶ"
    },
    "agda": {
      "status": "yes",
      "note": "型レベルで数値の性質を証明に埋め込める。実用性は別として表現力は最上位。",
      "code": "-- Nat は数学の自然数。オーバーフローという概念がない。\n-- 固定幅が必要なら明示的にライブラリの型を使う"
    },
    "lean": {
      "status": "yes",
      "note": "UInt8〜UInt64 の厳密な型と、オーバーフローの定義が明確。さらに証明を伴えば「オーバーフローしないこと」を型で保証できる。",
      "code": "-- Nat は任意精度で数学通り。固定幅は\n-- UInt32 等の明示的な型として存在し、\n-- Fin n や証明つきの演算で精緻にもできる"
    }
  }
});

EXPRESSIONS.push({
  "id": "utility-types",
  "title": "型の写像・ユーティリティ型",
  "subtitle": "既存の型から別の型を計算する (Partial<T>, Pick<T, K> など)",
  "description": "型を引数にとり、型を返す計算。TypeScript のユーティリティ型 (Partial・Pick・Omit・Record) や mapped types / conditional types は、オブジェクト型のフィールドを型レベルで操作できる。構造的なオブジェクト型を持つ言語でないとそもそも対象がなく、ほとんどの言語では「型クラスや派生マクロで生成する」「諦める」のどちらか。依存型言語では型が第一級の値なので、この種の計算はごく普通の関数として書ける。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "この機能の代名詞。mapped types・conditional types・keyof で型レベルの構造変換が書け、ライブラリの型定義の表現力を支えている。",
      "code": "type User = { id: number; name: string; email: string };\n\n// 既存の型から新しい型を計算する\ntype UserDraft = Partial<User>;           // 全部 optional\ntype UserPreview = Pick<User, \"id\" | \"name\">;\ntype UserWithoutEmail = Omit<User, \"email\">;\n\n// 自分でも写像を定義できる\ntype Nullable<T> = {\n  [K in keyof T]: T[K] | null;\n};"
    },
    "rust": {
      "status": "no",
      "note": "型レベルの構造変換はない (フィールドを列挙して型を作り変える仕組みがない)。derive マクロでコード生成はできるが、それは型の写像ではなくマクロによるコード生成。",
      "code": "// Partial<T> のような構造的な型写像はない。\n// 新しい型を手で定義する:\nstruct PartialUser {\n    name: Option<String>,\n    age: Option<u32>, // 全フィールドを手で Option 化\n}\n// derive マクロで生成を自動化するのが実践的な workaround"
    },
    "go": {
      "status": "no",
      "note": "ジェネリクスはあるが、構造体のフィールドを型レベルで写像する機能はない。",
      "code": "// 型を写像する機能はない。手で全部書く:\ntype PartialUser struct {\n    Name *string // ポインタで「省略可能」を表す\n    Age  *int\n}"
    },
    "csharp": {
      "status": "no",
      "note": "ジェネリクスはあっても、型の構造を写像する機能はない。record の with 式は値レベルの話。",
      "code": "// 構造的な型写像はない (union 型はできても\n// 「既存の型の全プロパティをオプション化」は書けない)。\n// リフレクションやソースジェネレータで生成する"
    },
    "cpp": {
      "status": "partial",
      "note": "template メタプログラミングと type traits で型から型を計算することは古くからできる (remove_const など)。ただし構造的なオブジェクトのフィールド写像は、反射がないとできない。C++26 の反射でようやく道が開けたところ。",
      "code": "// メタプログラミングで似たことはできるが、\n// 「型のメンバを走査して写像」はリフレクションがないと困難。\n// C++26 の静的リフレクションで状況が変わる見込み"
    },
    "swift": {
      "status": "no",
      "note": "型の写像はない。macro はコード生成であって型レベルの写像ではない。",
      "code": "// 型を構造的に写像する機能はない。\n// マクロで生成する方向"
    },
    "java": {
      "status": "no",
      "note": "ジェネリクスは use-site の型引数だけで、型を写像する機能はない。",
      "code": "// ない。アノテーションプロセッサで生成する"
    },
    "kotlin": {
      "status": "no",
      "note": "同様にない。",
      "code": "// ない。data class の copy や\n// デフォルト引数がカバーする範囲で済ませる"
    },
    "scala": {
      "status": "partial",
      "note": "Scala 3 の Mirror と型レベルのタプルで、case class のフィールドを型レベルに取り出して計算することはできる (typeclass 派生の土台)。ただし書き味は TypeScript の気軽さとは別次元。",
      "code": "// 直接的な写像機能はないが、マクロや\n// type class derivation で近いことはできる。\n// Mirror を使ったメタプログラミングが Scala 3 の答え"
    },
    "moonbit": {
      "status": "no",
      "note": "ない。",
      "code": "// 構造的な型写像の機能はない"
    },
    "php": {
      "status": "no",
      "note": "ない。ジェネリクスすらランタイムにはない。",
      "code": "// 静的な型システムそのものが薄いので対象外"
    },
    "haskell": {
      "status": "partial",
      "note": "type families で型から型を計算できる。ただしレコードの構造写像は直結せず、Generics/sop ライブラリ経由でかなり込み入った話になる。",
      "code": "-- 型レベルプログラミングで可能ではあるが、\n-- 「レコードの全フィールドを Maybe 化」のような\n-- 写像は generics ライブラリの力技になる。\n-- 実践では全部手で書くか Template Haskell"
    },
    "fsharp": {
      "status": "no",
      "note": "ない。型プロバイダは外部スキーマからの生成であって写像ではない。",
      "code": "// ない。型プロバイダは別方向のメタプログラミング"
    },
    "ocaml": {
      "status": "no",
      "note": "ない。ppx でのコード生成は別レイヤ。",
      "code": "(* ない。PPX deriver で生成する *)"
    },
    "python": {
      "status": "no",
      "note": "typing に mapped types 相当はない。TypedDict など個別の仕組みがあるだけ。",
      "code": "# typing の型は静的専用で、実行時に型を「写像」\n# する文化はない。dataclasses の field 操作等で\n# 似たことはできるが型レベルではない"
    },
    "ruby": {
      "status": "no",
      "note": "ない。",
      "code": "# 型がないので対象外"
    },
    "c": {
      "status": "no",
      "note": "ない。",
      "code": "/* 型レベルの写像という概念がない */"
    },
    "julia": {
      "status": "partial",
      "note": "型は第一級の値なので、型を引数にとり型を返す関数は普通に書ける (型は実行時にも触れる)。ただし構造的なオブジェクトのフィールド写像として使う文化はなく、静的検査もない。",
      "code": "# 型は実行時の値なので、型を計算して作れる!\n# ただし「既存 struct の全フィールドを Union{Nothing,T}化」\n# のような写像はフィールド操作のメタプログラミングになり、\n# イディオムとしては重い"
    },
    "elixir": {
      "status": "no",
      "note": "ない。",
      "code": "# 型がないので対象外"
    },
    "clojure": {
      "status": "no",
      "note": "ない。",
      "code": ";; 型がないので対象外"
    },
    "dart": {
      "status": "no",
      "note": "ない。extension type は既存型のラップであって写像ではない。",
      "code": "// ない。コード生成で対応する文化"
    },
    "zig": {
      "status": "yes",
      "note": "@typeInfo で型の構造を comptime で覗き、@Type で新しい型を構成できる。つまり構造的な型の写像が言語機能として書ける。TypeScript とは流派が違うが、能力としてはかなり高い。",
      "code": "// 全フィールドを optional にする型関数、のようなものが\n// comptime で書ける\nfn Partial(comptime T: type) type {\n    const info = @typeInfo(T).@\"struct\";\n    var fields: [info.fields.len]std.builtin.Type.StructField = undefined;\n    inline for (info.fields, 0..) |f, i| {\n        fields[i] = f;\n        fields[i].type = @Type(.{\n            .optional = .{ .child = f.type },\n        });\n        fields[i].default_value_ptr = &@as(?f.type, null);\n    }\n    return @Type(.{ .@\"struct\" = .{\n        .layout = .auto,\n        .fields = &fields,\n        .decls = &.{},\n        .is_tuple = false,\n    } });\n}"
    },
    "idris": {
      "status": "yes",
      "note": "型は第一級の値なので、型を受けて型を返すのは普通の関数。オブジェクト的な構造の写像も計算として書ける。表現力は TypeScript の上位。",
      "code": "-- 型は第一級の値なので、型を受け取り型を返す\n-- 関数が普通に書ける。「型の写像」は日常:\noptionalRecord : Type -> Type\noptionalRecord t = t -- (実際にはフィールドを走査する)\n-- 依存型言語では型レベル計算は普通のプログラミング"
    },
    "agda": {
      "status": "yes",
      "note": "同じく型が第一級で、型を計算する関数は普通に書ける。",
      "code": "-- 型は第一級なので写像は書ける。\n-- 実用イディオムは研究レベルだが原理的には自由"
    },
    "lean": {
      "status": "yes",
      "note": "型は項なので、型を返す関数は普通のプログラム。マクロ/elab による派生機構も強力。",
      "code": "-- 型は第一級で、マクロ・メタプログラミング層も強力。\n-- 型を写像するプログラムは普通に書ける"
    }
  }
});

EXPRESSIONS.push({
  "id": "template-literal-types",
  "title": "テンプレートリテラル型",
  "subtitle": "パターンに合う文字列だけを型で許す",
  "description": "文字列リテラル型をパターン化し、「#から始まる任意の文字列」「size- プレフィックスつき」のように、構造を持つ文字列だけを許す型。TypeScript 固有の機能で、CSS 値・ルートパス・イベント名など文字列ベースの API を型安全にする。他言語には基本的に存在しないが、依存型言語では「任意の述語で絞った文字列」を型にできるので上位互換と言える。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "この機能の本家かつほぼ唯一の実装。type レベルで文字列のパターンを構成でき、infer による抽出もできる。",
      "code": "type HexColor = `#${string}`;\ntype Size = `${number}px` | `${number}rem`;\n\nconst a: HexColor = \"#ff0000\";  // OK\n// const b: HexColor = \"red\";   // コンパイルエラー\n\n// パターンからの抽出もできる\ntype ExtractSize<T> =\n  T extends `${infer N}px` ? N : never;"
    },
    "rust": {
      "status": "no",
      "note": "ない。文字列の構造を型に入れる術はない。",
      "code": "// 型レベルの文字列パターンはない。\n// 文字列の型への埋め込み自体もできない。\n// enum で代替するのが定石"
    },
    "go": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない。文字列を型に埋め込むことすらできない"
    },
    "csharp": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない。定数か enum で代替する"
    },
    "cpp": {
      "status": "no",
      "note": "ない。固定文字列を型に入れることはできてもパターンではない。",
      "code": "// 概念がない (型レベル文字列は NTTP クラス型で\n// 辛うじて埋め込める程度。パターンではない)"
    },
    "swift": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "java": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "kotlin": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "scala": {
      "status": "no",
      "note": "リテラル型はあるが、文字列の構造パターンを型にする機能はない。",
      "code": "// リテラル型 (\"red\" という型) はあるが、\n// 文字列パターンを型にする発想はない"
    },
    "moonbit": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "php": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "haskell": {
      "status": "no",
      "note": "型レベル Symbol はあるが、その構造をパターンで絞る機能はない。",
      "code": "-- 型レベル文字列 (Symbol) はあるが、\n-- パターンマッチや合成はできない:\n-- type Event = \"user:created\" 的なことは書けない"
    },
    "fsharp": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "ocaml": {
      "status": "no",
      "note": "ない。",
      "code": "(* 概念がない *)"
    },
    "python": {
      "status": "no",
      "note": "Literal 型はあるがパターン化はない。",
      "code": "# Literal[\"red\"] はあるが、パターン (prefix 付き等) は\n# 型にできない"
    },
    "ruby": {
      "status": "no",
      "note": "ない。",
      "code": "# 型がないので対象外"
    },
    "c": {
      "status": "no",
      "note": "ない。",
      "code": "/* 概念がない */"
    },
    "julia": {
      "status": "no",
      "note": "ない。",
      "code": "# 型レベルで値を持てるが、文字列パターンの型という\n# 発想はない"
    },
    "elixir": {
      "status": "no",
      "note": "ない。",
      "code": "# typespec にアトムリテラルは書けるが、\n# パターン合成はできない"
    },
    "clojure": {
      "status": "no",
      "note": "ない。",
      "code": ";; 型がないので対象外。spec で正規表現マッチは書けるが\n;; それは実行時の検査"
    },
    "dart": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "zig": {
      "status": "no",
      "note": "ない。",
      "code": "// comptime で文字列操作はできるが、\n// 文字列パターンを型にする仕組みはない"
    },
    "idris": {
      "status": "yes",
      "note": "依存型なので「述語を満たす文字列」という型が書ける。テンプレートリテラル型より一般で、パターンではなく任意の計算で絞れる。ただし使うには証明が必要で、気軽さは TypeScript に遠く及ばない。",
      "code": "-- 「# で始まる文字列」という型 (述語を型に埋め込む)\ndata IsHex : String -> Type where\n  MkIsHex : IsHex s  -- 実際は先頭が # である証明を要求\n\nHexColor : Type\nHexColor = (s : String ** isHexString s = True)\n\n-- 条件は bool 返す普通の関数で書ける。\n-- TypeScript のパターンより遥かに強力だが、\n-- 値を作るには証明を渡す必要がある"
    },
    "agda": {
      "status": "yes",
      "note": "同じく。任意の述語で文字列を絞った型を作れる。",
      "code": "-- 文字列パターンの型はないが、\n-- 文字列をインデックスに持つ型や、\n-- IsPrefix のような証明つき型で精密に表現できる"
    },
    "lean": {
      "status": "yes",
      "note": "subtype で「述語を満たす文字列」をそのまま型にできる。証明は必要だが、decide 等で自動で済むケースも多い。",
      "code": "def isHexColor (s : String) : Bool :=\n  s.startsWith \"#\"\n\ndef HexColor := { s : String // isHexColor s = true }\n\n-- 使うには証明が必要 (静的に検査される)"
    }
  }
});

EXPRESSIONS.push({
  "id": "structural-typing",
  "title": "ダックタイピング / 構造的部分型",
  "subtitle": "名前ではなく構造で「この型を満たす」とみなす",
  "description": "型の適合を、宣言した名前 ( nominal ) ではなく、持っているメンバや操作の構造で判断する性質。TypeScript の型システムは構造的部分型で、interface の implements 宣言なしに適合する。Go の interface は明示的な実装宣言なしに自動で満たされる。対照的に Rust や Haskell は trait impl / instance を明示する nominal な世界。動的言語のダックタイピングは実行時版で、静的検査があるかは別問題。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "型システム全体が構造的部分型。implements 宣言は単なるチェックの補助で、宣言がなくても構造が合えば適合する。API の柔軟さの源泉。",
      "code": "interface Drawable {\n  draw(): void;\n}\n\n// implements を書いていなくても、構造が合えば適合する\nconst obj = {\n  draw() { console.log(\"draw\"); },\n  extra: 123,\n};\n\nfunction render(d: Drawable) {}\nrender(obj);  // OK (構造的に適合)"
    },
    "rust": {
      "status": "no",
      "note": "nominal。trait は impl を明示的に書く必要があり、メソッドが偶然一致していても適合しない。",
      "code": "// 名前的型付け。「フィールドが同じ構造体」は別型。\n// ただしトレイト境界でダックタイピング的な抽象はできる:\nfn use_iter(x: impl Iterator<Item = i32>) {}\n// 「このメソッドを持つものなら何でも」は書けるが、\n// 型同士の代入互換はない"
    },
    "go": {
      "status": "yes",
      "note": "interface は構造的。implements の宣言なしに、メソッド集合を満たせば自動で適合する (静的に検査される点で TypeScript と同じ側)。",
      "code": "type Stringer interface {\n    String() string\n}\n\n// 宣言不要。String() メソッドを持てば自動で適合\ntype User struct{ Name string }\n\nfunc (u User) String() string { return u.Name }\n\nvar s Stringer = User{\"taro\"}  // OK"
    },
    "csharp": {
      "status": "no",
      "note": "nominal。interface は class 宣言で明示する必要がある。",
      "code": "// 名前的型付け。構造的に同じ class は別型として弾かれる:\nclass Point { public int X, Y; }\nclass Vec   { public int X, Y; }\nPoint p = new Vec(); // エラー。構造が同じでも別物"
    },
    "cpp": {
      "status": "partial",
      "note": "テンプレートはコンパイル時のダックタイピングで、コンセプト (C++20) で構造的に制約できる。ただしこれは部分型の仕組みではなく、テンプレートの実引数の話。",
      "code": "// 名前的型付けだが、テンプレートは構造的に振る舞う:\ntemplate <typename T>\nvoid draw(const T& x) { x.render(); }\n// render() を持つ任意の型で instantiate できる。\n// ダックタイピングは「テンプレートの中」に閉じている"
    },
    "swift": {
      "status": "no",
      "note": "nominal。protocol 適合は明示的に宣言する (extension で後から足せるのは構造的寄りだが、宣言は必要)。",
      "code": "// 名前的型付け。プロトコルへの適合は明示宣言が必要:\nstruct Duck { func quack() {} }\n// protocol Quackable に「勝手に適合」はしない。\n// extension で後から適合を宣言することはできる"
    },
    "java": {
      "status": "no",
      "note": "nominal。",
      "code": "// 名前的型付け。interface の実装は明示宣言が必要。\n// 構造的な代入互換は一切ない"
    },
    "kotlin": {
      "status": "no",
      "note": "nominal。",
      "code": "// 名前的型付け。interface 実装は明示"
    },
    "scala": {
      "status": "no",
      "note": "nominal (Scala 3 の structural type は selectDynamic リフレクション的で別物)。",
      "code": "// 名前的型付けが基本。構造的部分型\n// (structural refinement) は reflect.Selectable で\n// 限定的に再現できるが主流ではない"
    },
    "moonbit": {
      "status": "no",
      "note": "trait の impl は明示的に書く。",
      "code": "// 名前的型付け。トレイト実装は明示"
    },
    "php": {
      "status": "partial",
      "note": "型宣言は nominal だが、そもそも型を書かなければ実行時のダックタイピングになる (静的検査はない)。",
      "code": "// メソッドの有無で動くので実行時はダックタイピング。\n// ただし型宣言で要求できるのは名前つき interface のみ:\nfunction quack($duck) {\n    $duck->quack(); // 呼べるかどうかは実行時まで不明\n}"
    },
    "haskell": {
      "status": "no",
      "note": "nominal。型クラスの instance は明示的に宣言する。",
      "code": "-- 名前的型付け。ただし型クラスで\n-- 「この操作を持つ型」への抽象は書ける:\n-- render :: Renderable a => a -> IO ()\n-- インスタンス宣言は必要だが、後から付けられる"
    },
    "fsharp": {
      "status": "partial",
      "note": "インターフェースは nominal。ただし statically resolved type parameters (SRTP) は「このメンバを持つ型」という制約をコンパイル時に課せる、構造的な仕組み (対象は限定的で書き味も重い)。",
      "code": "// 基本は名前的だが、SRTP (静的解決型パラメータ) という\n// 構造的なダックタイピング機構がある:\nlet inline length x = (^a : (member Length : int) x)\n// 「Length メンバを持つ型なら何でも」が書ける稀有な例"
    },
    "ocaml": {
      "status": "partial",
      "note": "オブジェクト型は構造的で、「このメソッドを持つ型」をそのまま書ける (型注釈に現れる)。ただし OCaml でオブジェクトを使う文化は薄く、実質的には活用されない。",
      "code": "(* オブジェクトは構造的型付け! *)\nlet print_x o = o#x\n(* val print_x : <x : 'a; ..> -> 'a\n   「x メソッドを持つ任意のオブジェクト」を型が表す。\n   ただしオブジェクト機能自体はあまり使われない *)"
    },
    "python": {
      "status": "yes",
      "note": "実行時はダックタイピングが文化そのもの。typing.Protocol で静的な構造的部分型も書ける (mypy/pyright が検査)。",
      "code": "from typing import Protocol\n\nclass Drawable(Protocol):\n    def draw(self) -> None: ...\n\n# 継承していなくても、構造が合えば適合\nclass Circle:\n    def draw(self) -> None: ...\n\ndef render(d: Drawable) -> None: ...\nrender(Circle())  # 型チェッカ上 OK"
    },
    "ruby": {
      "status": "partial",
      "note": "ダックタイピングは Ruby の哲学そのもの (quacks like a duck)。ただし静的な検査はなく、実行時にメソッドがあればいいだけ。構造的部分「型」とは言えない。",
      "code": "# ダックタイピングは言語文化の中心:\ndef render(x)\n  x.draw # draw を持っていれば何でもよい\nend\n# 型がないので検査はないが、構造の思想そのもの"
    },
    "c": {
      "status": "no",
      "note": "ない。",
      "code": "/* 構造体は名前的。構造的互換はない */"
    },
    "julia": {
      "status": "yes",
      "note": "インターフェース宣言がなく、多重ディスパッチで「必要な関数が定義されていれば動く」世界。formal な interface 適合の概念がないので、事実上のダックタイピング。ただし静的検査はない。",
      "code": "# 抽象型は名前的だが、実際のプログラミングは\n# 完全にダックタイピング文化:\nfunction area(x)\n    x.w * x.h  # w と h を持つものなら動く\nend\n# 多重ディスパッチの制約もフィールドではなく型で書く"
    },
    "elixir": {
      "status": "partial",
      "note": "protocol は明示的な実装が必要だが、実際のコードはパターンマッチで構造的に分岐するのでダックタイピング的。静的検査はない。",
      "code": "# struct の名前は名前的だが、map としての\n# フィールドアクセスは構造的。プロトコルは名前的"
    },
    "clojure": {
      "status": "partial",
      "note": "マップはすべて同じ構造でキーアクセスなので、事実上のダックタイピング。protocol は nominal 寄り。静的検査はない。",
      "code": ";; すべてが動的で構造的。map はキーでアクセスするだけ:\n(defn area [{:keys [w h]}] (* w h))\n;; 「w と h を持つもの」なら何でも動く"
    },
    "dart": {
      "status": "no",
      "note": "nominal。",
      "code": "// 名前的型付け。interface 実装は明示\n// (暗黙 interface という機能はあるが、implements 宣言は必要)"
    },
    "zig": {
      "status": "partial",
      "note": "anytype や comptime な型検査で、コンパイル時のダックタイピングが書ける (std.Random などは事実上それ)。ただし部分型の仕組みではない。",
      "code": "// 名前的だが、comptime なジェネリクス内は構造的:\nfn maxLen(x: anytype) usize {\n    return x.len; // len を持つものなら何でも通る\n}\n// anytype がダックタイピングの役割"
    },
    "idris": {
      "status": "no",
      "note": "interface (型クラス相当) の実装は明示的。",
      "code": "-- 名前的型付け。インターフェース実装は宣言が必要"
    },
    "agda": {
      "status": "no",
      "note": "instance は明示的 (instance argument は自動解決されるが登録は必要)。",
      "code": "-- 名前的型付け"
    },
    "lean": {
      "status": "no",
      "note": "typeclass instance は明示的に登録する。",
      "code": "-- 名前的型付け。インスタンスは宣言が必要だが\n-- 型クラス推論が強力"
    }
  }
});

EXPRESSIONS.push({
  "id": "multithreading",
  "title": "マルチスレッド",
  "subtitle": "共有メモリの並行処理を安全に書けるか",
  "description": "スレッドによる並行処理の書きやすさと安全性。観点は「スレッドを作れるか」ではなく (どの言語でもだいたい作れる)、データ競合やデッドロックをどれだけ言語が防いでくれるか。Rust は借用チェックでデータ競合をコンパイル時に排除し、Go は goroutine + channel で軽量スレッドを中核に据え、Swift 6 は strict concurrency でコンパイル時検査に踏み込んだ。Python/Ruby は GIL/GVL により CPU バウンドな並列が実質効かないのが長年の弱点。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "Web Workers / worker_threads + SharedArrayBuffer はあるが、基本はシングルスレッドのイベントループ。SharedArrayBuffer を使うとデータ競合は普通に起こせ、型も守ってくれない。",
      "code": "// シングルスレッドのイベントループが基本。\n// worker_threads で共有メモリは可能だが、\n// 競合への言語的な保護はない:\nconst worker = new Worker(\"./w.js\", {\n  workerData: sharedBuffer // SharedArrayBuffer は素通し\n});"
    },
    "rust": {
      "status": "yes",
      "note": "「恐れずに並行処理」は売り文句。Send/Sync トレイトでスレッド間で送っていい型をコンパイル時に区別し、データ競合は構文的に書けない。std::thread、チャネル、rayon など。",
      "code": "use std::thread;\n\nlet data = vec![1, 2, 3];\nlet handle = thread::spawn(move || {\n    // move により所有権がスレッドに移る。\n    // 元スレッドからはもう触れないので競合しない\n    data.iter().sum::<i32>()\n});\n\n// データ競合はコンパイルエラーになる。\n// 書こうとしても Send/Sync を満たさなければ弾かれる"
    },
    "go": {
      "status": "yes",
      "note": "goroutine は言語の中核で、channel による通信がイディオム。ただしデータ競合自体は防げず、共有変数の保護はプログラマの責任 (検出は実行時の race detector)。書きやすさはトップだが安全性は自分で守る。",
      "code": "ch := make(chan int)\n\ngo func() {\n    ch <- compute()  // goroutine は軽量スレッド\n}()\n\nresult := <-ch  // channel で受け渡し"
    },
    "csharp": {
      "status": "yes",
      "note": "Thread/ThreadPool/Task/Parallel/async の層が成熟している。lock 構文や concurrent コレクションもあるが、データ競合の静的防止はない。",
      "code": "// Thread/Task/Parallel は充実しているが、\n// 競合の検査はない。lock は自発的に:\nlock (sync) {\n    counter++;\n}\n// 付け忘れてもコンパイルは通る"
    },
    "cpp": {
      "status": "partial",
      "note": "std::thread、atomic、mutex は揃っていて強力だが、データ競合は未定義動作で静かに腐る。防止はすべてプログラマの規律。",
      "code": "#include <thread>\nstd::thread t([]{ /* ... */ });\nt.join();\n// 仕組みはあるが競合は UB で検査されない。\n// mutex は自発的に (TSan は実行時検査)"
    },
    "swift": {
      "status": "yes",
      "note": "Swift 6 の strict concurrency で Sendable チェックと actor 分離がコンパイル時に強制され、データ競合を型で防ぐ方向に大きく踏み込んだ。async/await と actor が中心。",
      "code": "// Swift 6 の strict concurrency では、\n// アクター境界をまたぐ非 Sendable な共有はコンパイルエラー:\nactor Counter {\n    var value = 0\n    func inc() { value += 1 } // アクター内は安全に隔離\n}\n// データ競合をコンパイル時に防ぐ数少ない言語"
    },
    "java": {
      "status": "yes",
      "note": "スレッドは初期から中核で、java.util.concurrent は成熟。virtual threads (21〜) で軽量スレッド化もした。データ競合の静的防止はない。",
      "code": "// Thread/synchronized は古くからあるが、\n// 競合の検査はない。synchronized や concurrent\n// コレクションは自発的に:\nsynchronized (lock) {\n    counter++;\n}"
    },
    "kotlin": {
      "status": "yes",
      "note": "coroutine はスレッドをまたいで動き、構造化された並行処理が書ける。データ競合の静的防止はないが、shared flow などイディオムは整っている。",
      "code": "// JVM の仕組み + コルーチン。競合の型検査はないが、\n// StateFlow 等、安全な抽象は充実している"
    },
    "scala": {
      "status": "partial",
      "note": "JVM のスレッドに乗るが、Future は可変共有を前提にしがち。cats-effect 等で安全な方向に持っていくのが実務。",
      "code": "// JVM ベース。immutable デフォルトのため実害は少ない。\n// cats-effect の IO は参照透過で競合が起きにくい設計"
    },
    "moonbit": {
      "status": "partial",
      "note": "async/await ベースの並行処理はあるが、OS スレッドの直接制御はバックエンド (WASM か native か) に依存する。",
      "code": "// 共有メモリのスレッドというより、\n// async タスクの方向の言語 (詳細は発展途上)"
    },
    "php": {
      "status": "no",
      "note": "スレッドは標準ではなく (parallel 拡張はある)、基本はリクエストごとに独立したプロセスモデル。",
      "code": "// リクエスト内はシングルスレッドの共有無しモデル。\n// マルチスレッドという概念自体がない"
    },
    "haskell": {
      "status": "yes",
      "note": "軽量グリーンスレッドと STM (ソフトウェアトランザクショナルメモリ) が言語レベルであり、純粋性のおかげで競合も起きにくい。並行処理はむしろ得意分野。",
      "code": "-- GHC ランタイムはマルチコア対応で、\n-- IORef の競合はありうるが MVar/STM という優れた解がある:\ncounter <- atomically $ do\n  v <- readTVar var\n  writeTVar var (v + 1)\n  return v\n-- STM はトランザクショナルで競合しない"
    },
    "fsharp": {
      "status": "yes",
      "note": ".NET の基盤に乗る。async ワークフローとエージェント (MailboxProcessor) もある。",
      "code": "// .NET の仕組みを使う。immutable デフォルトなので\n// 実害は少ないが、型による競合防止はない"
    },
    "ocaml": {
      "status": "partial",
      "note": "OCaml 5 (2022) でやっとマルチコア (domains) が来た。使えるがエコシステムはまだ発展途上。",
      "code": "(* OCaml 5 で並行ドメインが入ったが、\n   共有メモリの安全性は気をつけて書く必要がある。\n   不変データ中心の文化が助けになる *)"
    },
    "python": {
      "status": "partial",
      "note": "GIL により CPU バウンドは並列にならないのが長年の弱点。free-threaded ビルド (3.13〜) で改善しつつあるが、拡張モジュールの対応はまだ発展途上。I/O なら asyncio や thread で済む。",
      "code": "# GIL のためスレッドは並列に Python を実行しない。\n# 共有は自由だが速度上の意味は薄い (I/O 待ちのみ)。\n# no-GIL ビルド (3.13〜) では競合は普通に起きる"
    },
    "ruby": {
      "status": "partial",
      "note": "GVL があり CPU バウンドは並列にならない。I/O 待ちの並行には使える。",
      "code": "# GVL があるので並列実行されない。\n# Ractor は共有を制限する設計だが実用度は限定的"
    },
    "c": {
      "status": "partial",
      "note": "pthread でなんでもできるが、なにも守ってくれない。データ競合は未定義動作。",
      "code": "#include <pthread.h>\n/* 仕組みはあるが保護はゼロ。mutex は手動: */\npthread_mutex_lock(&m);\ncounter++;\npthread_mutex_unlock(&m);\n/* 付け忘れは誰も教えてくれない */"
    },
    "julia": {
      "status": "yes",
      "note": "マルチスレッドは組み込みで、@threads マクロで並列ループが手軽。タスクはスレッド間を migrate できる。ただしデータ競合は防げない。",
      "code": "# Threads.@threads で並列化は手軽:\nThreads.@threads for i in 1:100\n    results[i] = compute(i) # 各 i が独立なら安全\nend\n# ただし共有への競合検査はない"
    },
    "elixir": {
      "status": "yes",
      "note": "BEAM の軽量プロセス (実態はグリーンスレッド的な共有なし並行) を数十万単位で作れる。共有メモリがないのでデータ競合が構造的に存在しない。並行処理はこの言語の存在意義。",
      "code": "# 共有メモリが存在しないのでデータ競合は起きない。\n# プロセス間はメッセージパッシングのみ:\nEnum.each(1..100, fn i ->\n  Task.start(fn -> compute(i) end)\nend)\n# 「競合しない書き方しか書けない」設計"
    },
    "clojure": {
      "status": "yes",
      "note": "JVM スレッド + immutable データ構造で競合が起きにくく、atom/ref/agent の STM と core.async もある。並行処理は設計の中心テーマ。",
      "code": ";; 永続データ構造 + 状態は atom/ref/agent 経由で、\n;; 競合しにくい設計。STM まである:\n(dosync (alter counter inc))\n;; ただし Java の可変オブジェクトを共有すれば競合は起きる"
    },
    "dart": {
      "status": "partial",
      "note": "isolate モデルでスレッド間の共有メモリがない (メモリを共有しないので競合もない)。並列はできるが、共有メモリのマルチスレッドではない。",
      "code": "// Isolate 間はメモリを共有しない (メッセージのみ)。\n// 競合は設計上起きない:\nawait Isolate.spawn(worker, message);\n// 共有メモリスレッドはない"
    },
    "zig": {
      "status": "partial",
      "note": "std.Thread は素直に使えるが、安全性はすべてプログラマの責任。データ競合は未定義動作。",
      "code": "const t = try std.Thread.spawn(.{}, work, .{});\nt.join();\n// 仕組みはあるが保護はない。\n// ただし意図的に「見えない制御を入れない」設計"
    },
    "idris": {
      "status": "no",
      "note": "並行処理の仕組みはバックエンド任せで、言語機能としての売りはない。",
      "code": "-- マルチスレッドの言語組み込みサポートは実質ない"
    },
    "agda": {
      "status": "no",
      "note": "ない。",
      "code": "-- 対象外"
    },
    "lean": {
      "status": "partial",
      "note": "ランタイムにタスクとスレッドプールがあり、IO で並行処理は書ける。ただし中心機能ではない。",
      "code": "-- Task でスレッドに逃がせるが、\n-- 安全性の体系はなく実用例も少ない"
    }
  }
});

EXPRESSIONS.push({
  "id": "multiprocess",
  "title": "マルチプロセス",
  "subtitle": "複数プロセスの生成とプロセス間通信",
  "description": "プロセスを生成し、メッセージやパイプで連携する仕組み。スレッドと違いメモリを共有しないので安全性は上がるが、通信コストは増える。Elixir/Erlang は分散ノード間でプロセスがそのまま通信でき、Julia は分散計算を標準ライブラリに持ち、Python は multiprocessing が標準。シェルの仕事をするなら誰でも子プロセスは作れるが、通信基盤の厚みが違う。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "Node なら child_process.spawn や cluster でプロセスを扱える。ただしプロセス間通信は自前 (stdio の pipe や IPC チャネル)。",
      "code": "import { fork } from \"node:child_process\";\nconst child = fork(\"./worker.js\");\nchild.send({ task: 1 });\nchild.on(\"message\", (r) => console.log(r));\n// IPC はメッセージベースで素直"
    },
    "rust": {
      "status": "partial",
      "note": "std::process で子プロセスの生成・stdio のパイプはできる。それ以上の IPC は自前 (crate 頼み)。",
      "code": "use std::process::Command;\nlet out = Command::new(\"./worker\")\n    .arg(\"--json\")\n    .output()?; // 子プロセスの生成は簡単\n// IPC は自前で (stdin/stdout or ソケット)"
    },
    "go": {
      "status": "partial",
      "note": "os/exec で子プロセスと pipe は素直に書ける。分散通信は自前。",
      "code": "cmd := exec.Command(\"./worker\")\nout, err := cmd.Output()\n// 生成は簡単。RPC パッケージ (net/rpc) も標準にある"
    },
    "csharp": {
      "status": "partial",
      "note": "Process クラスで子プロセス管理はできる。IPC は名前つきパイプ等を別途。",
      "code": "var proc = Process.Start(\"./worker\");\n// 生成は簡単。IPC はパイプか gRPC 等"
    },
    "cpp": {
      "status": "partial",
      "note": "fork/exec や popen は OS 直結で書けるが、言語としてのプロセス抽象は薄い (std::process は存在しない)。",
      "code": "// 標準にプロセス生成すらない (OS 依存)。\n// fork/exec か Boost.Process を使う:\nint pid = fork();\nif (pid == 0) {\n    execl(\"./worker\", \"worker\", (char*)nullptr);\n    _exit(1); // exec 失敗時\n}"
    },
    "swift": {
      "status": "partial",
      "note": "Process (旧NSTask) に加えて、Swift 6.4 で Subprocess 1.0 の安定な API が来た。",
      "code": "let proc = Process()\nproc.executableURL = URL(filePath: \"./worker\")\ntry proc.run()\n// Foundation 経由で素直に書ける"
    },
    "java": {
      "status": "partial",
      "note": "ProcessBuilder で子プロセス。IPC は自前。",
      "code": "Process proc = new ProcessBuilder(\"./worker\").start();\n// 生成は簡単だが、IPC は標準的な枠組みがない"
    },
    "kotlin": {
      "status": "partial",
      "note": "JVM と同じ。",
      "code": "// Java と同じ ProcessBuilder"
    },
    "scala": {
      "status": "partial",
      "note": "JVM と同じ。Akka はアクター分散だったがライセンス問題で凋落。",
      "code": "// JVM の ProcessBuilder。\n// Akka (現 Pekko) はプロセスを超えた actor 分散"
    },
    "moonbit": {
      "status": "no",
      "note": "バックエンド依存で、マルチプロセスの標準的な機能はない。",
      "code": "// マルチプロセスの標準的な枠組みはない"
    },
    "php": {
      "status": "partial",
      "note": "pcntl_fork はある (Unix のみ) が、基本は Web サーバーがプロセスを管理するモデルで、自分でプロセスを束ねる文化は薄い。",
      "code": "// そもそもPHPの実行モデルが「リクエストごとに\n// プロセス/スレッドが独立」のマルチプロセス。\n// pcntl_fork もあるが Web 文脈では使わない"
    },
    "haskell": {
      "status": "partial",
      "note": "process ライブラリで子プロセスは扱える。Cloud Haskell (分散) はあるが主流ではない。",
      "code": "-- System.Process で生成できる。\n-- distributed-process という Erlang 風の\n-- 分散ライブラリもあるがニッチ"
    },
    "fsharp": {
      "status": "partial",
      "note": ".NET と同じ。",
      "code": "// .NET の Process。MailboxProcessor は\n// プロセス内 actor で、分散は Akka.NET 等"
    },
    "ocaml": {
      "status": "partial",
      "note": "Unix モジュールで fork/exec/pipe は素朴に書ける (Unix のみ)。",
      "code": "(* Unix モジュールで fork/exec はできる。\n   分散の枠組みはない *)"
    },
    "python": {
      "status": "yes",
      "note": "multiprocessing が標準ライブラリで、プロセスプール・共有メモリ・キューでの IPC までカバーする。GIL を逃れる手段としても実戦的で、プロセスを束ねる文化がある。",
      "code": "from multiprocessing import Pool, Queue\n\ndef worker(x):\n    return x * x\n\nif __name__ == \"__main__\":\n    # プロセスプールで並列実行\n    with Pool(4) as pool:\n        print(pool.map(worker, range(10)))\n\n    # Queue でプロセス間通信もできる"
    },
    "ruby": {
      "status": "yes",
      "note": "fork が素直に使え、Process モジュールと IPC (pipe/socket) も整理されている。GVL を避ける手段として puma や unicorn のワーカープロセスモデルは定番で、文化がある。",
      "code": "pid = Process.spawn(\"./worker\")\n# fork も素直に使える Unix 系言語。\n# ワーカーは Sidekiq/Resque 文化 (プロセスモデル)"
    },
    "c": {
      "status": "yes",
      "note": "fork/exec/pipe/socket の本家で、OS の機能を直接すべて使える。便利さはないが、できることの自由度は最高。",
      "code": "pid_t pid = fork();\nif (pid == 0) {\n    execl(\"./worker\", \"worker\", NULL);\n}\n/* 本家。pipe/shared memory も素直に使える */"
    },
    "julia": {
      "status": "yes",
      "note": "Distributed 標準ライブラリで複数プロセス (複数マシンでも) にまたがる並列計算が書ける。プロセス間の関数呼び出しやフェッチが高水準。科学計算ではこれが売り。",
      "code": "using Distributed\naddprocs(4)  # ワーカープロセスを4つ起動\n\n# 全ワーカーに配って並列計算\nresult = @distributed (+) for i in 1:100\n    heavy_compute(i)\nend"
    },
    "elixir": {
      "status": "yes",
      "note": "BEAM のプロセスは軽量で分散対応。ノード (別マシンの BEAM インスタンス) 間でプロセスがそのままメッセージを送り合える。分散システムを言語レベルで書けるのは唯一無二。",
      "code": "# ノード間でプロセスにメッセージを送れる\n# (別マシンの BEAM ノードでも同じ構文)\nsend({:worker, :\"node1@host\"}, {:ping, self()})\n\nreceive do\n  {:pong, from} -> IO.inspect(from)\nend"
    },
    "clojure": {
      "status": "partial",
      "note": "JVM のプロセス起動はできるが、マルチプロセスのイディオムは薄い (並行はスレッドと core.async)。",
      "code": ";; Java の ProcessBuilder 経由"
    },
    "dart": {
      "status": "partial",
      "note": "Process.run で子プロセスは起こせる。Isolate はプロセスではない。",
      "code": "// Isolate はプロセスではないが、\n// メモリを共有しない並行単位として近い役割。\n// OS プロセスは Process.run"
    },
    "zig": {
      "status": "partial",
      "note": "std.process で子プロセスと pipe は扱える。IPC の高水準な仕組みはない。",
      "code": "// std.process.Child で生成はできる。\n// IPC は自前"
    },
    "idris": {
      "status": "no",
      "note": "並行・分散の言語機能はない。",
      "code": "-- 対象外"
    },
    "agda": {
      "status": "no",
      "note": "ない。",
      "code": "-- 対象外"
    },
    "lean": {
      "status": "no",
      "note": "ない。",
      "code": "-- IO.Process で子プロセスは作れるが、\n-- 分散の枠組みはない"
    }
  }
});

EXPRESSIONS.push({
  "id": "compile-time-eval",
  "title": "コンパイル時評価",
  "subtitle": "コンパイル時にプログラムを実行し、結果をコードや定数にする",
  "description": "コンパイル時に言語のコードを実行する能力。constexpr/comptime のような定数評価から、マクロによるコード生成、型の計算まで幅広い。Zig の comptime は「実行時と同じ言語がそのままコンパイル時に走る」設計で、C++ の constexpr/consteval は年々強化され、Lisp 系 (Clojure・Elixir) のマクロは言語そのものがコンパイル時に動く。TypeScript は型レベルの計算はチューリング完全だが、値レベルのコンパイル時評価はない。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "値レベルのコンパイル時評価はない (as const は型の話で評価ではない)。型レベルの計算は強力だが、実行結果を値として埋め込むことはできない。",
      "code": "// 型レベルではチューリング完全な計算ができるが、\n// 値レベルのコンパイル時評価はない:\nconst x = expensive(); // 必ず実行時に走る\n// const enum 程度がせいぜい"
    },
    "rust": {
      "status": "yes",
      "note": "const fn はコンパイル時に実行でき、const generics と組み合わせて使える。マクロはコンパイル時にコード生成。ただし comptime 評価できる処理は制限がある (I/O やヒープ操作は不可)。",
      "code": "const fn fibonacci(n: u64) -> u64 {\n    match n {\n        0 => 0,\n        1 => 1,\n        _ => fibonacci(n - 1) + fibonacci(n - 2),\n    }\n}\n\n// コンパイル時に計算されてバイナリに埋め込まれる\nconst F20: u64 = fibonacci(20);"
    },
    "go": {
      "status": "partial",
      "note": "定数式はコンパイル時に任意精度で評価されるが、関数のコンパイル時実行はない。go generate はコード生成の仕組みであって評価ではない。",
      "code": "const x = 1 << 10 // 定数式はコンパイル時だが、\n// 関数呼び出しは含められない。\n// 任意コードのコンパイル時実行はない"
    },
    "csharp": {
      "status": "partial",
      "note": "const の定数式はコンパイル時に評価されるが限定的。Source Generator はコンパイル時にコード生成できるが、言語の式をそのまま評価する仕組みではない。",
      "code": "const int x = 1 << 10; // 定数式のみ。\n// 任意コードのコンパイル時実行はない。\n// (ソースジェネレータは別物: コード生成の枠組み)"
    },
    "cpp": {
      "status": "yes",
      "note": "constexpr / consteval / constinit で関数をコンパイル時に実行でき、年々できることが広がっている (C++23 でかなり自由)。template メタプログラミングより遥かに書きやすくなった。",
      "code": "constexpr int fib(int n) {\n    return n <= 1 ? n : fib(n - 1) + fib(n - 2);\n}\nconstexpr int f10 = fib(10); // コンパイル時に計算される\n// consteval なら強制、constexpr なら可能なら。\n// C++23/26 でできることは大きく拡大した"
    },
    "swift": {
      "status": "partial",
      "note": "限定的な定数評価と macro (コンパイル時のコード生成) はあるが、comptime 的な自由な評価ではない。",
      "code": "// コンパイル時評価の仕組みはほぼない\n// (最適化で定数畳み込みはされるが保証はない)。\n// マクロはコンパイル時に動くが式の評価ではない"
    },
    "java": {
      "status": "partial",
      "note": "定数式のコンパイル時評価はあるが、プリミティブと文字列の限定的なものだけ。アノテーションプロセッサはコード生成であって評価ではない。",
      "code": "// 定数式のみ。任意コードのコンパイル時実行はない"
    },
    "kotlin": {
      "status": "partial",
      "note": "const val のコンパイル時定数はあるが限定的。",
      "code": "const val x = 1 shl 10 // 定数式のみ。\n// 関数のコンパイル時実行はない"
    },
    "scala": {
      "status": "yes",
      "note": "Scala 3 の inline 指定でメソッドのコンパイル時展開・評価ができ、compiletime パッケージの操作やマクロでコンパイル時に普通の Scala コードが動く。",
      "code": "inline def fib(n: Int): Int =\n  if n <= 1 then n else fib(n - 1) + fib(n - 2)\n\nval f10 = fib(10) // inline が畳み込まれればコンパイル時に\n// transparent inline なら型レベルに結果が出る。\n// JVM 言語では最強の部類"
    },
    "moonbit": {
      "status": "no",
      "note": "comptime 的な機能はない。",
      "code": "// コンパイル時評価の一般的な仕組みはない"
    },
    "php": {
      "status": "no",
      "note": "ない。",
      "code": "// ない (定数式のみ)"
    },
    "haskell": {
      "status": "yes",
      "note": "Template Haskell でコンパイル時に Haskell コードを実行してコード生成できる。型レベルの計算も含めれば最強格のひとつ。ただし書き味は二段構えになる。",
      "code": "-- Template Haskell で任意コードをコンパイル時に\n-- 実行してコードを生成できる:\n-- $(deriveJSON defaultOptions ''User)\n-- のように、コンパイル時に走ったコードが\n-- インスタンス宣言を生成する"
    },
    "fsharp": {
      "status": "partial",
      "note": "quotation で式を取り出せるが、コンパイル時に実行して埋め込む主流の仕組みではない。",
      "code": "// コンパイル時評価は限定的。\n// 型プロバイダはコンパイル時に外部データを読むが、\n-- 式の評価というより型生成"
    },
    "ocaml": {
      "status": "partial",
      "note": "ppx によるコンパイル時の AST 変換は発達しているが、言語の式をコンパイル時に評価する話とは少し違う。",
      "code": "(* 一般的なコンパイル時評価はない *)"
    },
    "python": {
      "status": "no",
      "note": "すべて実行時 (デコレータは import 時に動くが、コンパイルはインタプリタ言語なので違う)。Numba や Cython は外の世界。",
      "code": "# すべて実行時。「コンパイル時」という概念がほぼない"
    },
    "ruby": {
      "status": "no",
      "note": "すべて実行時。",
      "code": "# すべて実行時"
    },
    "c": {
      "status": "no",
      "note": "プリプロセッサはトークン操作であって C の評価ではない。定数式は初期化子くらいで、関数のコンパイル時実行はない。",
      "code": "/* 定数式のみ。_Static_assert で条件は検査できるが\n   任意コードの実行はない */"
    },
    "julia": {
      "status": "yes",
      "note": "generated function でコンパイル時に型情報を使ったコード生成ができ、マクロもある。JIT 言語なので「コンパイル時」の境界は独特だが、能力は高い。",
      "code": "# マクロはコンパイル時に動き、generated function は\n# 型を見てコードを生成できる。\n# コンパイル時の計算力は Lisp 系の伝統で強い"
    },
    "elixir": {
      "status": "yes",
      "note": "マクロが言語の中核で、コンパイル時に Elixir コードが普通に動く。compile-time な構成値の評価も当然。ホモイコニシティの恩恵。",
      "code": "# マクロはコンパイル時に実行される。\n# モジュール属性で定数をコンパイル時に埋め込む文化:\n@config Application.compile_env(:app, :key)\n# コンパイル時の評価が言語の日常的な一部"
    },
    "clojure": {
      "status": "yes",
      "note": "マクロはコンパイル時に動く Clojure そのもの。ホモイコニックなので変換も自然。コンパイル時評価の本家筋。",
      "code": ";; マクロはコンパイル時に実行される Clojure コード。\n;; リード時評価 #=(...) もある:\n(defmacro build-time [] (str (java.time.Instant/now)))\n;; コンパイル時の計算は Lisp の標準装備"
    },
    "dart": {
      "status": "partial",
      "note": "const のコンパイル時評価はあるが、関数のコンパイル時実行はない。",
      "code": "const x = 1 << 10; // const はコンパイル時定数だが\n// 使えるのは制限された式のみ。\n// 任意関数のコンパイル時実行はない"
    },
    "zig": {
      "status": "yes",
      "note": "comptime は言語の中核で、ほぼ同じ言語がそのままコンパイル時に動く。型の生成すら comptime の関数で書く。ジェネリクスは専用構文ではなく comptime の引数に過ぎない。この機能の優等生。",
      "code": "// この関数はコンパイル時にも実行時にも動く\nfn fibonacci(n: u64) u64 {\n    if (n <= 1) return n;\n    return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\n// comptime を付けるとコンパイル時に必ず評価される\nconst f20 = comptime fibonacci(20);\n\n// 型すら comptime の計算で作れる\nfn Vec(comptime T: type) type {\n    return struct { items: []T };\n}"
    },
    "idris": {
      "status": "yes",
      "note": "型検査は評価を含むので、コンパイル時に普通の関数が動くことは日常的。値を型の計算に使うこと自体が前提の言語。",
      "code": "-- 型検査の過程で任意の計算がコンパイル時に\n-- 実行されるのが依存型の本質。\n-- コンパイル時と実行時に壁がない"
    },
    "agda": {
      "status": "yes",
      "note": "同じく。型付けの過程で定義的な評価が行われる。",
      "code": "-- 同じく型検査=計算。コンパイル時に任意の項を\n-- 評価できるのが言語の前提"
    },
    "lean": {
      "status": "yes",
      "note": "同じく。さらに macro システムや elaborator が強力で、コンパイル時の拡張は実用度が高い。",
      "code": "-- 同じく型検査で任意の計算が動く。\n-- さらにマクロ・elaborator の層でも計算できる"
    }
  }
});

EXPRESSIONS.push({
  "id": "dependent-types",
  "title": "依存型",
  "subtitle": "値を含む型。型が値に依存する",
  "description": "型が値に依存できる仕組み。例えば「長さ n の配列」の型は n (値) を型に含み、インデックスアクセスの境界チェックがコンパイル時に証明できる。「値が red と等しい文字列」のようなリテラル型の一般化もこれ。TypeScript のテンプレートリテラル型や整数リテラル型は、型に特定の「形」を埋め込む点でかすりはするが、型が任意の値に依存することはできない。Idris・Agda・Lean が本実装で、Haskell は拡張を重ねて漸近している。証明が書けるので仕様の正しさを型に直接埋め込めるが、コストは証明を書くこと。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "型は値に依存できない。テンプレートリテラル型や整数リテラル型は型にリテラルを埋め込むだけで、計算された値への依存は書けない。",
      "code": "// 値で型をパラメータ化することはできない。\n// as const のタプルで長さが型に出るのが精一杯:\nconst xs = [1, 2, 3] as const; // 型は readonly [1, 2, 3]\n// 「長さ n の配列」を関数の型で要求するのは不可能"
    },
    "rust": {
      "status": "partial",
      "note": "const generics で「長さ N の配列」([T; N]) のような値を含む型は書ける。ただし依存先はコンパイル時定数の整数などに限定で、完全な依存型ではない。",
      "code": "// const generics で整数パラメータは持てる:\nstruct Matrix<const N: usize> {\n    data: [[f64; N]; N], // サイズが型に入る\n}\n// ただし「値から計算した型」や任意の値の依存は書けない"
    },
    "go": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "csharp": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "cpp": {
      "status": "partial",
      "note": "std::array<T, N> のように非型テンプレートパラメータで値を型に埋め込める。ただしコンパイル時定数限定で、実行時の値や任意の計算への依存はできない。",
      "code": "template <std::size_t N>\nstruct Matrix {\n    double data[N][N]; // 非型テンプレートパラメータ\n};\n// 整数の埋め込みはできるが、\n// 値に依存した型の計算は限定的"
    },
    "swift": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "java": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "kotlin": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "scala": {
      "status": "partial",
      "note": "path-dependent type はある (オブジェクトのメンバ型がインスタンスに依存する)。ただしこれは「値ではなく型のパス」の話で、配列の長さを型で追うような使い方はできない。",
      "code": "// 直接的にはないが、型レベル整数 (literal type) と\n// パス依存型でかなり寄せられる。\n// 「長さの型レベル表現」はライブラリで実現されてきた"
    },
    "moonbit": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "php": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "haskell": {
      "status": "partial",
      "note": "DataKinds・type families・GADTs・singletons でかなり依存型に近いことができる (型レベルの長さつきベクタも書ける)。ただし完全な依存型ではなく、書き味は多重言語的になる。",
      "code": "-- 本物の依存型はないが、GADT + DataKinds + 型族で\n-- 擬似的に実現できる (が、大変):\ndata Vec :: Nat -> Type -> Type where\n  VNil :: Vec 0 a\n  VCons :: a -> Vec n a -> Vec (n + 1) a\n-- 「長さ n のベクトル」が書けるが割に合わないことも"
    },
    "fsharp": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない (測定単位はあるが別物)"
    },
    "ocaml": {
      "status": "no",
      "note": "GADTs はあるが依存型ではない。",
      "code": "(* GADT で限定的に近づけるが、本物ではない *)"
    },
    "python": {
      "status": "no",
      "note": "ない。",
      "code": "# 型検査が静的にないので対象外"
    },
    "ruby": {
      "status": "no",
      "note": "ない。",
      "code": "# 対象外"
    },
    "c": {
      "status": "no",
      "note": "ない。",
      "code": "/* 概念がない */"
    },
    "julia": {
      "status": "partial",
      "note": "パラメトリック型で値 (Val や整数) を型に埋め込める。ただし型が値の性質を証明する用途ではなく、ディスパッチのスイッチとして使うもの。検査も静的ではない。",
      "code": "# 値を型パラメータに持てる (Val{3} 等) ので、\n# 一部の依存型っぽいことは書ける:\nfunction first_n(xs::Vector, ::Val{N}) where N\n    xs[1:N]\nend\n# ただし検査は実行時 (動的言語)"
    },
    "elixir": {
      "status": "no",
      "note": "ない。",
      "code": "# 対象外"
    },
    "clojure": {
      "status": "no",
      "note": "ない。",
      "code": ";; 対象外"
    },
    "dart": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "zig": {
      "status": "partial",
      "note": "型は comptime の第一級の値なので、「型を返す関数」や「値に依存する型の構成」はごく自然に書ける (generic はそれでできている)。ただし型レベルの証明はできないので、完全な依存型とは別物。",
      "code": "// 型は comptime の第一級の値なので、\n// 「値から型を計算する」ことは自然に書ける:\nfn Matrix(comptime n: usize) type {\n    return struct { data: [n][n]f64 };\n}\n// 検査の厳密さは依存型言語に劣るが発想は近い"
    },
    "idris": {
      "status": "yes",
      "note": "依存型を持つ実用言語の代表。「長さ n のベクタ」のような型を普通に書け、インデックスの境界はコンパイル時に検査される。",
      "code": "import Data.Vect\n\n-- Vect n a は「長さ n の a のリスト」\nappend : Vect n a -> Vect m a -> Vect (n + m) a\n\n-- 境界内であることを型が保証するアクセス\nindex : Fin n -> Vect n a -> a\n\n-- 範囲外のインデックスはコンパイルエラー。\n-- 実行時チェックは要らない"
    },
    "agda": {
      "status": "yes",
      "note": "依存型の本家のひとつ。型と値の区別がなく、任意の性質を型に書いて証明できる。表現力は上限なしだが、証明のコストは高い。",
      "code": "data Vec (A : Set) : Nat → Set where\n  []  : Vec A zero\n  _∷_ : A → Vec A n → Vec A (suc n)\n\n-- 「長さ n のベクタ」に正確な型がつく。\n-- 頭を取る head は空でないことだけ型で要求できる"
    },
    "lean": {
      "status": "yes",
      "note": "依存型を持ちながら汎用プログラミング言語としても整っている。型に値と証明を埋め込み、数学ライブラリでの実績もある。記法も現代的。",
      "code": "-- 「長さ n の配列」\ndef head? {α : Type} : Vector α (n + 1) → α\n  | ⟨a :: _, _⟩ => a\n\n-- n + 1 という型があるので、空チェックは型が強制する。\n-- 実行時のチェックは要らない"
    }
  }
});

EXPRESSIONS.push({
  "id": "higher-kinded-types",
  "title": "高階カインド型",
  "subtitle": "「型構築子」を抽象化する (List や Option そのものを引数にする)",
  "description": "List<A> や Option<A> のような「型を受けて型を返すもの (型構築子)」そのものを、ジェネリクスの引数や型クラスの対象にできるか。例えば Functor<F> のように「F がなんであれ map できる」という抽象化が書ける。Haskell と Scala は言語機能として持ち、TypeScript や Rust は持たない (fp-ts などのエンコーディングで擬似的に表現する流派はある)。依存型言語ではカインドも普通の型なので当然書ける。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "言語機能としてはない。ただし fp-ts 流派のエンコーディング (Kind インターフェースと URI の登録) で擬似的に表現する実践はあり、型システムの柔軟さでかなり実用になる。ただしこれはトリックであって機能ではない。",
      "code": "// fp-ts 流派のエンコーディング (擬似的な再現)\ninterface URItoKind<A> {\n  Option: Option<A>;\n  Array: Array<A>;\n}\ntype URIS = keyof URItoKind<A>;\ntype Kind<F extends URIS, A> = URItoKind<A>[F];\n\n// これで「F がなんであれ」という抽象化を\n// 無理やり書けるが、本来の高階カインド型ではない"
    },
    "rust": {
      "status": "no",
      "note": "ない。generic associated types (GAT) で関連型にパラメータを持たせることはできるが、型構築子そのものを抽象化する話ではない。",
      "code": "// Functor<F> のような「型コンストラクタへの抽象」は\n// 書けない。GATs で部分的に寄せられるが限定的:\ntrait Functor {\n    type Of<T>; // これは書けない (HKT が必要)\n}\n// 実際は具体的な型ごとに書くか、クレートの工夫に頼る"
    },
    "go": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "csharp": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "cpp": {
      "status": "partial",
      "note": "template template パラメータで「テンプレートをテンプレートの引数にする」ことはできる。しかし concept による制約やカインドの区別は弱く、高階カインド型というほどの抽象化基盤ではない。",
      "code": "// 直接的な HKT はないが、template template パラメータが\n// かなり近い能力を持つ:\ntemplate <template <typename> class F, typename A>\nstruct Apply {\n    using type = F<A>; // 「型コンストラクタ」を渡せる\n};\n// ただし制約や推論は Haskell には遠く及ばない"
    },
    "swift": {
      "status": "no",
      "note": "ない。長年の要望はあるが入っていない。",
      "code": "// 概念がない (要望は長年ある)"
    },
    "java": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "kotlin": {
      "status": "no",
      "note": "ない。Arrow のエンコーディングがかつてあったが言語機能ではない。",
      "code": "// 概念がない (Arrow ライブラリのエンコーディングは\n// かつてあったが複雑)"
    },
    "scala": {
      "status": "yes",
      "note": "型構築子を型パラメータに取れる (F[_] の記法)。Functor[F[_]] のような型クラスの抽象化が普通に書ける JVM 系では稀少な言語。",
      "code": "// F は型構築子 (List や Option など)\ntrait Functor[F[_]] {\n  def map[A, B](fa: F[A])(f: A => B): F[B]\n}\n\n// 「どんな F でも map できる」という抽象化が書ける"
    },
    "moonbit": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "php": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "haskell": {
      "status": "yes",
      "note": "この機能の本家。Functor・Monad などの型クラスは高階カインドの型変数 (* -> *) を抽象化している。関数型プログラミングの抽象化の土台。",
      "code": "class Functor f where\n  fmap :: (a -> b) -> f a -> f b\n  -- f は * -> * というカインド\n  -- (型を受けて型を返すもの) ならなんでもいい\n\n-- List でも Maybe でも、同じ fmap で書ける"
    },
    "fsharp": {
      "status": "no",
      "note": "ない。F# コミュニティでは有名な欠如で、inline + SRTP で擬似的にやる流派がある。",
      "code": "// ない。型コンストラクタの抽象はできず、\n// Functor 則の共通化はできない (.NET の制約)"
    },
    "ocaml": {
      "status": "partial",
      "note": "型システムとしてはないが、functor (モジュールを受けてモジュールを返す) がモジュールレベルで相当の抽象化を担う。ただし型クラス的な使い勝手とは別物。",
      "code": "(* 直接的な HKT はないが、ml-module は型コンストラクタ\n   相当をパラメータに取れるので相当のことができる:\n   module type FUNCTOR = sig type 'a t val map ... end\n   ファンクタ (モジュールの関数) がその役割 *)"
    },
    "python": {
      "status": "no",
      "note": "ない。",
      "code": "# 静的型での話なので対象外"
    },
    "ruby": {
      "status": "no",
      "note": "ない。",
      "code": "# 対象外"
    },
    "c": {
      "status": "no",
      "note": "ない。",
      "code": "/* 概念がない */"
    },
    "julia": {
      "status": "partial",
      "note": "型は第一級の値なので、型構築子を引数にとる関数は普通に書ける (Array 自体を渡せる)。ただしカインドによる制約や静的な検査はなく、事実上のダックタイピング。",
      "code": "# 型は第一級の値なので、Array 自体を引数に\n# 渡して計算できる。「カインド」という静的な\n# 制約体系はないが実用上の自由度は高い"
    },
    "elixir": {
      "status": "no",
      "note": "ない。",
      "code": "# 対象外"
    },
    "clojure": {
      "status": "no",
      "note": "ない。",
      "code": ";; 対象外"
    },
    "dart": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "zig": {
      "status": "no",
      "note": "ない。型は comptime の値だが、カインドの階層を制約する概念はない。",
      "code": "// comptime の型は値なので、「型を返す関数」を\n// パラメータに取ることは自然に書ける。\n// ただしカインドによる静的な制約体系はない"
    },
    "idris": {
      "status": "yes",
      "note": "カインドも普通の型なので当然書ける (Functor f where f : Type -> Type のように)。Haskell と同系でさらに一般。",
      "code": "-- 依存型言語なので型コンストラクタは普通の値。\n-- f : Type -> Type を受け取る関数は自然:\ninterface Functor (f : Type -> Type) where\n  map : (a -> b) -> f a -> f b\n-- カインドという区別すら意識不要"
    },
    "agda": {
      "status": "yes",
      "note": "型の階層 (Set, Set1, ...) があり、型構築子の抽象化は普通に書ける。",
      "code": "-- 同じく型は第一級。Set → Set の関数は\n-- 普通に抽象化できる"
    },
    "lean": {
      "status": "yes",
      "note": "typeclass で Type → Type を抽象化するのは普通。Mathlib でも多用されている。",
      "code": "-- 型コンストラクタは普通の値:\nclass Functor (f : Type → Type) where\n  map : (a → b) → f a → f b\n-- 依存型なので制約も精密に書ける"
    }
  }
});

EXPRESSIONS.push({
  "id": "null-safety",
  "title": "null 安全 (Option 型)",
  "subtitle": "「値がないかもしれない」を型で表し、処理忘れをコンパイル時に防ぐ",
  "description": "null / nil / None は「億ドルの過ち」と呼ばれる。強い言語では Option/Maybe/Optional 型で「無い可能性」を型に明示し、中身を取り出す前に分岐を強制する。null が言語に残ったまま Option 型だけがある言語は抜け道が残る。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "strictNullChecks を有効にすれば null/undefined が型で区別され、ほぼ実用的な null 安全になる。ただし opt-in で、any や非 null アサーション (!) でいくらでも迂回できる。",
      "code": "function len(s: string | null): number {\n  if (s === null) return 0;\n  return s.length; // ここでは string に絞られる\n}\nlen(null);\nlen(\"abc\");"
    },
    "rust": {
      "status": "yes",
      "note": "言語に null が存在せず、Option<T> が標準。Some/None の分岐なしに中身へ触れない。",
      "code": "fn len(s: Option<&str>) -> usize {\n    match s {\n        Some(v) => v.len(),\n        None => 0,\n    }\n}"
    },
    "go": {
      "status": "no",
      "note": "nil ポインタ・nil インターフェースがあり、コンパイラは何も検査しない。実行時パニックで初めて気づく。ゼロ値の文化とも相まって見逃しやすい。",
      "code": "func len_(s *string) int {\n    if s == nil {\n        return 0\n    }\n    return len(*s) // nil チェックを忘れてもコンパイルは通る\n}"
    },
    "csharp": {
      "status": "partial",
      "note": "Nullable 参照型 (C# 8〜) で string? と string を区別できるが、違反はエラーではなく警告がデフォルト。既存コードとの混在でも穴が出る。",
      "code": "string? MaybeName() => null;\n\nvoid Print(string? s) {\n    if (s is not null)\n        Console.WriteLine(s.Length); // 絞り込み済み\n}"
    },
    "cpp": {
      "status": "partial",
      "note": "std::optional (C++17〜) は立派な Option 型だが、生ポインタの nullptr が言語に残ったままで、使うかどうかは任意。強制力はない。",
      "code": "#include <optional>\n\nstd::optional<int> find(bool ok) {\n    if (ok) return 42;\n    return std::nullopt;\n}\n// int* p = nullptr; は相変わらず書ける"
    },
    "swift": {
      "status": "yes",
      "note": "Optional は言語の中核。T? と T が厳密に区別され、if let / guard let でアンラップを強制される。nil を非 Optional に入れること自体が不可能。",
      "code": "func len(_ s: String?) -> Int {\n    guard let s else { return 0 }\n    return s.count\n}"
    },
    "java": {
      "status": "partial",
      "note": "Optional<T> はあるが「戻り値専用」と公式に制限され、フィールドや引数に使う設計ではない。null は言語に残り、強制力もない。",
      "code": "Optional<String> find(boolean ok) {\n    return ok ? Optional.of(\"x\") : Optional.empty();\n}\n// しかし String s = null; は何処でも書ける"
    },
    "kotlin": {
      "status": "yes",
      "note": "null 安全は Kotlin の売りそのもの。String? と String が型で区別され、?. / ?: / スマートキャストで安全に処理する。",
      "code": "fun len(s: String?): Int {\n    return s?.length ?: 0\n}"
    },
    "scala": {
      "status": "yes",
      "note": "Option[T] が標準でイディオムも定着。パターンマッチや map/flatMap/for 式で処理する。JVM 相互運用のため null は存在するが、使わないのが常識。",
      "code": "def len(s: Option[String]): Int = s match\n  case Some(v) => v.length\n  case None    => 0"
    },
    "moonbit": {
      "status": "yes",
      "note": "Option[T] が組み込みで null は存在しない。match で Some/None を分岐する。",
      "code": "fn len(s : String?) -> Int {\n  match s {\n    Some(v) => v.length()\n    None => 0\n  }\n}"
    },
    "php": {
      "status": "no",
      "note": "?string のような nullable 型宣言は書けるが、検査は実行時。null チェック忘れを静的に検出する仕組みは言語にない (PHPStan 等の外部ツール頼み)。",
      "code": "function len(?string $s): int {\n    return $s === null ? 0 : strlen($s);\n    // null チェックを忘れても静的には何も言われない\n}"
    },
    "haskell": {
      "status": "yes",
      "note": "Maybe が言語の基本。null は存在せず、Just/Nothing の分岐なしに値へ触れない。",
      "code": "len :: Maybe String -> Int\nlen (Just s) = length s\nlen Nothing  = 0"
    },
    "fsharp": {
      "status": "yes",
      "note": "option 型が標準で、F# で定義した型に null は入らない。.NET 相互運用時にだけ null が侵入しうる。",
      "code": "let len (s: string option) =\n    match s with\n    | Some v -> v.Length\n    | None -> 0"
    },
    "ocaml": {
      "status": "yes",
      "note": "option 型が標準。null に相当するものは言語に存在しない。",
      "code": "let len = function\n  | Some s -> String.length s\n  | None -> 0"
    },
    "python": {
      "status": "partial",
      "note": "Optional/None の注釈は書けるが強制は mypy や pyright など外部チェッカ任せ。言語本体は None をどこにでも許し、実行時の AttributeError で気づく。",
      "code": "def length(s: str | None) -> int:\n    if s is None:\n        return 0\n    return len(s)  # 静的チェッカなしだと漏れても通る"
    },
    "ruby": {
      "status": "no",
      "note": "nil はどこにでも入り、言語本体に型検査はない。&. (ぼっち演算子) はあるが使うかは自由。",
      "code": "def len(s)\n  s&.length || 0\nend"
    },
    "c": {
      "status": "no",
      "note": "NULL ポインタは常在し、検査はプログラマの注意力のみ。",
      "code": "int len(const char *s) {\n    if (s == NULL) return 0;\n    return strlen(s); // チェック忘れは実行時に SEGV\n}"
    },
    "julia": {
      "status": "partial",
      "note": "Union{T, Nothing} や missing で型として表現はできるが、静的な強制はない。処理を忘れると実行時の MethodError になる。",
      "code": "function len(s::Union{String, Nothing})::Int\n    s === nothing ? 0 : length(s)\nend"
    },
    "elixir": {
      "status": "partial",
      "note": "nil はアトムにすぎず、パターンマッチで処理する文化。強制力はなく、typespec + Dialyzer でようやく一部検出できる。",
      "code": "def len(nil), do: 0\ndef len(s) when is_binary(s), do: String.length(s)"
    },
    "clojure": {
      "status": "no",
      "note": "nil パン (nil を寛容に扱う) が設計思想で、nil はどこにでも入る。検査する仕組みは言語にない。",
      "code": "(defn len [s]\n  (if (nil? s) 0 (count s)))"
    },
    "dart": {
      "status": "yes",
      "note": "Dart 2.12 の sound null safety は言語の目玉。T? と T が完全に区別され、非 null 型への null 代入はコンパイルエラー。",
      "code": "int len(String? s) {\n  return s?.length ?? 0;\n}"
    },
    "zig": {
      "status": "yes",
      "note": "?T の optional 型があり、null 許容は型に明示される。unwrap には orelse や if の捕捉が必要で、素通しはできない。",
      "code": "fn len(s: ?[]const u8) usize {\n    if (s) |v| {\n        return v.len;\n    }\n    return 0;\n}"
    },
    "idris": {
      "status": "yes",
      "note": "Maybe が標準で null は存在しない。依存型でさらに精緻な表現もできる。",
      "code": "len : Maybe String -> Nat\nlen (Just s) = length s\nlen Nothing = 0"
    },
    "agda": {
      "status": "yes",
      "note": "Maybe は標準ライブラリにあり、null は存在しない。",
      "code": "len : Maybe String → Nat\nlen (just s) = length s\nlen nothing = 0"
    },
    "lean": {
      "status": "yes",
      "note": "Option が標準で null は存在しない。",
      "code": "def len (s : Option String) : Nat :=\n  match s with\n  | some v => v.length\n  | none => 0"
    }
  }
});

EXPRESSIONS.push({
  "id": "typed-errors",
  "title": "型つきエラーハンドリング",
  "subtitle": "失敗する計算を Result / Either で表し、エラーの種類まで型にする",
  "description": "例外 (throw/raise) は「型に現れない脱出経路」で、何が飛ぶかはドキュメント頼み。Result/Either 型や typed throws なら、失敗の可能性とエラーの種類が型シグネチャに現れ、処理忘れをコンパイラが指摘できる。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "言語組み込みの Result はないが、判別可能な共用体で正確に表現でき、実際そう書く文化はある。ただし例外は型に現れず、ライブラリも throw を使うので完全には逃げられない。",
      "code": "type Result<T, E> =\n  | { ok: true; value: T }\n  | { ok: false; error: E };\n\nfunction parse(s: string): Result<number, \"NaN\"> {\n  const n = Number(s);\n  return Number.isNaN(n) ? { ok: false, error: \"NaN\" } : { ok: true, value: n };\n}"
    },
    "rust": {
      "status": "yes",
      "note": "Result<T, E> が標準で、? 演算子での伝播がイディオム。エラー型は列挙で精緻に定義でき、panic は原則バグ専用。",
      "code": "fn parse(s: &str) -> Result<i32, std::num::ParseIntError> {\n    let n: i32 = s.trim().parse()?;\n    Ok(n * 2)\n}"
    },
    "go": {
      "status": "partial",
      "note": "(T, error) を返す文化が徹底しているが、error は型のない単一インターフェースで「どんなエラーが来るか」は型に現れない。無視もできてしまう。",
      "code": "func parse(s string) (int, error) {\n    n, err := strconv.Atoi(s)\n    if err != nil {\n        return 0, err\n    }\n    return n * 2, nil\n}"
    },
    "csharp": {
      "status": "partial",
      "note": "例外中心で型には現れない。ただし C# 15 の union 型で Result 相当は正確に定義できるようになった。エコシステムはまだ例外主体。",
      "code": "public union ParseResult(int Value, string Error);\n\nParseResult Parse(string s) =>\n    int.TryParse(s, out var n) ? new ParseResult(n * 2)\n                               : new ParseResult(\"NaN\");"
    },
    "cpp": {
      "status": "partial",
      "note": "std::expected<T, E> (C++23〜) が標準入りし、型つきの失敗が書ける。ただし例外は残っておりエコシステムは混在。",
      "code": "#include <expected>\n\nstd::expected<int, std::string> parse(std::string_view s) {\n    try { return std::stoi(std::string(s)) * 2; }\n    catch (...) { return std::unexpected(\"NaN\"); }\n}"
    },
    "swift": {
      "status": "yes",
      "note": "Result 型が標準ライブラリにあり、さらに Swift 6 の typed throws で throws(MyError) のようにエラー型まで宣言できるようになった。",
      "code": "enum ParseError: Error { case nan }\n\nfunc parse(_ s: String) throws(ParseError) -> Int {\n    guard let n = Int(s) else { throw .nan }\n    return n * 2\n}"
    },
    "java": {
      "status": "partial",
      "note": "checked exception は「エラーの種類を型で強制する」稀有な仕組みだが、throws 節の膨張と RuntimeException への逃げで実践では機能していないと広く見なされている。Result 型はない。",
      "code": "int parse(String s) throws ParseException {\n    try { return Integer.parseInt(s) * 2; }\n    catch (NumberFormatException e) { throw new ParseException(\"NaN\"); }\n}"
    },
    "kotlin": {
      "status": "partial",
      "note": "runCatching / Result 型は標準にあるが、例外は unchecked で型に現れない。Arrow ライブラリの Either や Raise が実践では使われる。",
      "code": "fun parse(s: String): Result<Int> =\n    runCatching { s.toInt() * 2 }"
    },
    "scala": {
      "status": "yes",
      "note": "Either[E, A] / Try[A] が標準で、for 式で合成できる。ZIO や cats-effect ではエラー型まで parameterized された効果系が主流。",
      "code": "def parse(s: String): Either[String, Int] =\n  s.toIntOption.map(_ * 2).toRight(\"NaN\")"
    },
    "moonbit": {
      "status": "yes",
      "note": "関数が投げうるエラーを型シグネチャに宣言する仕組み (f()!Error) があり、呼び出し側は try で処理する。エラーが型に現れる珍しい言語。",
      "code": "fn parse(s : String) -> Int!ParseError {\n  match parse_int(s) {\n    Some(n) => n * 2\n    None => raise ParseError::NotANumber\n  }\n}\n\nfn use_it() -> Unit {\n  try {\n    let n = parse!(\"42\")  // ! でエラーの伝播を明示\n    println(n)\n  } catch {\n    e => println(\"failed\")\n  }\n}"
    },
    "php": {
      "status": "no",
      "note": "例外のみで型には現れない。checked exception も Result 型もない。",
      "code": "function parse(string $s): int {\n    if (!is_numeric($s)) {\n        throw new InvalidArgumentException(\"NaN\");\n    }\n    return intval($s) * 2; // 呼び出し側は catch するかは自由\n}"
    },
    "haskell": {
      "status": "yes",
      "note": "Either e a が標準で、Except モナドや例外の型付けられた再表現などエコシステムも充実。純粋計算の失敗は型に表すのが文化。",
      "code": "parse :: String -> Either String Int\nparse s = case reads s of\n  [(n, \"\")] -> Right (n * 2)\n  _         -> Left \"NaN\""
    },
    "fsharp": {
      "status": "yes",
      "note": "Result<'T, 'Error> がコアライブラリにあり、result コンピュテーション式で合成できる。",
      "code": "let parse (s: string) : Result<int, string> =\n    match System.Int32.TryParse s with\n    | true, n -> Ok (n * 2)\n    | _ -> Error \"NaN\""
    },
    "ocaml": {
      "status": "yes",
      "note": "result 型が標準ライブラリに入っている。例外もあるが、失敗を型で返すのがモダンなイディオム。",
      "code": "let parse s : (int, string) result =\n  match int_of_string_opt s with\n  | Some n -> Ok (n * 2)\n  | None -> Error \"NaN\""
    },
    "python": {
      "status": "no",
      "note": "例外のみで型には現れない (raises という注釈概念はない)。Result 的な書き方は自前で作るしかない。",
      "code": "def parse(s: str) -> int:\n    try:\n        return int(s) * 2\n    except ValueError:\n        raise ValueError(\"NaN\")  # 投げるかどうかは型に現れない"
    },
    "ruby": {
      "status": "no",
      "note": "例外のみ。Rails 文化圏では例外で制御フローを書くことすらある。",
      "code": "def parse(s)\n  Integer(s) * 2\nrescue ArgumentError\n  raise \"NaN\" # 型には一切現れない\nend"
    },
    "c": {
      "status": "no",
      "note": "戻り値でエラーコードを返すか errno を見るかは完全に慣習。型の助けはなく、チェック忘れも検出されない。",
      "code": "int parse(const char *s, int *out) {\n    char *end;\n    long n = strtol(s, &end, 10);\n    if (end == s) return -1; // エラーは慣習の負値\n    *out = (int)n * 2;\n    return 0;\n}"
    },
    "julia": {
      "status": "no",
      "note": "例外のみで型には現れない。Result 的なものはエコシステムにもほぼない。",
      "code": "function parse2(s::AbstractString)\n    n = tryparse(Int, s)\n    n === nothing && throw(ArgumentError(\"NaN\"))\n    n * 2\nend"
    },
    "elixir": {
      "status": "partial",
      "note": "{:ok, val} | {:error, reason} タプルで返す文化が強く定着し、with 式で合成できる。ただし強制力はなく typespec の検査も Dialyzer 任せ。",
      "code": "def parse(s) do\n  case Integer.parse(s) do\n    {n, \"\"} -> {:ok, n * 2}\n    _ -> {:error, :nan}\n  end\nend"
    },
    "clojure": {
      "status": "no",
      "note": "例外中心 (JVM の文化)。Either 的なライブラリはあるが主流ではない。",
      "code": "(defn parse [s]\n  (try\n    (* 2 (Integer/parseInt s))\n    (catch Exception _\n      (throw (ex-info \"NaN\" {:input s})))))"
    },
    "dart": {
      "status": "no",
      "note": "例外のみで、何が飛ぶかは型に一切現れない (checked exceptions は廃止された経緯がある)。Result 型も標準にない。",
      "code": "int parse(String s) {\n  final n = int.tryParse(s);\n  if (n == null) throw FormatException(\"NaN\");\n  return n * 2;\n}"
    },
    "zig": {
      "status": "yes",
      "note": "エラー共用体 !T は言語の中核で、エラーセットが型に明示される。try での伝播と catch での処理が強制され、無視はコンパイルエラー。",
      "code": "fn parse(s: []const u8) error{NotANumber}!i32 {\n    const n = std.fmt.parseInt(i32, s, 10) catch {\n        return error.NotANumber;\n    };\n    return n * 2;\n}"
    },
    "idris": {
      "status": "yes",
      "note": "Either が標準で、純粋関数の失敗は型に表すのが文化。",
      "code": "parse : String -> Either String Int\nparse s =\n  case parseInteger s of\n    Just n => Right (n * 2)\n    Nothing => Left \"NaN\""
    },
    "agda": {
      "status": "yes",
      "note": "Either 相当の型はライブラリにあり、例外機構そのものがないため失敗は必ず型に表れる。",
      "code": "parse : String → Either String Int\nparse s = ...  -- 失敗するなら Either で返すしかない"
    },
    "lean": {
      "status": "yes",
      "note": "Except / ExceptT が標準で、do 記法で合成できる。例外でなく型で失敗を表すのが標準スタイル。",
      "code": "def parse (s : String) : Except String Int :=\n  match s.toInt? with\n  | some n => pure (n * 2)\n  | none => throw \"NaN\""
    }
  }
});

EXPRESSIONS.push({
  "id": "immutability-default",
  "title": "不変性がデフォルト",
  "subtitle": "束縛やデータは変更不可が標準で、可変にするには明示が必要",
  "description": "変数を再代入できない・データを書き換えられないのがデフォルトだと、状態の追跡がぐっと楽になる。「普通に書いたらイミュータブルになる」言語と、「const や readonly を毎回明示しないと可変になる」言語には大きな差がある。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "const は再代入を防ぐがオブジェクトの中身は自由に書き換えられる。readonly や as const は opt-in で、デフォルトは可変。",
      "code": "const user = { name: \"a\", age: 1 };\nuser.age = 99; // const なのに普通に書き換わる\n\nconst frozen = { name: \"a\" } as const;\n// frozen.name = \"b\"; // 明示すればやっとエラー"
    },
    "rust": {
      "status": "yes",
      "note": "let の束縛はデフォルト不変で、再代入や可変参照には mut の明示が必要。書き換えが型に現れる。",
      "code": "let x = 1;\n// x = 2; // コンパイルエラー\n\nlet mut y = 1;\ny = 2; // mut を付けた時だけ可変"
    },
    "go": {
      "status": "no",
      "note": "変数はすべて可変がデフォルト。const はコンパイル時定数専用で、構造体を不変にする手段はない。",
      "code": "x := 1\nx = 2 // 普通に再代入できる。不変にする言語機能はない"
    },
    "csharp": {
      "status": "no",
      "note": "変数はデフォルト可変。record や init-only プロパティで不変な型は作れるようになったが、あくまで opt-in。",
      "code": "var x = 1;\nx = 2; // デフォルトは可変\n\n// record User(string Name); は不変だが、作る側の努力"
    },
    "cpp": {
      "status": "no",
      "note": "デフォルトは可変で、不変にするには const を毎回書く。const-correctness の文化はあるが逆向きの努力が要る。",
      "code": "int x = 1;\nx = 2; // デフォルトは可変\nconst int y = 1; // 不変には明示が必要"
    },
    "swift": {
      "status": "partial",
      "note": "let (不変) と var (可変) を明示的に選ぶ形式だが、var で一度も変更しないとコンパイラが警告する。let が強く推奨される文化。",
      "code": "let x = 1\n// x = 2 // エラー\nvar y = 1 // 変更しないと warning: never mutated"
    },
    "java": {
      "status": "no",
      "note": "変数はデフォルト可変で、final は opt-in。record (16〜) で不変なデータ型は作れるが、やはり作る側の選択。",
      "code": "int x = 1;\nx = 2; // デフォルトは可変\nfinal int y = 1; // 不変には明示が必要"
    },
    "kotlin": {
      "status": "partial",
      "note": "val (不変) / var (可変) を明示的に選ぶ。val 優先が公式イディオムで、data class も不変前提の設計。",
      "code": "val x = 1\n// x = 2 // エラー\nvar y = 1 // 可変にしたい時は var と書く"
    },
    "scala": {
      "status": "partial",
      "note": "val / var を選ぶ形式で、val が圧倒的なイディオム。コレクションも immutable 版がデフォルト import される。",
      "code": "val x = 1\n// x = 2 // エラー\nvar y = 1 // 可変は明示"
    },
    "moonbit": {
      "status": "yes",
      "note": "let の束縛は不変がデフォルトで、可変にするには mut の明示が必要 (Rust と同じ発想)。",
      "code": "fn main {\n  let x = 1\n  // x = 2 // エラー\n  let mut y = 1\n  y = 2\n}"
    },
    "php": {
      "status": "no",
      "note": "変数はすべて可変。readonly プロパティ (8.1〜) はクラスプロパティ限定の opt-in で、ローカル変数に不変の概念はない。",
      "code": "$x = 1;\n$x = 2; // 可変しかない。不変の束縛という概念がない"
    },
    "haskell": {
      "status": "yes",
      "note": "すべての束縛が不変で、再代入という概念が存在しない。変更は新しい値を作ること。可変状態には IORef 等の明示的な仕組みが必要。",
      "code": "x = 1\n-- x = 2 は再代入ではなく多重定義エラー\n-- 「書き換え」は新しい値を返す\ninc x = x + 1"
    },
    "fsharp": {
      "status": "yes",
      "note": "let の束縛はデフォルト不変で、可変には mutable キーワードと <- 演算子が必要。可変変数を使うと色が変わって見えるほど明示的。",
      "code": "let x = 1\n// x <- 2 // エラー (不変)\n\nlet mutable y = 1\ny <- 2 // mutable 宣言した時だけ可変"
    },
    "ocaml": {
      "status": "yes",
      "note": "let の束縛は不変。可変には ref 型 (明示的な参照セル) や mutable フィールドの宣言が必要。",
      "code": "let x = 1\n(* x = 2 ではなく、可変は別物 *)\n\nlet r = ref 1\nr := 2 (* ref セル経由でのみ更新 *)"
    },
    "python": {
      "status": "no",
      "note": "変数もオブジェクトもデフォルト可変。tuple や frozenset、dataclass(frozen=True) など不変な部品はあるが全部 opt-in。",
      "code": "x = 1\nx = 2  # 何でも再代入・書き換えできる\n\n@dataclass(frozen=True)\nclass User:\n    name: str  # 不変にするには明示が必要"
    },
    "ruby": {
      "status": "no",
      "note": "変数もオブジェクトもデフォルト可変。freeze は opt-in で、再代入を防ぐ手段はそもそもない。",
      "code": "x = [1, 2]\nx << 3  # 自由に破壊的変更\nx.freeze  # 凍結は自発的なお約束"
    },
    "c": {
      "status": "no",
      "note": "変数はすべて可変がデフォルト。const は opt-in で、しかもキャストで外せてしまう。",
      "code": "int x = 1;\nx = 2; // デフォルトは可変\nconst int y = 1; // 不変には明示が必要"
    },
    "julia": {
      "status": "no",
      "note": "変数はデフォルト可変。const はグローバル束縛限定で中身の書き換えは防げない。構造体はデフォルト不変だが mutable struct で覆せる。",
      "code": "x = 1\nx = 2  # 自由に再代入\n\nstruct User\n    name::String  # struct は不変だが…\nend"
    },
    "elixir": {
      "status": "yes",
      "note": "データはすべてイミュータブル。「再代入」に見えるものは新しい束縛で、既存データは絶対に書き換わらない。",
      "code": "x = 1\nx = 2 # これは再束縛。元の 1 はどこも変わっていない\n\nlist = [1, 2]\n# list を破壊的に変更する手段は存在しない"
    },
    "clojure": {
      "status": "yes",
      "note": "永続データ構造が中核で、すべてのコレクションがイミュータブル。「変更」は共有構造を持つ新しい値を返す。可変状態は atom/ref で明示的に隔離する。",
      "code": "(def v [1 2 3])\n(conj v 4) ; => [1 2 3 4] だが v は変わらない\n\n(def state (atom 0)) ; 可変は明示的なコンテナに限定"
    },
    "dart": {
      "status": "no",
      "note": "変数はデフォルト可変。final / const は opt-in で、final でも中身のオブジェクトは書き換えられる。",
      "code": "var x = 1;\nx = 2; // デフォルトは可変\nfinal list = [1, 2];\nlist.add(3); // final なのに中身は変わる"
    },
    "zig": {
      "status": "partial",
      "note": "const / var を明示的に選ぶ形式。ただし var で変更しないとコンパイルエラーになるなど、不変を強く推す設計。",
      "code": "const x: i32 = 1;\n// x = 2; // エラー\nvar y: i32 = 1; // 変更しないと「var にする意味がない」とエラー"
    },
    "idris": {
      "status": "yes",
      "note": "純粋関数型で、すべての束縛は不変。可変状態は明示的に型で表す。",
      "code": "x : Int\nx = 1\n-- 再代入という概念がない"
    },
    "agda": {
      "status": "yes",
      "note": "すべての束縛は不変。可変状態の概念が言語にない。",
      "code": "x : Int\nx = 1\n-- 再代入は存在しない"
    },
    "lean": {
      "status": "yes",
      "note": "let の束縛は不変。可変には IO.Ref 等の明示的な仕組みが必要で、モナドの中でだけ扱う。",
      "code": "def x := 1\n-- 再代入はない\n\n-- 可変状態が必要なら IO.Ref を使う\n-- let r ← IO.mkRef 0"
    }
  }
});

EXPRESSIONS.push({
  "id": "async-concurrency",
  "title": "非同期処理・軽量スレッド",
  "subtitle": "数万の並行タスクを async/await やゴルーチンで素直に書けるか",
  "description": "OS スレッドは1つ数MBのスタックを食うので数万個は作れない。軽量スレッド (goroutine / BEAM プロセス / virtual thread) や async/await なら、多数の並行 I/O タスクを素直に書ける。ランタイム選択が必要だったり「関数の色」問題があったりするかどうかも差が出る。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "async/await が言語に組み込まれ、イベントループ上で多数の並行 Promise を扱える。I/O 主体なら非常に書きやすい。",
      "code": "async function fetchAll(urls: string[]) {\n  const results = await Promise.all(\n    urls.map((u) => fetch(u).then((r) => r.text()))\n  );\n  return results;\n}"
    },
    "rust": {
      "status": "partial",
      "note": "async/await は言語機能だが、実行には tokio 等の外部ランタイムが必要。Pin や Send 境界、ライフタイムの複雑さが表に出やすく、「色つき関数」問題もある。",
      "code": "async fn fetch_all(urls: Vec<&str>) -> Vec<String> {\n    let tasks: Vec<_> = urls.iter().map(|u| fetch(u)).collect();\n    futures::future::join_all(tasks).await\n}\n// 実行には #[tokio::main] などが必要"
    },
    "go": {
      "status": "yes",
      "note": "goroutine はこの用途の代名詞。go f() で軽量スレッドが立ち、チャネルで通信する。関数の色もなく同期的に書ける。",
      "code": "func fetchAll(urls []string) []string {\n    results := make(chan string, len(urls))\n    for _, u := range urls {\n        go func(u string) {\n            results <- fetch(u) // そのまま書ける\n        }(u)\n    }\n    out := make([]string, len(urls))\n    for i := range urls {\n        out[i] = <-results // 全部の結果を回収\n    }\n    return out\n}"
    },
    "csharp": {
      "status": "yes",
      "note": "async/await を生み出した言語。Task ベースでエコシステム全体が対応しており、ASP.NET では自然に多数の並行リクエストを捌く。",
      "code": "async Task<string[]> FetchAll(string[] urls) {\n    var tasks = urls.Select(u => client.GetStringAsync(u));\n    return await Task.WhenAll(tasks);\n}"
    },
    "cpp": {
      "status": "partial",
      "note": "C++20 でコルーチン (co_await) は入ったが、標準ライブラリに実行器やタスク型がほぼなく、自分で promise_type を実装するか外部ライブラリ頼み。敷居が非常に高い。",
      "code": "// 標準だけで書こうとすると promise_type を\n// 自前実装する羽目になる。実際は cppcoro 等を使う\ntask<std::string> fetch(std::string url) {\n    co_return co_await client.get(url);\n}"
    },
    "swift": {
      "status": "yes",
      "note": "async/await、構造化並行 (async let / TaskGroup)、アクターによる隔離まで言語に完備。Swift 6 ではデータ競合もコンパイル時に検査される。",
      "code": "func fetchAll(_ urls: [String]) async throws -> [String] {\n    try await withThrowingTaskGroup(of: String.self) { group in\n        for u in urls { group.addTask { try await fetch(u) } }\n        return try await group.reduce(into: []) { $0.append($1) }\n    }\n}"
    },
    "java": {
      "status": "yes",
      "note": "virtual threads (JDK 21〜) でスレッドのまま数百万の並行タスクを書ける。async/await による関数の色問題がないのが強み。",
      "code": "try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n    var futures = urls.stream()\n        .map(u -> executor.submit(() -> fetch(u)))\n        .toList();\n    // 普通の同期的なコードのまま並行実行される\n}"
    },
    "kotlin": {
      "status": "yes",
      "note": "コルーチンは suspend 関数で第一級。構造化並行が設計の中心で、キャンセルや親子関係が言語仕組みに乗っている。",
      "code": "suspend fun fetchAll(urls: List<String>) = coroutineScope {\n    urls.map { async { fetch(it) } }.awaitAll()\n}"
    },
    "scala": {
      "status": "partial",
      "note": "言語機能としての async はなく、Future や cats-effect / ZIO のライブラリで実現する。エコシステムは強力だが選択と学習が必要。",
      "code": "def fetchAll(urls: List[String]): Future[List[String]] =\n  Future.traverse(urls)(u => Future(fetch(u)))\n// ライブラリベース。言語組み込みではない"
    },
    "moonbit": {
      "status": "partial",
      "note": "async/await 相当のサポートが追加されつつあるが、エコシステムは発展途上。詳細は公式ドキュメント参照。",
      "code": "// async/await 相当のサポートが追加されつつある\nasync fn fetch_all(urls : Array[String]) -> Array[String] {\n  let tasks = urls.map(fn(u) { spawn fetch(u) })\n  tasks.map(fn(t) { t.wait() })\n}\n// (MoonBit の非同期サポートは進化中。詳細は公式参照)"
    },
    "php": {
      "status": "no",
      "note": "リクエストごとに同期実行するモデルが言語の根幹。fiber (8.1〜) は低レイヤの部品で、実用には ReactPHP/Amphp 等の別世界に入る必要がある。",
      "code": "// 言語の基本モデルは同期:\n$body = file_get_contents($url); // ブロッキング\n// 非同期にするには外部フレームワークが必要"
    },
    "haskell": {
      "status": "yes",
      "note": "GHC の軽量スレッドは数百万単位で立ち、async ライブラリで合成できる。ランタイムが最初からマルチコア対応で設計されている。",
      "code": "fetchAll :: [String] -> IO [String]\nfetchAll urls = mapConcurrently fetch urls\n-- 各 fetch は軽量スレッドで並行実行される"
    },
    "fsharp": {
      "status": "yes",
      "note": "async コンピュテーション式は C# より先にあった元祖。Async.Parallel での合成も簡潔。",
      "code": "let fetchAll urls =\n    urls\n    |> List.map fetchAsync\n    |> Async.Parallel\n    |> Async.RunSynchronously"
    },
    "ocaml": {
      "status": "partial",
      "note": "OCaml 5 でドメイン (共有メモリ並行) とエフェクトハンドラが入り、Eio などの直接スタイル並行ライブラリが出てきた。ただしエコシステムは移行の最中。",
      "code": "let fetch_all urls =\n  Eio.Fiber.List.map fetch urls\n(* Eio はライブラリ。言語組み込みの async はない *)"
    },
    "python": {
      "status": "partial",
      "note": "asyncio はあるが「関数の色」問題が顕著で、同期・非同期の2つの世界にエコシステムが分裂している。GIL のため CPU 並行は別物。",
      "code": "async def fetch_all(urls):\n    async with asyncio.TaskGroup() as tg:\n        tasks = [tg.create_task(fetch(u)) for u in urls]\n    return [t.result() for t in tasks]"
    },
    "ruby": {
      "status": "partial",
      "note": "Fiber と Fiber スケジューラ (3.x〜) で非同期 I/O は可能になり、async gem で実用的に書ける。ただし主流の文化はまだ同期的。",
      "code": "Async do\n  urls.map do |u|\n    Async { fetch(u) } # fiber 上で並行実行\n  end.map(&:wait)\nend"
    },
    "c": {
      "status": "no",
      "note": "言語に非同期の概念はない。epoll やコールバックを手で組むか、スレッドを自前管理するしかない。",
      "code": "// 言語に仕組みがない。手で epoll を回すか\n// pthread を生やすかの二択"
    },
    "julia": {
      "status": "yes",
      "note": "Task (コルーチン) が言語に組み込みで、@async/@sync で気軽に並行実行できる。関数の色もない。",
      "code": "function fetch_all(urls)\n    tasks = [@async fetch(u) for u in urls]\n    fetch.(tasks)  # wait して結果を集める\nend"
    },
    "elixir": {
      "status": "yes",
      "note": "BEAM プロセスは数百万単位で立つプリエンプティブな軽量プロセスで、この用途の最高級の解答。Task.async/await で手軽に使える。",
      "code": "def fetch_all(urls) do\n  urls\n  |> Task.async_stream(&fetch/1)\n  |> Enum.map(fn {:ok, body} -> body end)\nend"
    },
    "clojure": {
      "status": "partial",
      "note": "core.async で CSP スタイルの go ブロックが書けるがライブラリベース。JVM の virtual threads も使えるようになった。",
      "code": "(defn fetch-all [urls]\n  (let [cs (map #(thread (fetch %)) urls)]\n    (mapv #(<%!! %) cs)))\n;; core.async はライブラリ"
    },
    "dart": {
      "status": "yes",
      "note": "async/await と Future が言語の中核で、単一スレッドのイベントループ上で素直に書ける。重い計算は Isolate に逃がす。",
      "code": "Future<List<String>> fetchAll(List<String> urls) async {\n  return Future.wait(urls.map((u) => fetch(u)));\n}"
    },
    "zig": {
      "status": "no",
      "note": "かつて async/await があったが、設計の問題から削除され再設計中 (0.17 時点で未復活)。現状は OS スレッドかイベントループを自前で組む。",
      "code": "// async キーワードは削除済み。現状はスレッド:\nvar t = try std.Thread.spawn(.{}, fetch, .{url});\nt.join();"
    },
    "idris": {
      "status": "no",
      "note": "非同期・並行の言語組み込みサポートは実質ない。研究言語なのでこの領域は手薄。",
      "code": "-- 言語組み込みの非同期機構はない"
    },
    "agda": {
      "status": "no",
      "note": "非同期・並行の言語組み込みサポートはない。定理証明が目的の言語なので対象外。",
      "code": "-- 言語組み込みの非同期機構はない"
    },
    "lean": {
      "status": "partial",
      "note": "Task/Future プリミティブはあるが、async/await スタイルの記法やエコシステムはまだ限定的。定理証明が主目的。",
      "code": "-- Task.mk / IO.asTask でスレッドに逃がせるが\n-- 軽量スレッドや async/await の体系はない"
    }
  }
});

EXPRESSIONS.push({
  "id": "macros",
  "title": "マクロ・コード生成",
  "subtitle": "コードを受け取りコードを返す仕組みで、構文や定型を拡張する",
  "description": "「この構文をコンパイル時に展開する」「このデータクラスのボイラープレートを自動生成する」ための仕組み。Lisp 系の健全なマクロが最強で、テキスト置換のプリプロセッサは最弱。近年は derive マクロ (Rust) やソースジェネレータ (C#) のような限定的だが安全な形も普及した。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "マクロはない。コンパイラ API やカスタムトランスフォーマは存在するが、tsc のパイプラインに公式には統合されておらず実用度は低い。デコレータは実行時の機能。",
      "code": "// マクロは書けない。定型はジェネリクスか\n// コード生成スクリプトで諦めるのが普通"
    },
    "rust": {
      "status": "yes",
      "note": "derive マクロと手続きマクロで、コンパイル時に AST を受け取りコードを生成できる。serde の #[derive(Serialize)] が代表例。宣言マクロ macro_rules! も強力。",
      "code": "#[derive(Debug, Clone, Serialize)] // 実装を自動生成\nstruct User {\n    name: String,\n}\n\nmacro_rules! sq {\n    ($x:expr) => { $x * $x };\n}"
    },
    "go": {
      "status": "no",
      "note": "マクロはない。go generate で外部ツールによるコード生成を回すのが公式の代替だが、それはコンパイルとは別工程の文字列生成。",
      "code": "//go:generate stringer -type=Color\n// ↑ マクロではなく外部ツールの起動ヒント。\n// 言語内でコードを変形する仕組みはない"
    },
    "csharp": {
      "status": "partial",
      "note": "ソースジェネレータでコンパイル時にコードを追加生成できる (System.Text.Json のシリアライザ等)。ただし既存コードの「書き換え」はできず追加のみ。",
      "code": "[JsonSerializable(typeof(User))] // コンパイル時に\npublic partial class AppJsonContext : JsonSerializerContext { }\n// シリアライズコードが自動生成される"
    },
    "cpp": {
      "status": "partial",
      "note": "プリプロセッサマクロは強力だがテキスト置換で、型もスコープも hygiene もない。テンプレートと constexpr が実質的なメタプログラミング手段。",
      "code": "#define SQ(x) ((x) * (x)) // カッコ地獄。副作用で壊れる\n// SQ(i++) は i++ が2回評価される古典的罠"
    },
    "swift": {
      "status": "yes",
      "note": "Swift 5.9 で本格的なマクロが導入された。#Predicate のように式を検査・変換したり、@Observable のようにメンバを生成したりできる。",
      "code": "@Observable\nclass User {\n    var name: String = \"\"\n}\n// @Observable が監視機構をコンパイル時に生成する"
    },
    "java": {
      "status": "partial",
      "note": "アノテーションプロセッサでコンパイル時にコードを生成できる (Lombok や MapStruct)。ただし言語機能というよりコンパイラのプラグイン機構。",
      "code": "@Getter @Setter // Lombok がコンパイル時に\npublic class User {\n    private String name; // getter/setter を生成\n}"
    },
    "kotlin": {
      "status": "partial",
      "note": "KSP (Kotlin Symbol Processing) やコンパイラプラグインでコード生成が主流。kotlinx.serialization はコンパイラプラグインとして動く。言語内マクロはない。",
      "code": "@Serializable // コンパイラプラグインが\nclass User(val name: String) // シリアライザを生成"
    },
    "scala": {
      "status": "yes",
      "note": "Scala 3 の inline とマクロ (quoted 式) は型安全なメタプログラミングが可能。trait の自動導出 (derives) も言語機能。",
      "code": "case class User(name: String) derives Codec.AsObject\n// Codec の実装をコンパイル時に自動導出\n\ninline def sq(inline x: Int): Int = x * x // inline 展開"
    },
    "moonbit": {
      "status": "partial",
      "note": "derive 相当の仕組みがあり、Show 等の実装を自動生成できる。マクロシステム全体は発展途上で、詳細は公式情報を参照。",
      "code": "struct User {\n  name : String\n} derive(Show) // Show 実装を自動生成"
    },
    "php": {
      "status": "no",
      "note": "マクロはない。マジックメソッドやアトリビュートによる実行時のふるまい変更がせいいっぱい。",
      "code": "// マクロという概念はない。\n// __get/__call 等で実行時にごまかす"
    },
    "haskell": {
      "status": "yes",
      "note": "Template Haskell でコンパイル時に Haskell のコードを生成・実行できる。重量級だが lens や aeson の自動導出など実績は豊富。",
      "code": "{-# LANGUAGE TemplateHaskell #-}\n$(deriveJSON defaultOptions ''User)\n-- aeson のインスタンスをコンパイル時に生成"
    },
    "fsharp": {
      "status": "partial",
      "note": "マクロはないが、型プロバイダという独自機構で「外部データのスキーマからコンパイル時に型を生成」できる。CSV や JSON を typed に触れる稀有な機能。",
      "code": "type Stocks = CsvProvider<\"stocks.csv\"> // コンパイル時に\nlet row = Stocks.GetSample().Rows |> Seq.head\n// row.MSFT のようにスキーマ由来の型でアクセス"
    },
    "ocaml": {
      "status": "partial",
      "note": "PPX リライタで AST 変換ができ、ppx_deriving 等でボイラープレートを生成する。準標準として広く使われるがコンパイラ外の仕組み。",
      "code": "type user = {\n  name : string;\n} [@@deriving yojson] (* JSON 変換を自動生成 *)"
    },
    "python": {
      "status": "partial",
      "note": "マクロはないが、デコレータ・メタクラス・型注釈の実行時読み取りで同種のことが多くできる (dataclasses や pydantic はその成果)。",
      "code": "@dataclass\nclass User:\n    name: str\n# 注釈から __init__ 等が自動生成される\n# (言語内蔵の実行時メタプログラミングの成果)"
    },
    "ruby": {
      "status": "partial",
      "note": "マクロはないが、実行時メタプログラミングが言語の心臓部。define_method や method_missing で「存在しないメソッド」をその場で作れる。",
      "code": "class User\n  %i[name email].each do |attr|\n    define_method(attr) { @attrs[attr] } # 実行時に定義\n  end\nend"
    },
    "c": {
      "status": "partial",
      "note": "プリプロセッサは実用的には必須だが、テキスト置換で事故の温床。Xマクロなどの荒技で定型を減らす文化はある。",
      "code": "#define MAX(a, b) ((a) > (b) ? (a) : (b))\n// MAX(i++, j) は i++ が2回評価されるかもしれない"
    },
    "julia": {
      "status": "yes",
      "note": "Lisp 系と同種の健全なマクロがあり、式を受け取り変換して返せる。@time や @test などコアの構文もマクロで実装されている。",
      "code": "macro unless(cond, body)\n    quote\n        if !$(esc(cond))\n            $(esc(body))\n        end\n    end\nend\n\n@unless x > 0 println(\"negative\")"
    },
    "elixir": {
      "status": "yes",
      "note": "健全なマクロが言語の中核で、標準ライブラリの制御構文の多くもマクロで書かれている。quote/unquote で AST を素直に扱える。",
      "code": "defmacro unless(cond, do: block) do\n  quote do\n    if !unquote(cond), do: unquote(block)\n  end\nend"
    },
    "clojure": {
      "status": "yes",
      "note": "ホモイコニック (コードがデータ) な言語のマクロは最強格。defmacro で言語そのものを拡張でき、コアの構文の多くもマクロ。",
      "code": "(defmacro unless [cond body]\n  `(if (not ~cond) ~body))\n\n(unless (pos? x) (println \"negative\"))"
    },
    "dart": {
      "status": "no",
      "note": "実験的マクロ機能は開発されたが、複雑さとコストのため2025年に正式に中止が発表された。build_runner による外部コード生成に頼るのが実態。",
      "code": "// マクロ実験は中止。\n// freezed や json_serializable など\n// 外部コード生成で諦めるのが標準"
    },
    "zig": {
      "status": "partial",
      "note": "マクロは意図的に存在しないが、comptime が同じ問題領域の大部分を吸収している。型を引数に取る関数がジェネリクス兼メタプログラミング。",
      "code": "fn Vec2(comptime T: type) type {\n    return struct { x: T, y: T }; // コンパイル時に型を作る\n}\nconst Vec2f = Vec2(f32);"
    },
    "idris": {
      "status": "partial",
      "note": "elaborator reflection という機構でコンパイル時にコードを生成できる。強力だが敷居が高く実用例は少ない。",
      "code": "-- elaborator reflection でメタプログラム可能\n-- (実用例は限られる)"
    },
    "agda": {
      "status": "partial",
      "note": "reflection 機構がありマクロ的なコード生成は可能だが、主に研究用途。実用的な自動導出の文化は薄い。",
      "code": "-- reflection 機構は存在するが\n-- 実用的な利用は限定的"
    },
    "lean": {
      "status": "yes",
      "note": "Lean 4 のマクロシステムは本格的で、macro_rules や syntax 宣言で構文そのものを拡張できる。タクティク言語全体がこれで実装されている実績がある。",
      "code": "macro \"sq\" x:term : term => `($x * $x)\n\n#eval sq 5 -- 25\n-- 新しい構文を言語に追加できる"
    }
  }
});

EXPRESSIONS.push({
  "id": "extension-methods",
  "title": "既存型へのメソッド追加",
  "subtitle": "自分が作っていない型に、後からメソッドや振る舞いを足せるか",
  "description": "標準ライブラリやサードパーティの型に「あのメソッドがあれば」と思うことはよくある。拡張メソッドや extension trait なら、元の型を変更せずに自然な構文で呼べるメソッドを追加できる。モンキーパッチでも可能だが、グローバルに汚染して衝突する問題がある。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "プロトタイプへのパッチは可能だがグローバルに効き、型を合成するライブラリと衝突する危険がある。スコープを限定した拡張は書けない。",
      "code": "// String.prototype に生やすのはグローバル汚染:\n// String.prototype.shout = function () {\n//   return this.toUpperCase() + \"!\";\n// }; // 非推奨とされる"
    },
    "rust": {
      "status": "yes",
      "note": "既存の型に impl を追加できるのは自分の型に限られるが、自分で定義したトレイトなら外部の型に実装でき、メソッド構文で呼べる (拡張トレイト)。",
      "code": "trait Shout {\n    fn shout(&self) -> String;\n}\nimpl Shout for str { // 標準の str に追加\n    fn shout(&self) -> String {\n        format!(\"{}!\", self.to_uppercase())\n    }\n}\n// \"hello\".shout() が呼べる"
    },
    "go": {
      "status": "no",
      "note": "非ローカルな型にメソッドを定義できない言語仕様。ラップ型を作ってメソッドを生やすのが定石だが、元の型のまま使えない。",
      "code": "// string にメソッドは生やせない。ラップする:\ntype MyString string\n\nfunc (s MyString) Shout() string {\n    return strings.ToUpper(string(s)) + \"!\"\n} // しかし string とは別型になる"
    },
    "csharp": {
      "status": "yes",
      "note": "拡張メソッドは言語の目玉機能で、LINQ の大部分がこれで実装されている。this 修飾子つきの静的メソッドとして定義する。",
      "code": "public static class StringExt {\n    public static string Shout(this string s)\n        => s.ToUpper() + \"!\";\n}\n// \"hello\".Shout() と呼べる"
    },
    "cpp": {
      "status": "partial",
      "note": "拡張メソッドの仕組みはないが、自由関数と ADL (引数依存の名前探索) で似た目的を果たすのがイディオム。メンバ構文では呼べない。",
      "code": "namespace stdext {\n    std::string shout(const std::string& s);\n}\n// shout(str) と書く。s.shout() とは書けない"
    },
    "swift": {
      "status": "yes",
      "note": "extension キーワードで既存の型 (標準ライブラリや外部の型でも) にメソッドやプロパティを追加できる。言語の中心機能のひとつ。",
      "code": "extension String {\n    func shout() -> String {\n        self.uppercased() + \"!\"\n    }\n}\n\"hello\".shout() // \"HELLO!\""
    },
    "java": {
      "status": "no",
      "note": "拡張メソッドはない。ユーティリティクラスの静的メソッドに渡すのが定石 (StringUtils.capitalize(s) の世界)。",
      "code": "// StringUtils.shout(s) のように\n// 静的ユーティリティで諦めるのが定石"
    },
    "kotlin": {
      "status": "yes",
      "note": "拡張関数は Kotlin の売りのひとつ。既存の型にメソッド構文で呼べる関数を追加でき、スコープも import で制御される。",
      "code": "fun String.shout(): String =\n    this.uppercase() + \"!\"\n\n\"hello\".shout() // \"HELLO!\""
    },
    "scala": {
      "status": "yes",
      "note": "Scala 3 では extension キーワードが言語機能。既存の型にメソッド構文で呼べる拡張を安全に追加できる。",
      "code": "extension (s: String)\n  def shout: String = s.toUpperCase + \"!\"\n\n\"hello\".shout // \"HELLO!\""
    },
    "moonbit": {
      "status": "partial",
      "note": "トレイト実装で既存型に振る舞いを追加できる仕組みがある。詳細は進化中なので公式ドキュメント参照。",
      "code": "// trait の実装で外部の型に振る舞いを追加できる\n// (詳細は MoonBit のドキュメントを参照)"
    },
    "php": {
      "status": "no",
      "note": "既存クラスにメソッドを後から追加する仕組みはない (モンキーパッチも普通はできない)。ヘルパー関数で諦める。",
      "code": "// str_shout($s) のような関数で済ませる\nfunction str_shout(string $s): string {\n    return strtoupper($s) . \"!\";\n}"
    },
    "haskell": {
      "status": "partial",
      "note": "型クラスのインスタンスを既存の型に定義すれば、後から振る舞いを追加できる。ただし追加できるのはクラスで宣言された操作のみで、orphan instance には注意が要る。",
      "code": "class Shout a where\n  shout :: a -> String\n\ninstance Shout String where\n  shout s = map toUpper s ++ \"!\"\n-- shout \"hello\" で呼べる"
    },
    "fsharp": {
      "status": "yes",
      "note": "型拡張 (type extension) で既存の型にメンバを追加できる。.NET の拡張メソッドもそのまま使える。",
      "code": "type System.String with\n    member this.Shout() =\n        this.ToUpper() + \"!\"\n\n\"hello\".Shout() // \"HELLO!\""
    },
    "ocaml": {
      "status": "no",
      "note": "既存の型にメソッドや振る舞いを後から追加する一般的な仕組みはない。モジュールで包んで関数を書くのが定石。",
      "code": "(* String.shout のような追加はできない。\n   shout s という自由関数で済ませる *)\nlet shout s = String.uppercase_ascii s ^ \"!\""
    },
    "python": {
      "status": "partial",
      "note": "クラスへのモンキーパッチは技術的には簡単だがグローバルに効き、ライブラリ間で衝突する。組み込み型 (str 等) はそもそもパッチ不可。",
      "code": "# str には生やせない。自作クラスなら:\n# User.shout = lambda self: self.name.upper() + \"!\"\n# ただしプロセス全体を汚染する"
    },
    "ruby": {
      "status": "partial",
      "note": "オープンクラスで既存クラスにメソッドを追加するのは Ruby の文化 (Rails の 1.day.ago 等)。ただしグローバル汚染になる。Refinements を使えばスコープ限定できるが実際はあまり使われない。",
      "code": "class String\n  def shout\n    upcase + \"!\"\n  end\nend\n\"hello\".shout # 動くがグローバルに効く"
    },
    "c": {
      "status": "no",
      "note": "メソッドという概念自体がない。関数を書くだけ。",
      "code": "/* shout(str) という関数を書くだけ。\n   拡張という概念はない */"
    },
    "julia": {
      "status": "yes",
      "note": "多重ディスパッチでは「既存の関数に、既存の型への新しいメソッドを追加する」のが言語の標準スタイル。型の所有者でなくても拡張できる。",
      "code": "Base.uppercase(s::MyType) = ... # 既存関数を拡張\nshout(s::AbstractString) = uppercase(s) * \"!\"\n# あらゆる文字列型に効く"
    },
    "elixir": {
      "status": "partial",
      "note": "プロトコルの実装を既存の型に追加できる。ただし追加できるのはプロトコルで宣言された振る舞いのみ。任意のメソッド追加はモジュールシステム上できない。",
      "code": "defimpl String.Chars, for: MyStruct do\n  def to_string(s), do: s.name\nend\n# to_string(%MyStruct{}) が通るようになる"
    },
    "clojure": {
      "status": "yes",
      "note": "プロトコルやマルチメソッドで、既存の型 (Java の型含む) に後から振る舞いを追加できる。extend-type / extend-protocol が言語の標準機能。",
      "code": "(defprotocol Shoutable\n  (shout [x]))\n\n(extend-type java.lang.String\n  Shoutable\n  (shout [s] (str (.toUpperCase s) \"!\")))\n\n(shout \"hello\") ; => \"HELLO!\""
    },
    "dart": {
      "status": "yes",
      "note": "extension メソッド (Dart 2.7〜) で既存の型にメソッド構文で呼べる拡張を追加できる。スコープは import で制御され安全。",
      "code": "extension ShoutExt on String {\n  String shout() => toUpperCase() + \"!\";\n}\n\n\"hello\".shout() // \"HELLO!\""
    },
    "zig": {
      "status": "no",
      "note": "メソッドという言語機能がなく (名前空間つきの関数があるだけ)、既存の宣言に後から追加する仕組みもない。",
      "code": "fn shout(s: []const u8, buf: []u8) []const u8 {\n    // 自由関数として書くのみ。\n    // s.shout() のような構文は言語にない\n    const up = std.ascii.upperString(buf, s);\n    return up;\n}"
    },
    "idris": {
      "status": "partial",
      "note": "インターフェース (型クラス相当) の実装を既存の型に追加でき、メソッド構文に近い呼び出しができる。",
      "code": "interface Shout a where\n  shout : a -> String\n\nShout String where\n  shout s = toUpper s ++ \"!\"\n-- shout \"hello\" で呼べる"
    },
    "agda": {
      "status": "partial",
      "note": "instance arguments で型クラス風の振る舞いを追加できるが、利便性は Haskell 系に劣る。",
      "code": "-- record ベースの instance で\n-- 型クラス風の拡張は可能"
    },
    "lean": {
      "status": "partial",
      "note": "型クラスのインスタンスを既存の型に定義でき、ドット記法は型の namespace に定義した関数でも使える。",
      "code": "def String.shout (s : String) : String :=\n  s.toUpper ++ \"!\"\n\n#eval \"hello\".shout -- \"HELLO!\""
    }
  }
});

EXPRESSIONS.push({
  "id": "named-arguments",
  "title": "名前付き引数・デフォルト引数",
  "subtitle": "f(port = 8080, host = \"localhost\") のように、意味を明示して渡す",
  "description": "引数が多い関数で connect(\"x\", 8080, true, false) は読めない。名前付き引数があれば呼び出しが自己説明的になり、デフォルト引数があれば「ほぼ決まっている値」を省略できる。ない言語ではビルダーパターンやオプション構造体で代用する。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "言語機能としてはないが、オブジェクト分割代入で事実上の名前付き引数がイディオムとして定着している。デフォルト値も書ける。",
      "code": "function connect({\n  host = \"localhost\",\n  port = 8080,\n}: { host?: string; port?: number }) { /* ... */ }\n\nconnect({ port: 3000 }); // 実用的にはほぼ名前付き引数"
    },
    "rust": {
      "status": "no",
      "note": "名前付き引数もデフォルト引数もない。ビルダーパターンや Options 構造体で代用するのが文化。",
      "code": "// 言語機能はない。builder で代用:\nlet conn = Connection::builder()\n    .host(\"localhost\")\n    .port(8080)\n    .connect();"
    },
    "go": {
      "status": "no",
      "note": "ない。functional options パターン (f(WithPort(8080))) か構造体で渡すのが定石。",
      "code": "type Config struct {\n    Host string\n    Port int\n}\nfunc Connect(c Config) { /* ... */ }\n\nConnect(Config{Port: 3000}) // 構造体でごまかす"
    },
    "csharp": {
      "status": "yes",
      "note": "名前付き引数もオプション引数 (デフォルト値) も言語機能としてある。",
      "code": "void Connect(string host = \"localhost\", int port = 8080) { }\n\nConnect(port: 3000); // 名前を付けて渡せる"
    },
    "cpp": {
      "status": "no",
      "note": "どちらもない。関数のデフォルト引数だけはある (ただし名前付きでは渡せない)。集約初期化の指示初期化子 (C++20〜) は構造体限定。",
      "code": "void connect(std::string host = \"localhost\", int port = 8080);\nconnect(\"x\", 3000);\n// connect(port = 3000) のような名前付きは不可能"
    },
    "swift": {
      "status": "yes",
      "note": "引数ラベルは言語の根幹で、ほぼすべての呼び出しが名前つき。デフォルト値も書ける。呼び出しの読みやすさを強制する設計。",
      "code": "func connect(to host: String = \"localhost\", port: Int = 8080) { }\n\nconnect(port: 3000) // ラベルは必須"
    },
    "java": {
      "status": "no",
      "note": "ない。引数の多いコンストラクタにはビルダーパターンが定番化している (Lombok の @Builder 等)。",
      "code": "// 言語機能はない。builder で代用:\nConnection.builder()\n    .host(\"localhost\")\n    .port(8080)\n    .build();"
    },
    "kotlin": {
      "status": "yes",
      "note": "名前付き引数とデフォルト引数は言語の売り。ビルダーを書く必要がほぼ消える。",
      "code": "fun connect(host: String = \"localhost\", port: Int = 8080) { }\n\nconnect(port = 3000)"
    },
    "scala": {
      "status": "yes",
      "note": "名前付き引数とデフォルト引数の両方がある。case class の copy と組み合わせた設定変更も便利。",
      "code": "def connect(host: String = \"localhost\", port: Int = 8080): Unit = ()\n\nconnect(port = 3000)"
    },
    "moonbit": {
      "status": "yes",
      "note": "ラベル付き引数と省略可能引数の仕組みがある。",
      "code": "fn connect(host~ : String = \"localhost\", port~ : Int = 8080) -> Unit {\n  println(host)\n  println(port)\n}\n\nfn main {\n  connect(port=3000) // ラベルを付けて渡せる\n}"
    },
    "php": {
      "status": "yes",
      "note": "PHP 8.0 で名前付き引数が導入された。デフォルト引数は古くからある。",
      "code": "function connect(string $host = \"localhost\", int $port = 8080) {}\n\nconnect(port: 3000); // PHP 8.0〜"
    },
    "haskell": {
      "status": "no",
      "note": "ない。レコードを引数に取るスタイルか、default-args 的なライブラリで代用する。",
      "code": "-- レコードで代用するのが定石:\ndata Config = Config\n  { host :: String\n  , port :: Int\n  }\ndefaultConfig = Config \"localhost\" 8080\n\nconnect defaultConfig { port = 3000 }"
    },
    "fsharp": {
      "status": "partial",
      "note": "メソッド (.NET メンバ) では名前付き引数とオプション引数が使えるが、通常の F# 関数 (カリー化された関数) では使えない。",
      "code": "type Conn() =\n    static member Connect(?host: string, ?port: int) = ()\n\nConn.Connect(port = 3000) // メンバなら可能\n// 普通の let 関数では不可能"
    },
    "ocaml": {
      "status": "yes",
      "note": "ラベル付き引数とオプション引数は言語の中核機能。関数型言語では稀有な充実ぶり。",
      "code": "let connect ?(host = \"localhost\") ?(port = 8080) () = ()\n\nconnect ~port:3000 ()"
    },
    "python": {
      "status": "yes",
      "note": "この機能の代名詞。キーワード引数、デフォルト値、* で強制的にキーワード専用にする仕組みまである。",
      "code": "def connect(host=\"localhost\", port=8080):\n    pass\n\nconnect(port=3000)  # 順不同・省略自由"
    },
    "ruby": {
      "status": "yes",
      "note": "キーワード引数とデフォルト値がある。ハッシュで渡す文化も古くからあった。",
      "code": "def connect(host: \"localhost\", port: 8080)\nend\n\nconnect(port: 3000)"
    },
    "c": {
      "status": "no",
      "note": "ない。構造体で設定を渡すか、マクロの荒技でごまかす。",
      "code": "/* 言語機能はない。構造体で渡す: */\nstruct config { const char *host; int port; };\nconnect((struct config){ .port = 3000 });\n/* 指示初期化子で擬似的に */"
    },
    "julia": {
      "status": "yes",
      "note": "セミコロン以降がキーワード引数で、デフォルト値も書ける。多重ディスパッチと組み合わさって強力。",
      "code": "function connect(; host=\"localhost\", port=8080)\nend\n\nconnect(port=3000)"
    },
    "elixir": {
      "status": "partial",
      "note": "キーワードリストで渡す文化はあるが、言語的にはただのリストなのでタイポや未対応キーは実行時まで気づけない。デフォルト引数はある。",
      "code": "def connect(opts \\\\ []) do\n  host = Keyword.get(opts, :host, \"localhost\")\n  port = Keyword.get(opts, :port, 8080)\nend\n\nconnect(port: 3000)"
    },
    "clojure": {
      "status": "partial",
      "note": "マップ分割束縛でイディオムとしては実現できるが、言語の引数システムとしては存在しない。",
      "code": "(defn connect [& {:keys [host port]\n                  :or {host \"localhost\" port 8080}}])\n\n(connect :port 3000)"
    },
    "dart": {
      "status": "yes",
      "note": "{ } で囲んだ名前付き引数が言語の中核。Flutter のウィジェット記法はこれで成り立っている。required や デフォルト値も書ける。",
      "code": "void connect({String host = \"localhost\", int port = 8080}) {}\n\nconnect(port: 3000);"
    },
    "zig": {
      "status": "no",
      "note": "関数のオーバーロードすらない言語なので、名前付き引数もない。オプション構造体を渡すのが定石。",
      "code": "const ConnectOptions = struct {\n    host: []const u8 = \"localhost\",\n    port: u16 = 8080,\n};\nfn connect(opts: ConnectOptions) void { /* ... */ }\n// connect(.{ .port = 3000 }) で実用上これで済む"
    },
    "idris": {
      "status": "yes",
      "note": "名前付き引数での適用が言語機能としてあり、暗黙引数の仕組みも強力。",
      "code": "connect : (host : String) -> (port : Nat) -> IO ()\n-- connect {port = 3000} のように名前で指定できる"
    },
    "agda": {
      "status": "yes",
      "note": "名前付き引数での適用が可能。暗黙引数 {} の仕組みはデフォルト引数以上に強力。",
      "code": "connect : (host : String) → (port : Nat) → IO ⊤\n-- connect {port = 3000} のように名前で指定できる"
    },
    "lean": {
      "status": "yes",
      "note": "名前付き引数 (x := v) とデフォルト値・自動パラメータの仕組みがある。",
      "code": "def connect (host : String := \"localhost\") (port : Nat := 8080) : IO Unit :=\n  pure ()\n\n-- connect (port := 3000) と呼べる"
    }
  }
});

EXPRESSIONS.push({
  "id": "generics",
  "title": "ジェネリクス (型パラメータ多相)",
  "subtitle": "型でパラメータ化された、型安全な再利用コードを書く",
  "description": "List<T> や fn max<T>(...) のように、型を引数に取る型・関数。同じ機構でも実装方式が違う: C++/Rust は特殊化 (単相化)、C#/Dart は reified (実行時に型が残る)、Java/Kotlin/Scala は型消去 (実行時にパラメータが消える)。この違いは実行時の振る舞いに効いてくる。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "ジェネリクスは型レベルでは完全で、制約・条件型との組み合わせで非常に強力。ただし型消去があるので実行時に T は残らない。",
      "code": "function first<T>(xs: T[]): T | undefined {\n  return xs[0];\n}\nconst n = first([1, 2, 3]); // number | undefined と推論"
    },
    "rust": {
      "status": "yes",
      "note": "ジェネリクス + トレイト境界が言語の中核。単相化されるので実行時コストはゼロだが、コンパイル時間とバイナリサイズは増える。",
      "code": "fn first<T>(xs: &[T]) -> Option<&T> {\n    xs.first()\n}\n// first::<i32> と first::<String> は別コードに展開される"
    },
    "go": {
      "status": "yes",
      "note": "Go 1.18 で導入。制約 (constraints) で型を絞れる。シンプルだが、メソッドに型パラメータを持たせられない等の制限は残る。",
      "code": "func First[T any](xs []T) (T, bool) {\n    var zero T\n    if len(xs) == 0 {\n        return zero, false\n    }\n    return xs[0], true\n}"
    },
    "csharp": {
      "status": "yes",
      "note": "reified generics で実行時にも型パラメータが残り、typeof(T) や T の再キャストが正確に動く。制約も豊富。",
      "code": "T First<T>(List<T> xs)\n{\n    Console.WriteLine(typeof(T)); // 実行時に型が分かる\n    return xs[0];\n}"
    },
    "cpp": {
      "status": "yes",
      "note": "テンプレートはチューリング完全で、ジェネリクスを超えたメタプログラミング装置。Concepts (C++20〜) で制約も書ける。エラーメッセージは改善途上。",
      "code": "template <typename T>\nT first(const std::vector<T>& xs) {\n    return xs.front();\n}\n// 使用ごとに特殊化 (単相化) される"
    },
    "swift": {
      "status": "yes",
      "note": "ジェネリクスは充実しており、プロトコル制約や where 節で精緻に書ける。Opaque 型 (some P) との使い分けもある。",
      "code": "func first<T>(_ xs: [T]) -> T? {\n    xs.first\n}"
    },
    "java": {
      "status": "yes",
      "note": "ジェネリクスはあるが型消去のため、実行時に T を知ることはできない。new T() や T[] の生成ができない制限として現れる。",
      "code": "<T> T first(List<T> xs) {\n    return xs.get(0);\n}\n// 実行時には T は消えている (型消去)"
    },
    "kotlin": {
      "status": "yes",
      "note": "Java のジェネリクスを改善した設計。型消去は残るが、inline 関数 + reified で実行時に型を知る抜け道がある。",
      "code": "fun <T> first(xs: List<T>): T = xs[0]\n\ninline fun <reified T> isInstance(x: Any) = x is T\n// reified なら実行時に T が分かる"
    },
    "scala": {
      "status": "yes",
      "note": "型パラメータは強力で、型消去はあるが TypeTag や Scala 3 の TypeTest で補える。変位指定 (+T/-T) も宣言側で書ける。",
      "code": "def first[T](xs: List[T]): T = xs.head"
    },
    "moonbit": {
      "status": "yes",
      "note": "ジェネリクスがあり、[T] のように型パラメータを書く。トレイト境界で制約できる。",
      "code": "fn first[T](xs : Array[T]) -> T? {\n  if xs.length() == 0 { None } else { Some(xs[0]) }\n}"
    },
    "php": {
      "status": "no",
      "note": "言語レベルのジェネリクスは存在しない (議論は長年あるが未導入)。PHPStan/Psalm のアノテーションでのみ静的に表現できる。",
      "code": "/**\n * @template T\n * @param list<T> $xs\n * @return T\n */\nfunction first(array $xs) {\n    return $xs[0]; // 静的チェッカ上だけの型パラメータ\n}"
    },
    "haskell": {
      "status": "yes",
      "note": "パラメトリック多相は言語の土台。型クラス制約との組み合わせで表現力は最高級。",
      "code": "first :: [a] -> Maybe a\nfirst []    = Nothing\nfirst (x:_) = Just x"
    },
    "fsharp": {
      "status": "yes",
      "note": "ジェネリクスは .NET 基盤の上で完全に使え、型推論でほぼ書かずに済む。statically resolved type parameters というコンパイル時限定の仕組みもある。",
      "code": "let first (xs: 'T list) : 'T option =\n    List.tryHead xs\n// 型注釈を書かなくても推論される"
    },
    "ocaml": {
      "status": "yes",
      "note": "パラメトリック多相は言語の土台で、注釈なしで完全に推論される。",
      "code": "let first = function\n  | [] -> None\n  | x :: _ -> Some x\n(* val first : 'a list -> 'a option と推論 *)"
    },
    "python": {
      "status": "yes",
      "note": "typing.Generic と TypeVar で静的チェッカ向けのジェネリクスが書ける。3.12 からは専用構文もある。実行時強制はない。",
      "code": "def first[T](xs: list[T]) -> T | None:  # Python 3.12〜\n    return xs[0] if xs else None"
    },
    "ruby": {
      "status": "no",
      "note": "言語本体にジェネリクスはない。RBS シグネチャにはあるが、実行時とは無関係の別ファイル。",
      "code": "def first(xs)\n  xs[0] # 型パラメータという概念がない\nend"
    },
    "c": {
      "status": "no",
      "note": "ない。void* キャストかプリプロセッサで擬似的に実現する。C11 の _Generic は型ごとのディスパッチが書けるが貧弱。",
      "code": "/* void* で諦めるのが定石: */\nvoid *first(void *xs, size_t elem_size) {\n    return xs; /* 型安全はない */\n}"
    },
    "julia": {
      "status": "yes",
      "note": "パラメトリック型が言語の中核で、Array{T} のように型が実行時にも存在する。多重ディスパッチと統合されている。",
      "code": "function first_or_nothing(xs::Vector{T})::Union{T,Nothing} where T\n    isempty(xs) ? nothing : xs[1]\nend\n# T は実行時にも意味を持つ"
    },
    "elixir": {
      "status": "partial",
      "note": "typespec で list(t) のようなジェネリクス風の記述はできるが、強制は Dialyzer 任せで言語本体は型を持たない。",
      "code": "@spec first(list(t)) :: t | nil when t: var\ndef first([h | _]), do: h\ndef first([]), do: nil"
    },
    "clojure": {
      "status": "no",
      "note": "動的型付けで、ジェネリクスという概念はない (JVM 相互運用で型消去済みのものを使うだけ)。",
      "code": "(defn first-or-nil [xs]\n  (first xs))\n;; 型パラメータの概念はない"
    },
    "dart": {
      "status": "yes",
      "note": "reified generics で、実行時にも型パラメータが残る。List<int> は実行時にも List<int> として振る舞う。",
      "code": "T first<T>(List<T> xs) => xs.first;\n\nvoid main() {\n  print(<int>[] is List<String>); // false — 実行時に型が残る\n}"
    },
    "zig": {
      "status": "yes",
      "note": "comptime で型を受け取る関数がそのままジェネリクスになる。言語の発想として最もシンプルな部類。",
      "code": "fn first(comptime T: type, xs: []const T) ?T {\n    if (xs.len == 0) return null;\n    return xs[0];\n}\n// first(i32, slice) のように呼ぶ"
    },
    "idris": {
      "status": "yes",
      "note": "依存型言語なので型は普通の引数。ジェネリクスというより「型を返す関数」が自然に書ける。",
      "code": "first : List a -> Maybe a\nfirst [] = Nothing\nfirst (x :: _) = Just x"
    },
    "agda": {
      "status": "yes",
      "note": "依存型言語なので型パラメータは普通の引数。最も自然にジェネリクスが書ける部類。",
      "code": "first : {A : Set} → List A → Maybe A\nfirst [] = nothing\nfirst (x ∷ xs) = just x"
    },
    "lean": {
      "status": "yes",
      "note": "型パラメータは普通の引数で、型クラス制約との組み合わせも強力。",
      "code": "def first {α : Type} : List α → Option α\n  | [] => none\n  | x :: _ => some x"
    }
  }
});

EXPRESSIONS.push({
  "id": "repl",
  "title": "REPL・対話的実行",
  "subtitle": "式を打ち込んで即実行しながら開発できるか",
  "description": "REPL (Read-Eval-Print Loop) があると、ライブラリの挙動確認やプロトタイピングが爆速になる。Lisp 系では「REPL 駆動開発」が中心のワークフロー。コンパイル言語では公式 REPL がないか、あっても実用度が低いことが多い。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "Node.js の REPL は素の JS しか食わない。ts-node や tsx の REPL を使えば一応対話実行できるが、型の恩恵は限定的。",
      "code": "$ npx tsx\n> const x: number = 1\n> x * 2\n2"
    },
    "rust": {
      "status": "no",
      "note": "公式 REPL はない。サードパーティの evcxr はあるが、コンパイル言語なので体験はスクリプト言語に遠く及ばない。",
      "code": "// 公式 REPL はない。\n// evcxr (サードパーティ) なら対話できる"
    },
    "go": {
      "status": "no",
      "note": "公式 REPL はない。yaegi (インタプリタ) を使う手はあるが標準ではない。「書いて go run」が文化。",
      "code": "// 公式 REPL はない。\n// go run で回すのが文化"
    },
    "csharp": {
      "status": "yes",
      "note": "C# Interactive (csi) や dotnet script、Visual Studio の Interactive ウィンドウがあり、公式が用意した対話環境が使える。",
      "code": "$ csi\n> var x = 10;\n> x * 2\n20"
    },
    "cpp": {
      "status": "no",
      "note": "公式 REPL はない。CERN の Cling というインタプリタは存在するが特殊用途。",
      "code": "// 公式 REPL はない (Cling という例外はある)"
    },
    "swift": {
      "status": "yes",
      "note": "swift コマンドに REPL が付属し、Playgrounds という対話的な実行環境も公式。",
      "code": "$ swift\n  1> let x = 10\n  2> x * 2\n// => 20"
    },
    "java": {
      "status": "yes",
      "note": "JShell (JDK 9〜) が公式 REPL として同梱。クラスパスを通してライブラリの実験もできる。",
      "code": "$ jshell\njshell> int x = 10;\njshell> x * 2\n// ==> 20"
    },
    "kotlin": {
      "status": "yes",
      "note": "kotlin コマンドに REPL が付属。スクリプト (.kts) としての実行も公式サポート。",
      "code": "$ kotlin\n>>> val x = 10\n>>> x * 2\n20"
    },
    "scala": {
      "status": "yes",
      "note": "scala コマンドの REPL は古くからの名物で、scala-cli では依存ライブラリを宣言してそのまま実験できる。",
      "code": "$ scala\nscala> val x = 10\nscala> x * 2\n// val res0: Int = 20"
    },
    "moonbit": {
      "status": "no",
      "note": "公式 REPL は現時点でない。オンラインの playground で試す形になる。",
      "code": "// 公式 REPL はない (playground はある)"
    },
    "php": {
      "status": "yes",
      "note": "php -a で対話モードが起動する。psysh (サードパーティ) なら補完つきの本格的な REPL。",
      "code": "$ php -a\nphp > $x = 10;\nphp > echo $x * 2;\n20"
    },
    "haskell": {
      "status": "yes",
      "note": "GHCi は最高級の REPL のひとつ。:type で型を調べ、:reload で編集を反映しながら開発できる。",
      "code": "$ ghci\nghci> let x = 10\nghci> x * 2\n20\nghci> :type x\nx :: Num a => a"
    },
    "fsharp": {
      "status": "yes",
      "note": "F# Interactive (FSI) は言語の中心的なワークフローで、.fsx スクリプトはそのまま実行できる。.NET のライブラリも #r で読み込める。",
      "code": "$ dotnet fsi\n> let x = 10;;\n> x * 2;;\n// val it: int = 20"
    },
    "ocaml": {
      "status": "yes",
      "note": "公式トップレベルに加え、utop という高機能 REPL が標準的に使われる。",
      "code": "$ utop\nutop # let x = 10;;\nutop # x * 2;;\n- : int = 20"
    },
    "python": {
      "status": "yes",
      "note": "REPL の代名詞。ipython や jupyter notebook への発展もあり、対話的な試行は言語文化の中心。",
      "code": "$ python\n>>> x = 10\n>>> x * 2\n20"
    },
    "ruby": {
      "status": "yes",
      "note": "irb は標準添付で、Rails では rails console が「本番 DB に繋いだ REPL」として使われるほど文化に根づいている。",
      "code": "$ irb\nirb> x = 10\nirb> x * 2\n# => 20"
    },
    "c": {
      "status": "no",
      "note": "REPL はない。コンパイルして実行する以外のワークフローはない。",
      "code": "/* REPL はない */"
    },
    "julia": {
      "status": "yes",
      "note": "REPL は最高級で、パッケージモード・シェルモード・ヘルプモードを内蔵。Revise.jl と組み合わせた対話開発は言語の中心的体験。",
      "code": "$ julia\njulia> x = 10\njulia> x * 2\n20\njulia> ] # パッケージモードに入る"
    },
    "elixir": {
      "status": "yes",
      "note": "iex は強力で、再コンパイルや型情報の参照、プロセスの観察までできる。phoenix では本番に接続した iex を使うこともある。",
      "code": "$ iex\niex> x = 10\niex> x * 2\n20"
    },
    "clojure": {
      "status": "yes",
      "note": "REPL 駆動開発はこの言語の心臓。エディタから式を REPL に送って即評価するのが標準ワークフロー。nREPL エコシステムも成熟。",
      "code": "$ clj\nuser=> (def x 10)\nuser=> (* x 2)\n20"
    },
    "dart": {
      "status": "no",
      "note": "公式のローカル REPL はない。DartPad (Web) か、テスト・main 関数で試す形になる。",
      "code": "// 公式 REPL はない (DartPad は Web 上に存在)"
    },
    "zig": {
      "status": "no",
      "note": "REPL はない。zig build run かテストで確認する。",
      "code": "// REPL はない"
    },
    "idris": {
      "status": "yes",
      "note": "REPL が開発の中心で、ホール (?) の型を対話的に調べながらプログラムを組み立てるワークフロー。",
      "code": "$ idris2\nMain> :t (+ 1)\n-- 型を対話的に調べられる"
    },
    "agda": {
      "status": "partial",
      "note": "REPL というより、Emacs の agda-mode でエディタ内のホールを対話的に埋めていく独自のワークフロー。対話性は高いが形が特殊。",
      "code": "-- Emacs 上で C-c C-l で読み込み、\n-- ホール {!!} を対話的に埋めていく"
    },
    "lean": {
      "status": "partial",
      "note": "REPL は弱いが、#eval や #check をエディタ内で即評価するワークフローが発達している (infoview が対話的)。",
      "code": "#eval 1 + 1 -- エディタ上で結果が見える\n#check Nat.add -- 型もその場で見える"
    }
  }
});

EXPRESSIONS.push({
  "id": "linear-types",
  "title": "線形型 (use-once の型)",
  "subtitle": "「この値はちょうど1回だけ使わなければならない」を型で強制する",
  "description": "所有権は「値を持てるのは1カ所」だが、線形型はさらに「捨ててはいけない、必ずちょうど1回使え」を強制する。ファイルハンドルの close 忘れや、プロトコルの手順踏み忘れまでコンパイル時に防げる。実用言語ではほぼ未踏のフロンティア。Rust の所有権は「最大1回 (捨ててよい)」= アフィンに近い。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "ない。使い忘れ・使いすぎは実行時まで分からない。",
      "code": "// 概念がない"
    },
    "rust": {
      "status": "partial",
      "note": "所有権 + move セマンティクスで「最大1回しか使えない (捨ててもよい)」= アフィンな性質は得られる。ただし「必ず使わなければならない (ちょうど1回)」は強制できない。#[must_use] は警告止まり。",
      "code": "fn consume(x: String) {\n    // x は move されるので呼び出し側はもう使えない\n}\n// しかし consume 内で drop してもコンパイルは通る\n// (線形型なら「使い切る」ことが強制される)"
    },
    "go": {
      "status": "no",
      "note": "ない。Close 忘れは vet やレビュー頼み。",
      "code": "// 概念がない"
    },
    "csharp": {
      "status": "no",
      "note": "ない。IDisposable の using は「最後に dispose する」約束だが、使い回しの禁止や dispose 忘れの完全な防止にはならない。",
      "code": "// 概念がない"
    },
    "cpp": {
      "status": "partial",
      "note": "move-only 型 (unique_ptr 等) で「コピー不可」は表現できるが、「必ず使い切る」強制はない。RAII で解放は保証されるものの線形性とは別物。",
      "code": "// move-only は作れるが、\n// 「必ず消費しなければならない」は強制できない"
    },
    "swift": {
      "status": "partial",
      "note": "move-only 型 (~Copyable) が Swift に導入されつつあり、deinit つきの非コピー型で消費を制御できる。ただし完全な線形性の強制ではない。",
      "code": "struct File: ~Copyable { // コピー不可にできる\n    var fd: Int32\n    deinit { close(fd) } // 非コピー型は deinit を持てる\n}\n\nfunc use(_ f: consuming File) {\n    // f は move され、ここで所有権が消費される\n} // ただし「必ず使い切る」線形性の強制ではない"
    },
    "java": {
      "status": "no",
      "note": "ない。try-with-resources は解放の自動化であって、使用回数の制御ではない。",
      "code": "// 概念がない"
    },
    "kotlin": {
      "status": "no",
      "note": "ない。use 拡張は close の自動化であって線形性ではない。",
      "code": "// 概念がない"
    },
    "scala": {
      "status": "no",
      "note": "言語機能としてはない。cats-effect の Resource は解放管理だが、使用回数の強制ではない。",
      "code": "// 概念がない"
    },
    "moonbit": {
      "status": "no",
      "note": "線形型はない。",
      "code": "// 概念がない"
    },
    "php": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "haskell": {
      "status": "partial",
      "note": "GHC 9.0 で LinearTypes 拡張が入り、a %1 -> b のように「ちょうど1回使う関数」を型で書ける。ただし拡張扱いでエコシステムの対応は限定的。",
      "code": "{-# LANGUAGE LinearTypes #-}\nconsume :: FileHandle %1 -> IO ()\n-- ハンドルを捨てることも2回使うこともできない"
    },
    "fsharp": {
      "status": "no",
      "note": "ない。.NET に線形性の概念はない。",
      "code": "// 概念がない"
    },
    "ocaml": {
      "status": "no",
      "note": "ない (研究ではあるが、言語本体には入っていない)。",
      "code": "// 概念がない"
    },
    "python": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "ruby": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "c": {
      "status": "no",
      "note": "ない。free 忘れも二重 free もプログラマの責任。",
      "code": "// 概念がない"
    },
    "julia": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "elixir": {
      "status": "no",
      "note": "ない。ただしプロセス間でメッセージはコピーされ、ミュータブルな参照がないため、そもそも問題の多くが発生しない設計。",
      "code": "// 概念がない (不要に近い設計ではある)"
    },
    "clojure": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "dart": {
      "status": "no",
      "note": "ない。",
      "code": "// 概念がない"
    },
    "zig": {
      "status": "no",
      "note": "ない。defer で解放は書けるが、使用回数の型レベル強制はない。",
      "code": "// 概念がない"
    },
    "idris": {
      "status": "yes",
      "note": "Idris 2 は QTT (量的型理論) ベースで、0/1/ω の使用量が型システムに組み込まれている。線形なリソースプロトコルを直接書ける数少ない言語。",
      "code": "consume : (1 file : File) -> IO ()\n-- file はちょうど1回使わなければならない。\n-- 捨てても2回使ってもコンパイルエラー"
    },
    "agda": {
      "status": "partial",
      "note": "@erased や量の注釈はあるが、完全な線形型システムではない。研究は活発。",
      "code": "-- 完全な線形型はないが、量の概念はある"
    },
    "lean": {
      "status": "no",
      "note": "Lean 4 に線形型はない (参照カウントベースのランタイム)。",
      "code": "-- 概念がない"
    }
  }
});

EXPRESSIONS.push({
  "id": "lazy-evaluation",
  "title": "遅延評価",
  "subtitle": "必要になるまで計算しない。無限リストさえ扱える",
  "description": "遅延評価 (lazy evaluation) では、式は値が必要になるまで評価されない。無限のフィボナッチ列をそのまま定義したり、高コストな計算を「使われなければタダ」にできる。Haskell は言語全体が遅延、その他は lazy キーワードや遅延シーケンスで opt-in する形が多い。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "ジェネレータ (function*) で遅延シーケンスは作れるが、言語のデフォルトは正格。無限列もジェネレータなら書ける。",
      "code": "function* fibs(): Generator<number> {\n  let [a, b] = [0, 1];\n  while (true) { yield a; [a, b] = [b, a + b]; }\n}\n// 必要な分だけ take する。ただし opt-in"
    },
    "rust": {
      "status": "partial",
      "note": "イテレータは遅延で、map/filter のチェーンは消費されるまで何も計算しない。ただし言語の評価自体は正格。",
      "code": "let fibs = std::iter::successors(Some((0u64, 1u64)), |(a, b)| {\n    Some((*b, a + b))\n});\nlet first10: Vec<_> = fibs.map(|(a, _)| a).take(10).collect();\n// イテレータは遅延。ただし言語の評価は正格"
    },
    "go": {
      "status": "partial",
      "note": "Go 1.23 の iter パッケージと range-over-func で遅延シーケンスが標準入りした。ただし言語の評価は正格。",
      "code": "func Fibs(yield func(int) bool) {\n    a, b := 0, 1\n    for {\n        if !yield(a) { return }\n        a, b = b, a+b\n    }\n}\n// range over func で必要な分だけ消費できる"
    },
    "csharp": {
      "status": "partial",
      "note": "IEnumerable は遅延で、yield return や LINQ のパイプラインは消費されるまで実行されない。Lazy<T> も標準。",
      "code": "IEnumerable<int> Fibs() {\n    int a = 0, b = 1;\n    while (true) { yield return a; (a, b) = (b, a + b); }\n}\n// Take(10) した分だけ計算される"
    },
    "cpp": {
      "status": "partial",
      "note": "C++20 の ranges::views は遅延評価で、filter や transform の合成は消費時に計算される。コルーチンで無限列も書けるが式自体は正格。",
      "code": "auto fibs = std::views::iota(0)\n          | std::views::transform([](int n) { return fib(n); });\n// 範囲の要素は参照されるまで計算されない"
    },
    "swift": {
      "status": "partial",
      "note": "lazy プロパティや LazySequence があり、コレクションの lazy プロパティでチェーンを遅延化できる。ただしデフォルトは正格。",
      "code": "let result = (0...).lazy\n    .map(fib)\n    .prefix(10)\n// lazy を付けた部分だけ遅延"
    },
    "java": {
      "status": "partial",
      "note": "Stream は遅延評価で、中間操作は終端操作が来るまで実行されない。ただし言語の評価は正格。",
      "code": "Stream.iterate(new int[]{0, 1}, f -> new int[]{f[1], f[0] + f[1]})\n      .map(f -> f[0])\n      .limit(10)\n      .toList(); // limit した分だけ計算"
    },
    "kotlin": {
      "status": "partial",
      "note": "Sequence は遅延で、generateSequence で無限列も書ける。lazy デリゲートでプロパティの初期化遅延も言語機能。",
      "code": "val fibs = generateSequence(0 to 1) { (a, b) -> b to (a + b) }\n    .map { it.first }\n\nfibs.take(10).toList() // take した分だけ計算"
    },
    "scala": {
      "status": "partial",
      "note": "lazy val は言語機能で、LazyList やイテレータのチェーンは遅延。ただし評価戦略のデフォルトは正格。",
      "code": "val fibs: LazyList[BigInt] =\n  BigInt(0) #:: fibs.scan(BigInt(1))(_ + _)\n\nfibs.take(10).toList // 無限列も平気"
    },
    "moonbit": {
      "status": "no",
      "note": "配列や標準の処理は正格が基本で、言語レベルの遅延機構は限定的。",
      "code": "// 正格評価が基本"
    },
    "php": {
      "status": "partial",
      "note": "ジェネレータ (yield) で遅延シーケンスを書ける。ただしそれ以外の言語評価は正格で、ライブラリも正格文化。",
      "code": "function fibs() {\n    $a = 0; $b = 1;\n    while (true) { yield $a; [$a, $b] = [$b, $a + $b]; }\n}\n// foreach で必要な分だけ消費"
    },
    "haskell": {
      "status": "yes",
      "note": "言語全体が遅延評価。無限リストは日常で、必要な分だけ計算されるのがデフォルト。if さえライブラリ関数として書ける。",
      "code": "fibs :: [Integer]\nfibs = 0 : 1 : zipWith (+) fibs (tail fibs)\n\ntake 10 fibs -- 無限リストから必要な分だけ"
    },
    "fsharp": {
      "status": "partial",
      "note": "seq (IEnumerable) は遅延で、lazy キーワードで任意の式を遅延化できる。ただしデフォルトは正格。",
      "code": "let rec fibs =\n    seq {\n        yield 0\n        yield! Seq.zip fibs (Seq.tail fibs)\n              |> Seq.map (fun (a, b) -> a + b)\n    }"
    },
    "ocaml": {
      "status": "partial",
      "note": "lazy キーワードと Lazy.force が言語に組み込み。Seq 型 (遅延シーケンス) も標準。ただしデフォルトは正格。",
      "code": "let rec fibs = lazy (\n  Seq.Cons (0, lazy (Seq.append (lazy fibs) fibs))\n)\n(* lazy は組み込み。ただし式の評価は正格 *)"
    },
    "python": {
      "status": "partial",
      "note": "ジェネレータは遅延で itertools も充実。ただし言語全体は正格で、コレクション操作のデフォルトは eager。",
      "code": "def fibs():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b\n\nfrom itertools import islice\nlist(islice(fibs(), 10)) # 必要な分だけ"
    },
    "ruby": {
      "status": "partial",
      "note": "Enumerator::Lazy で遅延チェーンが書ける。ただし opt-in で、普段の map/select は eager。",
      "code": "fibs = Enumerator.produce([0, 1]) { |a, b| [b, a + b] }\nfibs.lazy.map(&:first).first(10)\n# lazy を付けた時だけ遅延"
    },
    "c": {
      "status": "no",
      "note": "遅延評価の概念はない。すべて手で状態機械を書く。",
      "code": "/* 概念がない */"
    },
    "julia": {
      "status": "partial",
      "note": "ジェネレータや Iterators は遅延で、Broadcast.lazy 等もある。ただしデフォルトは正格。",
      "code": "fibs = Iterators.iterated(x -> (x[2], x[1] + x[2]), (0, 1))\nfirst_n = Iterators.take((x[1] for x in fibs), 10)\ncollect(first_n) # 必要な分だけ"
    },
    "elixir": {
      "status": "partial",
      "note": "Stream モジュールは遅延で、無限列も Stream.iterate で書ける。ただし Enum は正格で、Stream は明示的な選択。",
      "code": "fibs = Stream.iterate({0, 1}, fn {a, b} -> {b, a + b} end)\n\nfibs |> Stream.map(&elem(&1, 0)) |> Enum.take(10)\n# take した分だけ計算される"
    },
    "clojure": {
      "status": "yes",
      "note": "lazy-seq がコアライブラリの心臓で、map/filter/iterate などのシーケンス操作はデフォルトで遅延。無限列は日常。ただしデータ構造そのものは正格。",
      "code": "(def fibs\n  (map first (iterate (fn [[a b]] [b (+ a b)]) [0 1])))\n\n(take 10 fibs) ; 無限列から必要な分だけ"
    },
    "dart": {
      "status": "partial",
      "note": "sync*/async* ジェネレータで遅延シーケンスを書けるが、コレクション操作のデフォルトは eager。",
      "code": "Iterable<int> fibs() sync* {\n  var a = 0, b = 1;\n  while (true) { yield a; a = b; b = a + b; }\n}\n// take で必要な分だけ"
    },
    "zig": {
      "status": "no",
      "note": "遅延評価の概念はない。すべて明示的に書く。",
      "code": "// 概念がない"
    },
    "idris": {
      "status": "partial",
      "note": "デフォルトは正格だが、Lazy 型と遅延計算の仕組みがあり、無限構造 (Stream) もライブラリにある。",
      "code": "-- Lazy 型で明示的に遅延化できる\n-- デフォルトは正格"
    },
    "agda": {
      "status": "no",
      "note": "正格ではないが標準的な遅延の文化も薄い。余帰納型 (codata) で無限構造は表現できるが、日常的な遅延シーケンス処理の文化ではない。",
      "code": "-- codata で無限構造は書けるが\n-- 遅延評価がデフォルトではない"
    },
    "lean": {
      "status": "partial",
      "note": "Thunk 型で明示的に遅延化できるが、デフォルトは正格。関数型言語としては保守的な設計。",
      "code": "def lazyFib : Thunk Nat :=\n  Thunk.mk fun _ => fib 10 -- force されるまで計算されない"
    }
  }
});

EXPRESSIONS.push({
  "id": "runtime-reflection",
  "title": "リフレクション (実行時の型検査)",
  "subtitle": "実行中のプログラムが自分の構造を調べ、操作できるか",
  "description": "リフレクションは「実行時にクラスの一覧や型のメンバを調べ、動的に呼び出す」力。シリアライザや DI コンテナの土台になる。動的言語では全開、型消去や単相化をする言語では意図的に制限される (バイナリサイズや最適化とのトレードオフ)。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "型はコンパイル時に消去され、実行時に typeof や instanceof で分かるのはごく限定的な情報だけ。reflect-metadata 等は非標準の回避策。",
      "code": "class User { name!: string }\nconst u = new User();\n// 実行時に「User のフィールド一覧」は分からない\n// (型は消えている)"
    },
    "rust": {
      "status": "partial",
      "note": "std::any::TypeId や type_name で限定的な識別はできるが、「構造体のフィールド一覧を実行時に得る」ような機構はない。単相化で型ごとにコードが展開される設計の裏面。",
      "code": "fn name_of<T>(_: &T) -> &'static str {\n    std::any::type_name::<T>()\n}\n// 型の名前は分かるが、メンバの走査はできない"
    },
    "go": {
      "status": "yes",
      "note": "reflect パッケージが標準で、構造体のフィールドやタグを実行時に走査できる。encoding/json など標準ライブラリ自身がこれで動いている。",
      "code": "type User struct {\n    Name string `json:\"name\"`\n}\nt := reflect.TypeOf(User{})\nfor i := 0; i < t.NumField(); i++ {\n    fmt.Println(t.Field(i).Tag.Get(\"json\"))\n}"
    },
    "csharp": {
      "status": "yes",
      "note": "完全なリフレクションがあり、型のメンバの走査・動的呼び出し・動的な型生成 (Reflection.Emit) までできる。DI や ORM の土台。",
      "code": "foreach (var prop in typeof(User).GetProperties())\n    Console.WriteLine($\"{prop.Name}: {prop.PropertyType}\");"
    },
    "cpp": {
      "status": "partial",
      "note": "RTTI (typeid, dynamic_cast) は最低限あるが、メンバの走査はできない。C++26 では静的リフレクションが入る見込みで状況は変わりつつある。",
      "code": "#include <typeinfo>\nstd::cout << typeid(x).name();\n// 名前は分かるが、フィールドの走査はできない\n// (C++26 の静的リフレクションに期待)"
    },
    "swift": {
      "status": "partial",
      "note": "Mirror で値の構造を覗けるが読み取り専用で限定的。メタタイプによる生成くらいで、フルリフレクションは意図的に提供されていない。",
      "code": "let mirror = Mirror(reflecting: user)\nfor child in mirror.children {\n    print(child.label ?? \"?\", child.value)\n}\n// 覗けるが、書き換えたり動的呼出はできない"
    },
    "java": {
      "status": "yes",
      "note": "java.lang.reflect は完全で、メンバの走査・動的呼び出し・プロキシ生成まで可能。Spring や Hibernate の土台。",
      "code": "for (var f : User.class.getDeclaredFields()) {\n    System.out.println(f.getName() + \": \" + f.getType());\n}"
    },
    "kotlin": {
      "status": "yes",
      "note": "kotlin-reflect でプロパティや関数を第一級のオブジェクトとして扱える。KClass による走査も可能。",
      "code": "for (prop in User::class.memberProperties) {\n    println(\"${prop.name}: ${prop.returnType}\")\n}"
    },
    "scala": {
      "status": "partial",
      "note": "JVM のリフレクションは使えるが、Scala 固有の構造 (enum の case 等) には限定的。Scala 3 ではマクロ + Mirror によるコンパイル時の型検査に軸足が移っている。",
      "code": "// Java リフレクションは使えるが、\n// Scala 3 のやり方は compiletime.summonInline 等の\n// コンパイル時の型検査に移行しつつある"
    },
    "moonbit": {
      "status": "no",
      "note": "実行時リフレクションは限定的。コンパイル時の型情報で処理する方向の言語。",
      "code": "// 実行時リフレクションはほぼない"
    },
    "php": {
      "status": "yes",
      "note": "Reflection API は完全で、クラスのメンバ走査・動的呼び出し・属性 (アトリビュート) の読み取りまで実行時にできる。",
      "code": "$ref = new ReflectionClass(User::class);\nforeach ($ref->getProperties() as $prop) {\n    echo $prop->getName();\n}"
    },
    "haskell": {
      "status": "partial",
      "note": "Typeable と Data (syb) で限定的なリフレクションは可能だが、型は実行時にほぼ消去される。設計としてはコンパイル時の型クラスで解決する方向。",
      "code": "import Data.Typeable\nprint (typeOf (Just 1))\n-- 型の表現は得られるが、メンバ走査の文化は薄い"
    },
    "fsharp": {
      "status": "yes",
      "note": ".NET のリフレクションがそのまま使え、さらにクォテーション (式の構造をデータとして得る) という独自の強力な機構もある。",
      "code": "for p in typeof<User>.GetProperties() do\n    printfn \"%s: %O\" p.Name p.PropertyType"
    },
    "ocaml": {
      "status": "no",
      "note": "型は実行時に消去され、構造を実行時に検査する機構はない。これは最適化と表現の自由さのために意図的な設計。",
      "code": "(* 実行時に型の構造を調べる方法はない。\n   型はコンパイル後に消える *)"
    },
    "python": {
      "status": "yes",
      "note": "すべてが実行時に検査可能。inspect モジュールで引数やソースまで調べられ、getattr/setattr で何でも動的に操作できる。",
      "code": "import inspect\nprint(inspect.signature(connect))\nprint([n for n in dir(User) if not n.startswith(\"_\")])"
    },
    "ruby": {
      "status": "yes",
      "note": "すべてが実行時に検査・操作可能。methods でメソッド一覧、define_method で動的定義、method_missing で横取りまでできる。",
      "code": "User.instance_methods(false) # メソッド一覧\nuser.instance_variable_get(:@name)\nUser.send(:define_method, :hi) { \"hi\" }"
    },
    "c": {
      "status": "no",
      "note": "型情報は実行時に完全に消える。構造体のメンバを動的に調べる術はない。",
      "code": "/* 概念がない */"
    },
    "julia": {
      "status": "yes",
      "note": "型は実行時の第一級の値で、fieldnames や fieldtype で構造を調べられる。型そのものを計算して作ることも普通に行われる。",
      "code": "for (n, t) in zip(fieldnames(User), fieldtypes(User))\n    println(n, \"::\", t)\nend"
    },
    "elixir": {
      "status": "partial",
      "note": "モジュールの関数一覧や struct の情報は実行時に調べられるが、typespec の情報は限定的。動的言語なのでそもそも必要性が薄い。",
      "code": "IO.inspect(User.__info__(:functions))\n# 関数一覧は分かる。型の詳細は薄い"
    },
    "clojure": {
      "status": "yes",
      "note": "動的言語として完全で、ns-publics で名前空間の走査、Java リフレクションも素直に使える。マクロと組み合わせてメタな操作が日常。",
      "code": "(keys (ns-publics 'clojure.core))\n(.getName (class x))\n;; 何でも実行時に調べられる"
    },
    "dart": {
      "status": "partial",
      "note": "dart:mirrors はあるが Flutter (AOT) では使えず、実質的にリフレクションなしで開発する文化。コード生成で代替するのがエコシステムの標準。",
      "code": "// dart:mirrors は VM 限定で Flutter では使用不可。\n// 実際は build_runner でのコード生成で代替する"
    },
    "zig": {
      "status": "partial",
      "note": "実行時リフレクションはゼロだが、@typeInfo でコンパイル時に型の完全な構造を検査でき、多くの用途はそちらでカバーされる。",
      "code": "comptime {\n    for (@typeInfo(User).@\"struct\".fields) |f| {\n        @compileLog(f.name);\n    }\n}\n// ただしコンパイル時のみ。実行時には残らない"
    },
    "idris": {
      "status": "no",
      "note": "実行時には型が消去される。コンパイル時に型で語る言語なので、実行時の検査という発想自体が薄い。",
      "code": "-- 型は実行時に消える"
    },
    "agda": {
      "status": "no",
      "note": "実行時リフレクションはない。コンパイル時にすべてを決める言語。",
      "code": "-- 実行時リフレクションはない"
    },
    "lean": {
      "status": "no",
      "note": "実行時には型が消去される。ただしマクロやメタプログラミング層でコンパイル時の型検査は非常に強力。",
      "code": "-- 実行時には消える (コンパイル時は強力)"
    }
  }
});

EXPRESSIONS.push({
  "id": "destructuring",
  "title": "分割代入・分解束縛",
  "subtitle": "タプル・配列・オブジェクト・レコードを分解して変数に取り出す",
  "description": "値を「受け取ると同時に分解する」構文。タプルや配列の要素、オブジェクトのフィールドを代入と同時に個別の変数へ束縛する。残余パターン (rest/spread) やネストした分解まで書けるかが分かれ目で、パターンマッチと一体になっている言語ほど強力。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "配列・オブジェクトの分割代入、残余、ネスト、デフォルト値まですべて書ける。",
      "code": "const { kind, radius = 0 } = shape;\nconst [head, ...tail] = list;\nconst { a: { b } } = nested;"
    },
    "rust": {
      "status": "yes",
      "note": "let / match / 関数引数すべてで構造体・タプル・参照まで分解できる。",
      "code": "let (x, y) = pair;\nlet Point { x, .. } = p;\nlet [first, rest @ ..] = arr;"
    },
    "go": {
      "status": "partial",
      "note": "複数戻り値の受け取りだけ。ネスト分解や残余パターン、フィールド分解はない。",
      "code": "a, b := swap(a, b)\nval, ok := m[\"key\"] // これ以上の分解はない"
    },
    "csharp": {
      "status": "yes",
      "note": "タプル分解・Deconstruct・プロパティパターンまで揃う。",
      "code": "var (w, h) = rect;\nvar (id, (_, y)) = GetPair();\nif (p is Point { X: 0, Y: var y }) { }"
    },
    "cpp": {
      "status": "yes",
      "note": "structured bindings (C++17) でタプル・配列・構造体を分解できる。残余や条件は書けない。",
      "code": "auto [x, y] = point;\nauto [it, ok] = map.insert({k, v});"
    },
    "swift": {
      "status": "yes",
      "note": "タプル分解と enum/パターンでの束縛が自然に書ける。",
      "code": "let (x, y) = point\nif case .circle(let r) = shape { }\nlet (a, _, c) = triple"
    },
    "java": {
      "status": "partial",
      "note": "record pattern (JDK 21) が instanceof/switch の中だけで使える。単独の代入分解はない。",
      "code": "if (p instanceof Point(int x, int y)) {\n    // ここでだけ x, y が使える\n}"
    },
    "kotlin": {
      "status": "yes",
      "note": "data class / Map.Entry / Pair の分解宣言。componentN 規約で独自型にも拡張可。",
      "code": "val (w, h) = rect\nfor ((k, v) in map) { }\nval (a, _, c) = triple"
    },
    "scala": {
      "status": "yes",
      "note": "val 束縛・for・match すべてで case class の unapply 分解が効く。",
      "code": "val Point(x, y) = p\nval (a, _, c) = triple\nfor ((k, v) <- map) yield v"
    },
    "moonbit": {
      "status": "yes",
      "note": "let と match の中でタプル・コンストラクタを分解できる。",
      "code": "let (a, b) = pair\nmatch triple {\n  (x, _, z) => x + z\n}"
    },
    "php": {
      "status": "partial",
      "note": "配列の list()/短縮構文は書けるが、オブジェクトやネスト分解は弱い。",
      "code": "[$a, $b] = $pair;\n['x' => $x] = $point; // 連想配列も可\n[, $second] = $arr;"
    },
    "haskell": {
      "status": "yes",
      "note": "let・関数引数・<- のすべてでパターン分解。ネストも自由。",
      "code": "let (x, y) = point\nf (Point x _) = x\n(a, b) : rest <- pure list"
    },
    "fsharp": {
      "status": "yes",
      "note": "let 束縛・関数引数・match でタプル・レコード・DU を分解。",
      "code": "let (x, y) = point\nlet (a, _, c) = triple\nlet { X = x; Y = y } = point"
    },
    "ocaml": {
      "status": "yes",
      "note": "let でタプル・レコード・バリアントをそのまま分解。",
      "code": "let (x, y) = point\nlet { x; _ } = p\nlet h :: t = list"
    },
    "python": {
      "status": "yes",
      "note": "アンパック代入・スター付き残余・ネストが書ける。",
      "code": "a, b = pair\nhead, *tail = xs\n(x, (y, z)) = nested"
    },
    "ruby": {
      "status": "yes",
      "note": "多重代入と splat 残余。ネストした配列も分解できる。",
      "code": "a, b = pair\nhead, *tail = list\n(x, (y, z)) = nested"
    },
    "c": {
      "status": "no",
      "note": "分割代入は存在しない。構造体メンバは1つずつ取り出す。",
      "code": "struct P p = get();\nint x = p.x; // 1つずつ取るしかない"
    },
    "julia": {
      "status": "yes",
      "note": "タプル・イテラブルの分解代入。残余は Julia 1.9 以降。",
      "code": "x, y = point\na, b... = collect(itr)\n(; name, age) = nt # NamedTuple"
    },
    "elixir": {
      "status": "yes",
      "note": "= 自体がパターンマッチ。マップ・タプル・リストを構造ごと分解。",
      "code": "%{name: name, age: age} = user\n[head | tail] = list\n{a, {:ok, v}} = pair"
    },
    "clojure": {
      "status": "yes",
      "note": "let/fn 引数の destructuring が言語コア機能。keys/strs 指定も強力。",
      "code": "(let [{:keys [x y]} point\n      [h & t] list]\n  (do-something x y))"
    },
    "dart": {
      "status": "yes",
      "note": "Dart 3 の patterns で record・Map・オブジェクト分解が言語機能。",
      "code": "var (x, y) = point;\nvar {'x': x, 'y': y} = json;\nvar [a, ...rest] = list;"
    },
    "zig": {
      "status": "no",
      "note": "分解束縛の構文はない。フィールドや要素を1つずつ取る。",
      "code": "const p = point;\nconst x = p.x; // 分解構文はない\nconst y = p.y;"
    },
    "idris": {
      "status": "yes",
      "note": "let / case / 関数定義でコンストラクタごと分解。",
      "code": "let (x, y) = pair\nf (MkPoint x y) = x + y"
    },
    "agda": {
      "status": "yes",
      "note": "パターンがそのまま分解束縛。レコード・Σ型も同じ。",
      "code": "f (x , y) = x + y\nlet (a , b) = pair in a"
    },
    "lean": {
      "status": "yes",
      "note": "let ⟨…⟩ := で And/Exists/構造体を分解。",
      "code": "let ⟨x, y⟩ := hPair\nlet ⟨a, _, c⟩ := hTriple\nlet .mk u v := mkPoint"
    }
  }
});

EXPRESSIONS.push({
  "id": "string-interpolation",
  "title": "文字列補間",
  "subtitle": "文字列リテラルの中に式を埋め込む",
  "description": "\"文字列の中で ${expr} のように式を直接書き、評価結果が埋め込まれる構文。単なる便利機能に見えるが、format 関数を呼ぶより読みやすく、ネストした式や書式指定まで書けるかが言語差になる。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "テンプレートリテラルで任意の式を埋め込める。タグ付きテンプレートでSQL等のDSLも作れる。",
      "code": "const msg = `${user.name} is ${user.age}`;\nsql`SELECT * FROM t WHERE id = ${id}`;"
    },
    "rust": {
      "status": "yes",
      "note": "Rust 1.58 以降、format!/println! の引数文字列内で変数を直接キャプチャできる。",
      "code": "println!(\"{name} is {age}\");\nformat!(\"{name:?} {age:>3}\") // 書式指定も可"
    },
    "go": {
      "status": "partial",
      "note": "補間構文はなく fmt.Sprintf を使うイディオム。機能としては同等だが構文ではない。",
      "code": "s := fmt.Sprintf(\"%s is %d\", name, age)"
    },
    "csharp": {
      "status": "yes",
      "note": "$\"…{expr}…\" が言語組み込み。書式指定・入れ子・FormattableString でカルチャ制御も可。",
      "code": "$\"{user.Name} is {user.Age,3}\"\n$\"{x:0.00}\""
    },
    "cpp": {
      "status": "partial",
      "note": "std::format (C++20) はあるがライブラリ関数で、リテラル中の式評価ではない。",
      "code": "auto s = std::format(\"{} is {}\", name, age);"
    },
    "swift": {
      "status": "yes",
      "note": "\\(expr) 形式。式なら何でも書け、文字列リテラルの中で完結する。",
      "code": "\"\\(name) is \\(age)\"\n\"\\(a + b) works too\""
    },
    "java": {
      "status": "partial",
      "note": "String Templates は JDK21/22 でプレビューされたが撤回・再設計中。現行は String.formatted。",
      "code": "var s = \"name=%s age=%d\".formatted(name, age);"
    },
    "kotlin": {
      "status": "yes",
      "note": "\"$name\" / \"${expr}\" が言語構文。raw string 内でも使える。",
      "code": "\"$name is $age\"\n\"${user.name} len=${s.length}\""
    },
    "scala": {
      "status": "yes",
      "note": "s\"…\" f\"…\" raw\"…\" の補間子。独自補間子を自分で定義もできる。",
      "code": "s\"$name is $age\"\nf\"pi=$pi%.2f\""
    },
    "moonbit": {
      "status": "yes",
      "note": "\\(expr) 形式の補間構文がある。",
      "code": "let s = \"\\(name) is \\(age)\""
    },
    "php": {
      "status": "yes",
      "note": "ダブルクォート文字列内で \"$var\" \"{$arr['k']}\" が展開される。",
      "code": "\"$name is $age\"\n\"{$user->name} scores {$scores['x']}\""
    },
    "haskell": {
      "status": "partial",
      "note": "言語には無く、QuasiQuotes 拡張の補間ライブラリ (interpolate 等) で実現する。",
      "code": "import Data.Text.InterpolatedString.Perl6\n[qq|$name is $age|] -- ライブラリ頼み"
    },
    "fsharp": {
      "status": "yes",
      "note": "$\"…{expr}…\" (補間式)。%書式指定や triple-quoted も併用できる。",
      "code": "$\"{name} is {age}\"\n$\"{pi:0.00}\""
    },
    "ocaml": {
      "status": "partial",
      "note": "Printf.sprintf がイディオム。組み込みの補間構文はない。",
      "code": "Printf.sprintf \"%s is %d\" name age"
    },
    "python": {
      "status": "yes",
      "note": "f-string で任意の式と書式指定が書ける。",
      "code": "f\"{name} is {age}\"\nf\"{pi:.2f} {a+b=}\""
    },
    "ruby": {
      "status": "yes",
      "note": "\"#{expr}\" が文字列リテラルの標準機能。",
      "code": "\"#{name} is #{age}\"\n\"#{a + b}\""
    },
    "c": {
      "status": "no",
      "note": "補間の構文はない。snprintf に任せる。",
      "code": "char buf[64];\nsnprintf(buf, sizeof buf, \"%s is %d\", name, age);"
    },
    "julia": {
      "status": "yes",
      "note": "\"$name\" / \"$(expr)\" が言語組み込み。",
      "code": "\"$name is $age\"\n\"sum = $(a + b)\""
    },
    "elixir": {
      "status": "yes",
      "note": "\"#{expr}\" が文字列リテラルに組み込み。sigil 系でも使える。",
      "code": "\"#{name} is #{age}\""
    },
    "clojure": {
      "status": "partial",
      "note": "コアの文字列に補間はなく str/format を使う。",
      "code": "(str name \" is \" age)\n(format \"%s is %d\" name age)"
    },
    "dart": {
      "status": "yes",
      "note": "'$name' / '${expr}' が言語機能。",
      "code": "'$name is $age'\n'${a + b}'"
    },
    "zig": {
      "status": "no",
      "note": "補間構文はない。std.fmt への引数渡しのみ。",
      "code": "const s = try std.fmt.allocPrint(\n    alloc, \"{s} is {d}\", .{name, age});"
    },
    "idris": {
      "status": "partial",
      "note": "補間構文はなく文字列連結 (++)。S 式スタイルのライブラリはある。",
      "code": "name ++ \" is \" ++ show age"
    },
    "agda": {
      "status": "partial",
      "note": "文字列結合のみ。補間構文はない。",
      "code": "name ++ \" is \" ++ show age"
    },
    "lean": {
      "status": "yes",
      "note": "s!\"…{expr}…\" の補間構文が言語機能としてある。",
      "code": "let s := s!\"{name} is {age}\""
    }
  }
});

EXPRESSIONS.push({
  "id": "first-class-functions",
  "title": "第一級関数・クロージャ",
  "subtitle": "関数を値として渡し、環境を捕まえて持ち運べるか",
  "description": "関数を変数に代入・引数に渡し・戻り値にできる「第一級関数」。さらにその関数が定義時の変数を捕まえて持ち歩くのがクロージャ。関数型言語では当然だが、システム言語では「捕まえた変数の寿命管理」が設計上の核心になる。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "アロー関数がレキシカルに this 含め捕捉する。関数は普通の値。",
      "code": "const f = (x: number) => x * factor;\nlist.map(f);\nconst counter = () => () => ++n;"
    },
    "rust": {
      "status": "yes",
      "note": "クロージャは move で所有権ごと捕まえる。Fn/FnMut/FnOnce の3種が借用規則で型付けされる。",
      "code": "let f = move |x| x + captured;\nvec.iter().map(f).collect::<Vec<_>>();"
    },
    "go": {
      "status": "yes",
      "note": "関数リテラルがそのままクロージャ。変数の共有は参照を捕まえる。",
      "code": "f := func(x int) int { return x + n }\ngo func() { /* outer を捕まえる */ }()"
    },
    "csharp": {
      "status": "yes",
      "note": "ラムダ式が普通に変数に代入できる。ラムダが捕まえた変数はヒープにエスケープ。",
      "code": "Func<int,int> f = x => x + n;\nlist.Select(f);"
    },
    "cpp": {
      "status": "yes",
      "note": "ラムダ式がキャプチャリストで明示的に捕まえる。&/= の選択で安全性を制御。",
      "code": "auto f = [n](int x){ return x + n; };\nstd::ranges::transform(v, f);"
    },
    "swift": {
      "status": "yes",
      "note": "クロージャが言語の中核。@escaping / captures で寿命を制御。",
      "code": "let f = { (x: Int) in x + n }\nlist.map(f)"
    },
    "java": {
      "status": "yes",
      "note": "ラムダ式とメソッド参照。捕まえる変数は事実上 final の制約がある。",
      "code": "Function<Integer,Integer> f = x -> x + n;\nlist.stream().map(f);"
    },
    "kotlin": {
      "status": "yes",
      "note": "ラムダは第一級。レシーバーつきラムダという独自の強力機能もある。",
      "code": "val f = { x: Int -> x + n }\nlist.map(f)"
    },
    "scala": {
      "status": "yes",
      "note": "関数リテラル・メソッドのη展開・部分適用すべて第一級。",
      "code": "val f = (x: Int) => x + n\nlist.map(f)"
    },
    "moonbit": {
      "status": "yes",
      "note": "fn(x){…} のクロージャと fn 型。",
      "code": "let f = fn(x) { x + n }\nlist.map(f)"
    },
    "php": {
      "status": "yes",
      "note": "無名関数と use (...) による捕捉、arrow fn で自動捕捉。",
      "code": "$f = fn($x) => $x + $n; // 自動捕捉\n$f2 = function($x) use($n){ return $x+$n; };"
    },
    "haskell": {
      "status": "yes",
      "note": "関数がすべて第一級。部分適用・ポイントフリーが標準スタイル。",
      "code": "map (+n) xs\nlet f = \\x -> x + n"
    },
    "fsharp": {
      "status": "yes",
      "note": "fun x -> ... が第一級。パイプライン演算子と合わせて多用される。",
      "code": "let f = fun x -> x + n\nlist |> List.map f"
    },
    "ocaml": {
      "status": "yes",
      "note": "fun/function で無名関数。部分適用が自然に使える。",
      "code": "let f x = x + n\nList.map f list\nlet g = (+) n  (* 部分適用 *)"
    },
    "python": {
      "status": "yes",
      "note": "def/lambda は第一級だが、lambda は1行の式のみという制約がある。",
      "code": "f = lambda x: x + n\nlist(map(f, xs))\ndef make(): return lambda x: x+n"
    },
    "ruby": {
      "status": "yes",
      "note": "Proc/lambda/-> が第一級。ブロックとの距離感が独特。",
      "code": "f = ->(x) { x + n }\nlist.map(&f)\nproc { x + n }"
    },
    "c": {
      "status": "partial",
      "note": "関数ポインタはあるが環境を捕まえられない (= クロージャではない)。qsort のコールバック型が限界。",
      "code": "int (*f)(int) = add_n; // 値だけ\n// 環境 (n) を一緒に運ぶ術がない"
    },
    "julia": {
      "status": "yes",
      "note": "x -> ... が第一級。多重ディスパッチと組み合わせて多用。",
      "code": "f = x -> x + n\nmap(f, list)\nfunction make(n); x -> x + n end"
    },
    "elixir": {
      "status": "yes",
      "note": "fn … end が第一級。モジュール関数も & キャプチャ。",
      "code": "f = fn x -> x + n end\nEnum.map(list, f)\nEnum.map(list, &(&1 + n))"
    },
    "clojure": {
      "status": "yes",
      "note": "fn/#() が第一級。defn は関数を定義する糖衣。",
      "code": "(map (fn [x] (+ x n)) xs)\n(map #(+ % n) xs)"
    },
    "dart": {
      "status": "yes",
      "note": "() => ... が第一級。クロージャは普通に使う。",
      "code": "var f = (x) => x + n;\nlist.map(f);"
    },
    "zig": {
      "status": "no",
      "note": "クロージャがない。関数ポインタは取れるが環境を捕まえられない。",
      "code": "// 環境捕捉の構文がない\nconst F = fn(i32) i32;\nfn add(x: i32) i32 { return x + 1; }"
    },
    "idris": {
      "status": "yes",
      "note": "\\x => ... が第一級。部分適用が標準スタイル。",
      "code": "map (+ n) xs\nlet f = \\x => x + n"
    },
    "agda": {
      "status": "yes",
      "note": "λx → … が第一級。",
      "code": "map (\\x → x + n) xs"
    },
    "lean": {
      "status": "yes",
      "note": "fun x => … が第一級。",
      "code": "list.map (fun x => x + n)\nlet f := fun x => x + n"
    }
  }
});

EXPRESSIONS.push({
  "id": "iterator-comprehension",
  "title": "イテレータ・内包表記",
  "subtitle": "map/filter をチェーンしたり内包表記で回す",
  "description": "コレクションをループで回すのではなく map/filter/fold をチェーンしたり、内包表記で「こういう条件のこういう要素の集合」を宣言的に書けるか。評価が遅延されるか (無限列が作れるか) もポイント。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "map/filter 等の配列メソッドはあるが内包表記や遅延イテレータチェーンはない (ライブラリ or 自前 generator)。",
      "code": "xs.filter(x => x > 0).map(x => x*2);\nfunction* nat() { let i=0; while(true) yield i++; }"
    },
    "rust": {
      "status": "yes",
      "note": "Iterator アダプタが豊富で遅延評価。collect で様々なコレクションに収められる。",
      "code": "let v: Vec<_> = (0..).filter(|x| x%2==0)\n    .map(|x| x*x).take(10).collect();"
    },
    "go": {
      "status": "partial",
      "note": "1.23 で iter.Seq が標準入りしたが、メソッドチェーンの文化はなく for ループが主体。",
      "code": "for x := range slices.Values(xs) {\n    if x > 0 { /* … */ }\n}"
    },
    "csharp": {
      "status": "yes",
      "note": "LINQ が言語統合のレベルで強力。クエリ構文とメソッドチェーンの両方が書ける。",
      "code": "var q = from x in xs\n        where x > 0\n        select x * 2;\n// または xs.Where(x=>x>0).Select(x=>x*2)"
    },
    "cpp": {
      "status": "partial",
      "note": "C++20 の std::ranges::views で遅延チェーンが書けるようになった。ただしパイプ記法が独特。",
      "code": "auto v = xs | std::views::filter([](int x){return x>0;})\n           | std::views::transform([](int x){return x*2;});"
    },
    "swift": {
      "status": "partial",
      "note": "map/filter はあるが遅延は lazy 修飾が必要。内包表記はない。",
      "code": "let v = xs.lazy.filter{ $0>0 }.map{ $0*2 }"
    },
    "java": {
      "status": "yes",
      "note": "Stream API が標準。遅延評価・並列化までカバー。",
      "code": "List<Integer> v = xs.stream()\n    .filter(x -> x > 0)\n    .map(x -> x*2)\n    .toList();"
    },
    "kotlin": {
      "status": "yes",
      "note": "コレクション関数が充実。sequence で遅延化できる。",
      "code": "val v = xs.asSequence()\n    .filter { it > 0 }\n    .map { it * 2 }\n    .toList()"
    },
    "scala": {
      "status": "yes",
      "note": "for式が糖衣として内包表記に相当。view/lazy で遅延化。",
      "code": "val v = for {\n  x <- xs if x > 0\n} yield x * 2"
    },
    "moonbit": {
      "status": "partial",
      "note": "Iter 型でチェーンはできるが、内包表記はない。",
      "code": "xs.iter().filter(fn(x){x>0})\n   .map(fn(x){x*2}).collect()"
    },
    "php": {
      "status": "partial",
      "note": "array_map/array_filter はあるが遅延評価や統合された内包表記はない。",
      "code": "$v = array_map(fn($x)=>$x*2,\n    array_filter($xs, fn($x)=>$x>0));"
    },
    "haskell": {
      "status": "yes",
      "note": "リスト内包表記が言語構文。遅延評価がデフォルトで無限リストも扱える。",
      "code": "[x*2 | x <- xs, x > 0]\ntake 10 [1..]  -- 無限リスト"
    },
    "fsharp": {
      "status": "yes",
      "note": "seq { … } 式が遅延シーケンス内包表記。",
      "code": "seq { for x in xs do\n        if x > 0 then yield x*2 }"
    },
    "ocaml": {
      "status": "partial",
      "note": "List.map/filter はあるが内包表記構文はなく、遅延列は Seq モジュール。",
      "code": "List.map (fun x -> x*2)\n  (List.filter (fun x -> x > 0) xs)"
    },
    "python": {
      "status": "yes",
      "note": "リスト内包表記・ジェネレータ式が言語の核心。遅延も自然。",
      "code": "[x*2 for x in xs if x > 0]\n(x*2 for x in xs)  # ジェネレータ式"
    },
    "ruby": {
      "status": "yes",
      "note": "map/select/lazy が整備。遅延は .lazy で有効化。",
      "code": "xs.lazy.select{_1>0}.map{_1*2}.first(10)"
    },
    "c": {
      "status": "no",
      "note": "イテレータの概念が言語にない。ループを書く。",
      "code": "for (i = 0; i < n; i++)\n    if (xs[i] > 0) out[k++] = xs[i]*2;"
    },
    "julia": {
      "status": "yes",
      "note": "内包表記と Iterators が揃う。",
      "code": "[x*2 for x in xs if x > 0]\nIterators.filter(x->x>0, xs)"
    },
    "elixir": {
      "status": "yes",
      "note": "Enum (即時) と Stream (遅延) の両方がある。for 内包表記もある。",
      "code": "for x <- xs, x > 0, do: x * 2\nStream.filter(xs, &(&1>0))"
    },
    "clojure": {
      "status": "yes",
      "note": "map/filter が遅延シーケンスを返す。for 内包表記もある。",
      "code": "(->> xs (filter pos?) (map #(* % 2)))\n(for [x xs :when (> x 0)] (* x 2))"
    },
    "dart": {
      "status": "yes",
      "note": "Iterable のメソッド + collection if/for という独自構文。",
      "code": "xs.where((x)=>x>0).map((x)=>x*2)\n[for (var x in xs) if (x>0) x*2]"
    },
    "zig": {
      "status": "partial",
      "note": "std.mem 等にヘルパーはあるが遅延イテレータ文化はなく、for で書く。",
      "code": "var out = std.ArrayList(i32).init(a);\nfor (xs) |x| if (x > 0)\n    try out.append(x * 2);"
    },
    "idris": {
      "status": "yes",
      "note": "リスト内包表記がある。",
      "code": "[ x*2 | x <- xs, x > 0 ]"
    },
    "agda": {
      "status": "partial",
      "note": "関数として map/filter はあるが内包表記構文はない。",
      "code": "map (_* 2) (filter (_> 0) xs)"
    },
    "lean": {
      "status": "partial",
      "note": "Array/List に map/filter があるが内包表記構文はない。",
      "code": "xs.filter (· > 0) |>.map (· * 2)"
    }
  }
});

EXPRESSIONS.push({
  "id": "traits-interfaces",
  "title": "インターフェース・トレイト・型クラス",
  "subtitle": "「この操作ができる型」という約束を抽象化して多相にする",
  "description": "「draw できる」「比較できる」といった能力の束を名前付きで宣言し、それを満たす型に対して共通のコードを書く仕組み。Java系の interface、Rust の trait、Haskell の型クラスは系統が違うが目的は同じ。暗黙実装か明示実装か、既存型への後付け実装が可能かが分かれ目。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "interface は構造的部分型。「形が合えば実装」とみなすため implements 宣言すら不要。",
      "code": "interface Drawable { draw(): void }\nfunction show(d: Drawable) { d.draw() }\n// interface を実装宣言しなくても形が合えばOK"
    },
    "rust": {
      "status": "yes",
      "note": "trait が抽象化の中核。impl は元の型とは別に書け、既存型への後付けも可能。",
      "code": "trait Draw { fn draw(&self); }\nimpl Draw for Circle { fn draw(&self){} }\nfn show<T: Draw>(x: &T) { x.draw() }"
    },
    "go": {
      "status": "yes",
      "note": "interface は暗黙実装。メソッドを持っていれば自動的にその interface を満たす。",
      "code": "type Stringer interface { String() string }\nfunc print(s Stringer) { fmt.Println(s) }\n// implements宣言なし。持っていればOK"
    },
    "csharp": {
      "status": "yes",
      "note": "interface は明示実装。default 実装 (C# 8) も書ける。",
      "code": "interface IDraw { void Draw(); }\nclass Circle : IDraw { public void Draw(){} }"
    },
    "cpp": {
      "status": "partial",
      "note": "abstract class (仮想関数) が伝統的な方法。C++20 concepts で「満たすべき性質」を型なしで書けるようになった。",
      "code": "template<typename T>\nconcept Drawable = requires(T t){ t.draw(); };\nvoid show(Drawable auto& d){ d.draw(); }"
    },
    "swift": {
      "status": "yes",
      "note": "protocol が強力。associated type・extension でのデフォルト実装・retroactive conformance まである。",
      "code": "protocol Drawable { func draw() }\nextension Circle: Drawable { func draw(){} }"
    },
    "java": {
      "status": "yes",
      "note": "interface + default メソッド。sealed interface で実装を限定もできる。",
      "code": "interface Drawable { void draw(); }\nsealed interface Shape\n    permits Circle, Rect { }"
    },
    "kotlin": {
      "status": "yes",
      "note": "interface + fun interface (SAM)。デフォルト実装も書ける。",
      "code": "interface Drawable { fun draw() }\nclass Circle : Drawable {\n    override fun draw() {} }"
    },
    "scala": {
      "status": "yes",
      "note": "trait は状態・実装を持てる mixin。given/using で型クラス的な使い方もできる。",
      "code": "trait Draw { def draw(): Unit }\nclass Circle extends Draw {\n  def draw() = () }\ngiven Ordering[Circle] = ..."
    },
    "moonbit": {
      "status": "yes",
      "note": "trait があり、impl for で既存型への後付け実装も可能。",
      "code": "trait Draw { draw(Self) -> Unit }\nimpl Draw for Circle with draw(self) { }\nfn show[T : Draw](x : T) { x.draw() }"
    },
    "php": {
      "status": "yes",
      "note": "interface と trait (mixin) の両方がある。",
      "code": "interface Drawable { public function draw(): void; }\nclass Circle implements Drawable {\n    public function draw(): void {} }"
    },
    "haskell": {
      "status": "yes",
      "note": "型クラスがこの概念の元祖。Functor/Monad 等の抽象化が全ライブラリを貫く。",
      "code": "class Draw a where draw :: a -> IO ()\ninstance Draw Circle where draw c = ...\nshow' :: Draw a => a -> IO ()"
    },
    "fsharp": {
      "status": "partial",
      "note": "interface は実装できるが、型クラス的な「あとから conformance 追加」はできない。SRTP という高度な裏技はある。",
      "code": "type IDraw = abstract Draw: unit -> unit\ntype Circle() =\n  interface IDraw with\n    member _.Draw() = ()"
    },
    "ocaml": {
      "status": "partial",
      "note": "module signature + functor で同じ目的を果たすが、型クラス的な暗黙解決はない。",
      "code": "module type DRAW = sig\n  type t\n  val draw : t -> unit\nend\nmodule DrawCircle (C : DRAW) = struct ... end"
    },
    "python": {
      "status": "partial",
      "note": "ABC による明示継承と Protocol (構造的) の両方がある。どちらも実行時チェックは限定的。",
      "code": "class Drawable(Protocol):\n    def draw(self) -> None: ...\ndef show(d: Drawable) -> None: d.draw()"
    },
    "ruby": {
      "status": "partial",
      "note": "インターフェース宣言はない。module の mixin とダックタイピングで代替する。",
      "code": "module Drawable\n  def draw; raise NotImplementedError; end\nend\nclass Circle; include Drawable; end"
    },
    "c": {
      "status": "no",
      "note": "抽象化の仕組み自体がない。関数ポインタテーブルを自前で組む。",
      "code": "struct Drawable {\n    void (*draw)(void*);\n};"
    },
    "julia": {
      "status": "partial",
      "note": "インターフェース宣言はない。慣習的な「Holy traits」パターンで代替するのが文化。",
      "code": "abstract type Shape end\narea(s::Shape) = error(\"not impl\")\n# 「この関数を実装せよ」という宣言はない"
    },
    "elixir": {
      "status": "yes",
      "note": "protocol が型クラス的な仕組み。behaviour でコールバック契約も定義できる。",
      "code": "defprotocol Drawable do\n  def draw(t)\nend\ndefimpl Drawable, for: Circle do\n  def draw(c), do: ...\nend"
    },
    "clojure": {
      "status": "yes",
      "note": "protocol が型クラスに相当。レコードや既存型への後付け実装ができる。",
      "code": "(defprotocol Drawable (draw [this]))\n(extend-protocol Drawable\n  Circle (draw [c] ...))"
    },
    "dart": {
      "status": "yes",
      "note": "暗黙 interface (class がそのまま interface になる) と implements。",
      "code": "abstract class Drawable { void draw(); }\nclass Circle implements Drawable {\n  void draw() {} }"
    },
    "zig": {
      "status": "partial",
      "note": "言語機能としての trait/interface はない。anytype で comptime ダックタイピングをする。",
      "code": "fn show(x: anytype) void {\n    x.draw(); // 実装があれば通る\n}"
    },
    "idris": {
      "status": "yes",
      "note": "interface が型クラス。実装は named instance も作れる強力さ。",
      "code": "interface Draw a where draw : a -> IO ()\nDraw Circle where draw c = ...\nshow' : Draw a => a -> IO ()"
    },
    "agda": {
      "status": "partial",
      "note": "instance arguments (暗黙引数の一種) で型クラス風に書けるが、専用構文ではない。",
      "code": "record Draw {A : Set} : Set where\n  field draw : A → String\nopen Draw {{...}}"
    },
    "lean": {
      "status": "yes",
      "note": "typeclass が言語に組み込み。instance 解決は強力。",
      "code": "class Draw (α : Type) where\n  draw : α → String\ninstance : Draw Circle where\n  draw c := ..."
    }
  }
});

EXPRESSIONS.push({
  "id": "tail-call-optimization",
  "title": "末尾呼び出し最適化 (TCO)",
  "subtitle": "再帰がスタックを食わないことが言語として保証されるか",
  "description": "関数の最後の処理が呼び出しだけなら、スタックフレームを積まずジャンプにできる最適化。保証されていれば再帰がループと同じコストで書ける。コンパイラが『たまたま』やる最適化と、言語仕様として『保証する』のは別物。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "ES6 仕様には proper tail call があったが主要エンジン (V8等) は実装していない。事実上無い。",
      "code": "function loop(n) {\n  if (n === 0) return;\n  return loop(n-1); // スタックを食う\n}"
    },
    "rust": {
      "status": "no",
      "note": "言語として保証しない。LLVM の sibling call 最適化が偶然効くことはあるが頼れない。",
      "code": "fn loop_(n: u64) -> u64 {\n    if n == 0 { 0 } else { loop_(n-1) }\n    // 保証なし。become 構文は撤回された\n}"
    },
    "go": {
      "status": "no",
      "note": "保証なし。末尾再帰はスタックを消費する。",
      "code": "func loop_(n int) int {\n    if n == 0 { return 0 }\n    return loop_(n-1) // スタック消費\n}"
    },
    "csharp": {
      "status": "partial",
      "note": "IL には tail. プレフィックスがあり、64bit JIT は状況によって除去するが保証はない。",
      "code": "// tail.call は IL レベルの話で\n// C# からは直接制御不能"
    },
    "cpp": {
      "status": "no",
      "note": "標準は保証しない。GCC/Clang は -O2 で自己末尾再帰を消すことがあるが頼れない。",
      "code": "int loop(int n) {\n    if (!n) return 0;\n    return loop(n-1); // 最適化されるかは運\n}"
    },
    "swift": {
      "status": "no",
      "note": "言語仕様として保証しない。",
      "code": "func loop(_ n: Int) -> Int {\n    n == 0 ? 0 : loop(n-1)\n}"
    },
    "java": {
      "status": "no",
      "note": "JVM は tail call を消さない。保証はない。",
      "code": "int loop(int n) {\n    return n == 0 ? 0 : loop(n-1);\n}"
    },
    "kotlin": {
      "status": "partial",
      "note": "tailrec 修飾子で自己再帰のみループに変換される。相互再帰や間接呼び出しは対象外。",
      "code": "tailrec fun loop(n: Int): Int =\n    if (n == 0) 0 else loop(n-1) // 自己再帰のみ"
    },
    "scala": {
      "status": "partial",
      "note": "@tailrec で検査され、自己末尾再帰はループにコンパイルされる。相互再帰は不可。",
      "code": "@tailrec\ndef loop(n: Int): Int =\n  if (n == 0) 0 else loop(n-1)"
    },
    "moonbit": {
      "status": "partial",
      "note": "自己再帰の TCO は行うが、末尾呼び出し全般の保証はない。",
      "code": "fn loop_(n : Int) -> Int {\n  if n == 0 { 0 } else { loop_(n-1) }\n} // 自己再帰は消えるが相互は×"
    },
    "php": {
      "status": "no",
      "note": "保証なし。",
      "code": "function loop($n) {\n    return $n === 0 ? 0 : loop($n-1);\n}"
    },
    "haskell": {
      "status": "yes",
      "note": "遅延評価のため「正格性の罠」はあるが、適切に書けばスタックを食わない。スペースリークに注意が必要な別の難しさがある。",
      "code": "loop 0 = 0\nloop n = loop (n-1)  -- 末尾呼出し\nloop' n acc = loop' (n-1) $! acc+1"
    },
    "fsharp": {
      "status": "yes",
      "note": "tail. プレフィックスを IL に出し、JIT が適切に処理する。自己・相互再帰とも保証。",
      "code": "let rec loop n =\n    if n = 0 then 0 else loop (n-1)\n// 末尾なら保証される"
    },
    "ocaml": {
      "status": "yes",
      "note": "言語仕様で末尾呼び出し最適化が保証される。再帰が定石。",
      "code": "let rec loop n =\n    if n = 0 then 0 else loop (n-1)\n(* TCO で消える *)"
    },
    "python": {
      "status": "no",
      "note": "言語設計者が意図的に入れていない。",
      "code": "def loop(n):\n    if n == 0: return 0\n    return loop(n-1)  # RecursionError"
    },
    "ruby": {
      "status": "partial",
      "note": "RubyVM::InstructionSequence のコンパイルオプションで有効化できるがデフォルトでオフで非公式。",
      "code": "# RubyVM::InstructionSequence\n#   .compile_option = {tailcall_optimization: true}\n# デフォルトは off で実戦投入は稀"
    },
    "c": {
      "status": "partial",
      "note": "GCC/Clang は -O2 で自己末尾再帰を消すことがあるが、規格としての保証はない。",
      "code": "int loop(int n) {\n    if (!n) return 0;\n    return loop(n-1); // 最適化次第\n}"
    },
    "julia": {
      "status": "no",
      "note": "保証なし。スタックを食う。",
      "code": "function loop_(n)\n    n == 0 ? 0 : loop_(n-1)\nend"
    },
    "elixir": {
      "status": "yes",
      "note": "BEAM VM が末尾呼び出しを保証。プロセスループの基本イディオム。",
      "code": "def loop(0), do: 0\ndef loop(n), do: loop(n-1)  # TCO で定数スタック"
    },
    "clojure": {
      "status": "partial",
      "note": "recur 特殊フォームで明示的にやる。任意の末尾呼出しではなく、自己/ループのみ。",
      "code": "(defn loop_ [n]\n  (if (zero? n) 0\n    (recur (dec n))))  ; recur 必須"
    },
    "dart": {
      "status": "no",
      "note": "保証なし。",
      "code": "int loop(int n) =>\n    n == 0 ? 0 : loop(n-1);"
    },
    "zig": {
      "status": "partial",
      "note": "@call(..., .{.modifier = .always_tail}) で明示的に要求できる。",
      "code": "return @call(loop_, .{n-1},\n    .{.modifier = .always_tail});"
    },
    "idris": {
      "status": "yes",
      "note": "Scheme 系バックエンドを通じて proper tail call が保証される。",
      "code": "loop : Int -> Int\nloop 0 = 0\nloop n = loop (n-1)  -- TCO 保証"
    },
    "agda": {
      "status": "partial",
      "note": "コンパイル経路 (GHC 等) 次第で、言語自体の保証はあいまい。",
      "code": "loop : Nat → Nat\nloop zero = 0\nloop (suc n) = loop n  -- 保証は曖昧"
    },
    "lean": {
      "status": "partial",
      "note": "自己再帰はコンパイラが消すが、言語としての保証は薄い。",
      "code": "partial def loop (n : Nat) : Nat :=\n  if n == 0 then 0 else loop (n-1)"
    }
  }
});

EXPRESSIONS.push({
  "id": "actor-csp",
  "title": "アクター・メッセージパッシング",
  "subtitle": "共有メモリではなくメッセージで並行処理を組む",
  "description": "スレッドがメモリを共有する代わりに、独立した実行単位 (アクター/プロセス/コルーチン) がメッセージを投げ合って協調するモデル。データ競合が構造的に起きにくい。言語組み込みかライブラリか、軽量プロセスが実質無限に作れるかが重要。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "言語機能はない。Worker thread/postMessage で擬似的にできるが、同プロセス内の軽量アクターはライブラリ頼み。",
      "code": "// worker.postMessage(msg)\n// 構文としては存在しない"
    },
    "rust": {
      "status": "partial",
      "note": "言語組み込みのアクターはない。mpsc チャネルは std にある。アクターなら tokio/axum 等のライブラリ。",
      "code": "let (tx, rx) = std::sync::mpsc::channel();\nstd::thread::spawn(move || {\n    rx.recv().unwrap();\n});\ntx.send(msg).unwrap();"
    },
    "go": {
      "status": "yes",
      "note": "goroutine + channel + select が言語の中核。CSPモデルの代表例。",
      "code": "ch := make(chan Msg)\ngo func() { ch <- work() }()\nselect {\ncase m := <-ch: ...\ncase <-done: ...\n}"
    },
    "csharp": {
      "status": "partial",
      "note": "言語組み込みのアクターはない。TPL Dataflow・Akka.NET・Orleans などのライブラリ/フレームワーク。",
      "code": "// Akka.NET:\npublic class MyActor : ReceiveActor {\n    public MyActor() {\n        Receive<Msg>(m => Handle(m));\n    }\n}"
    },
    "cpp": {
      "status": "partial",
      "note": "std::jthread + キューを自前で組むか、CAF 等のライブラリ。言語機能ではない。",
      "code": "// std::async / std::jthread はあるが\n// actor モデルではない"
    },
    "swift": {
      "status": "yes",
      "note": "actor が言語機能 (Swift 5.5)。await で送受信が型安全に統合。",
      "code": "actor Counter {\n    var n = 0\n    func inc() { n += 1 }\n}\nawait counter.inc()"
    },
    "java": {
      "status": "partial",
      "note": "Virtual Threads + BlockingQueue はあるがアクター構文はない。Akka/Pekko はライブラリ。",
      "code": "try (var scope =\n    new StructuredTaskScope<>()) {\n  scope.fork(task);\n}"
    },
    "kotlin": {
      "status": "yes",
      "note": "kotlinx.coroutines の Channel と actor ビルダーで言語機能級に使える。",
      "code": "val ch = Channel<Msg>()\nlaunch { ch.send(msg) }\nval actor = scope.actor<Msg> {\n    for (m in channel) handle(m)\n}"
    },
    "scala": {
      "status": "yes",
      "note": "Akka/Pekko が事実上標準。アクターがエコシステムの中心だった歴史がある。",
      "code": "class MyActor extends Actor {\n  def receive = {\n    case m: Msg => handle(m)\n  }\n}"
    },
    "moonbit": {
      "status": "no",
      "note": "現状シングルスレッドモデル。アクターも共有メモリスレッドもない。",
      "code": "// 非同期はコールバックのみ"
    },
    "php": {
      "status": "no",
      "note": "プロセスは作れるがアクターモデルはない。ext-parallel 等はニッチ。",
      "code": "// pcntl_fork / ext-parallel 程度"
    },
    "haskell": {
      "status": "partial",
      "note": "軽量スレッド+STM+async で同等のことはできるが、アクターという枠組み自体はない。",
      "code": "ch <- newChan\nforkIO $ writeChan ch msg\nreadChan ch"
    },
    "fsharp": {
      "status": "yes",
      "note": "MailboxProcessor が組み込みのアクター。",
      "code": "let agent = MailboxProcessor.Start(fun inbox ->\n    async {\n        let! msg = inbox.Receive()\n        handle msg })\nagent.Post(msg)"
    },
    "ocaml": {
      "status": "partial",
      "note": "OCaml 5 の domainslib 等でプロセス間通信はできるがアクター構文はない。",
      "code": "let ch = Domainslib.Chan.make 100\nDomain.spawn (fun () ->\n    Chan.recv ch)"
    },
    "python": {
      "status": "partial",
      "note": "asyncio.Queue や multiprocessing.Queue はあるが、言語レベルのアクターではない。Pykka 等のライブラリ。",
      "code": "queue = asyncio.Queue()\nawait queue.put(msg)\nmsg = await queue.get()"
    },
    "ruby": {
      "status": "partial",
      "note": "Ractor が言語組み込みのアクター。ただし利用はまだ限定的。",
      "code": "r = Ractor.new do\n    msg = Ractor.receive\nend\nr.send(msg)"
    },
    "c": {
      "status": "no",
      "note": "言語にはない。スレッドとキューを自前で組む。",
      "code": "// pthread + mutex + queue を自前で"
    },
    "julia": {
      "status": "partial",
      "note": "Channel が標準にあるが、アクターというよりタスク間通信。",
      "code": "ch = Channel{Int}(10)\n@async put!(ch, 42)\ntake!(ch)"
    },
    "elixir": {
      "status": "yes",
      "note": "BEAM のプロセスが言語の中核。spawn/send/receive が全部組み込み。",
      "code": "pid = spawn(fn ->\n  receive do\n    msg -> handle(msg)\n  end\nend)\nsend(pid, {:hello, self()})"
    },
    "clojure": {
      "status": "yes",
      "note": "core.async の go ブロック + chan が事実上の標準。",
      "code": "(let [ch (chan)]\n  (go (>! ch (work)))\n  (go (println (<! ch))))"
    },
    "dart": {
      "status": "yes",
      "note": "Isolate が言語組み込みのアクター。SendPort/ReceivePort で通信。",
      "code": "final rp = ReceivePort();\nawait Isolate.spawn(worker, rp.sendPort);\nrp.listen((msg) => ...);"
    },
    "zig": {
      "status": "no",
      "note": "ランタイムがアクターを提供しない。",
      "code": "// std.Thread だけ"
    },
    "idris": {
      "status": "no",
      "note": "言語組み込みの並行モデルはない。",
      "code": "-- 外部 FFI 頼み"
    },
    "agda": {
      "status": "no",
      "note": "言語組み込みの並行モデルはない。",
      "code": "-- なし"
    },
    "lean": {
      "status": "partial",
      "note": "Task/async はあるがアクターモデルではない。",
      "code": "let t ← IO.asTask work\nlet r ← t.get"
    }
  }
});

EXPRESSIONS.push({
  "id": "arbitrary-precision",
  "title": "任意精度・10進小数",
  "subtitle": "オーバーフローしない整数・誤差のない小数を言語が扱えるか",
  "description": "CPU の 64bit を超える整数や、0.1 が正確に表せる10進小数を扱えるか。暗号・金融・科学計算で必要になる。標準ライブラリにあるか、リテラルで書けるか、外部ライブラリ頼みかで差が出る。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "bigint はあるが任意精度小数 (decimal) は言語にない。decimal.js 等が必要。",
      "code": "const big = 9007199254740993n;\n// decimal はライブラリ頼み"
    },
    "rust": {
      "status": "partial",
      "note": "num-bigint / rust_decimal クレートで実現するが言語組み込みではない。",
      "code": "use num_bigint::BigInt;\nlet a = BigInt::from(1) << 100;"
    },
    "go": {
      "status": "yes",
      "note": "math/big が標準ライブラリにあり、Int/Rat/Float を扱える。",
      "code": "a := new(big.Int).Lsh(big.NewInt(1), 100)\nr := new(big.Rat).SetFloat64(1.5)"
    },
    "csharp": {
      "status": "yes",
      "note": "System.Numerics.BigInteger と decimal (128bit 10進) が標準。",
      "code": "var big = BigInteger.Pow(2, 200);\ndecimal d = 0.1m; // 正確な0.1"
    },
    "cpp": {
      "status": "partial",
      "note": "標準にはないが boost::multiprecision が準標準的。",
      "code": "#include <boost/multiprecision/cpp_int.hpp>\ncpp_int a = cpp_int(1) << 200;"
    },
    "swift": {
      "status": "partial",
      "note": "Decimal は Foundation にあるが、任意精度整数はライブラリ頼み。",
      "code": "let d = Decimal(string: \"0.1\")!\n// BigInt は swift-numerics 等"
    },
    "java": {
      "status": "yes",
      "note": "BigInteger/BigDecimal が java.math にある。",
      "code": "BigInteger a = BigInteger.TWO.pow(200);\nBigDecimal d = new BigDecimal(\"0.1\");"
    },
    "kotlin": {
      "status": "yes",
      "note": "Java の BigInteger/BigDecimal がそのまま使える。",
      "code": "val a = BigInteger.TWO.pow(200)\nval d = BigDecimal(\"0.1\")"
    },
    "scala": {
      "status": "yes",
      "note": "BigInt/BigDecimal がスムーズに使える (implicit で演算子も自然)。",
      "code": "val a = BigInt(2).pow(200)\nval d = BigDecimal(\"0.1\")"
    },
    "moonbit": {
      "status": "partial",
      "note": "BigInt は標準にあるが、10進小数型はない。",
      "code": "let a : BigInt = 1N << 100"
    },
    "php": {
      "status": "partial",
      "note": "GMP/BCMath 拡張で実現するが、演算子がそのまま使えない。",
      "code": "$a = gmp_pow(2, 200);\n// $a + $b ではなく gmp_add($a,$b)"
    },
    "haskell": {
      "status": "yes",
      "note": "Integer が arbitrary precision。Rational (%) で正確な分数も書ける。",
      "code": "a = 2^200 :: Integer\nr = 1 % 3 :: Rational -- 正確な 1/3"
    },
    "fsharp": {
      "status": "yes",
      "note": "bigint (BigInteger の別名) と decimal が組み込み。",
      "code": "let a = 2I ** 200\nlet d = 0.1M"
    },
    "ocaml": {
      "status": "partial",
      "note": "標準 int は 63bit。Zarith ライブラリで大整数。",
      "code": "open Z\nlet a = Z.pow (Z.of_int 2) 200"
    },
    "python": {
      "status": "yes",
      "note": "int が arbitrary precision。decimal/fractions も標準。",
      "code": "a = 2 ** 200\nfrom decimal import Decimal\nDecimal('0.1')"
    },
    "ruby": {
      "status": "yes",
      "note": "Integer が自動で多倍長化。BigDecimal/Rational も標準。",
      "code": "a = 2 ** 200\nr = Rational(1, 3)\nd = BigDecimal('0.1')"
    },
    "c": {
      "status": "no",
      "note": "任意精度は言語にない。GMP 等の外部ライブラリ。",
      "code": "#include <gmp.h>\nmpz_t a; mpz_init(a);\nmpz_ui_pow_ui(a, 2, 200);"
    },
    "julia": {
      "status": "yes",
      "note": "BigInt/BigFloat が組み込み。",
      "code": "a = big(2)^200\nr = big(1)//big(3)"
    },
    "elixir": {
      "status": "yes",
      "note": "整数は arbitrary precision。Decimal はライブラリ。",
      "code": "a = Integer.pow(2, 200)  # 任意精度\nDecimal.new(\"0.1\")  # 10進小数はライブラリ"
    },
    "clojure": {
      "status": "yes",
      "note": "BigInt/BigDecimal/Ratio が言語組み込みでリテラルも書ける。",
      "code": "(def a (bigint (Math/pow 2 200)))\n(def r 1/3) ; Ratio リテラル"
    },
    "dart": {
      "status": "partial",
      "note": "int は64bit固定 (Web は JS number)。BigInt は dart:ffi 経由かライブラリ。",
      "code": "// 標準の int は64bitのみ\n// BigInt はライブラリ頼み"
    },
    "zig": {
      "status": "partial",
      "note": "std.math.big.int はあるが、API が低レベルでリテラルや演算子はない。",
      "code": "var a = try std.math.big.int.Managed.init(alloc);\ntry a.pow(2, 200);"
    },
    "idris": {
      "status": "yes",
      "note": "Integer が arbitrary precision。",
      "code": "a : Integer\na = 2 `power` 200"
    },
    "agda": {
      "status": "yes",
      "note": "Nat/Integer は arbitrary precision。",
      "code": "a = 2 ^ 200"
    },
    "lean": {
      "status": "yes",
      "note": "Nat/Int が arbitrary precision (GMP)。",
      "code": "def a : Nat := 2^200"
    }
  }
});

EXPRESSIONS.push({
  "id": "optional-chaining",
  "title": "オプショナルチェーン・null合体",
  "subtitle": "null/None かもしれない値への安全なアクセスを ?. と ?? で書く",
  "description": "obj?.field?.method() のように、途中が null なら即座に null を返す短絡アクセスと、null/undefined の時だけ右辺にフォールバックする ?? 演算子。null 安全の型システムとは別に「書きやすさ」として普及が進んだ構文。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "?. と ?? の両方がある。非 null アサート ! との併用も日常。",
      "code": "user?.address?.city ?? \"unknown\"\nel?.addEventListener?.(\"click\", f)"
    },
    "rust": {
      "status": "partial",
      "note": "?. はないが Option の ? 演算子・map・and_then・unwrap_or で同等以上に書ける。",
      "code": "user.and_then(|u| u.address)\n    .map(|a| a.city)\n    .unwrap_or(\"unknown\")"
    },
    "go": {
      "status": "no",
      "note": "?. も ?? もない。nil チェックを書く。",
      "code": "if user != nil && user.Addr != nil {\n    city = user.Addr.City\n}"
    },
    "csharp": {
      "status": "yes",
      "note": "?. と ?? と ??= が言語機能。null 条件インデクサ ?[] もある。",
      "code": "user?.Address?.City ?? \"unknown\"\nlist?[0]"
    },
    "cpp": {
      "status": "no",
      "note": "?. も ?? もない。optional には value_or がある。",
      "code": "// ptr ? ptr->x : fallback を手で書く\nopt.value_or(fallback)"
    },
    "swift": {
      "status": "yes",
      "note": "オプショナルチェーン ?. が Optional 型と一体化した中核機能。",
      "code": "user?.address?.city ?? \"unknown\"\nuser?.scores?[0]"
    },
    "java": {
      "status": "no",
      "note": "?. も ?? もない。Optional.map/orElse で書くか null チェック。",
      "code": "Optional.ofNullable(user)\n    .map(u -> u.address)\n    .map(a -> a.city)\n    .orElse(\"unknown\")"
    },
    "kotlin": {
      "status": "yes",
      "note": "?. と ?: (エルビス演算子)。let との組み合わせがイディオム。",
      "code": "user?.address?.city ?: \"unknown\"\nuser?.let { use(it) }"
    },
    "scala": {
      "status": "partial",
      "note": "?. はないが Option の map/flatMap/getOrElse で同じことを書く。",
      "code": "user.flatMap(_.address)\n    .map(_.city)\n    .getOrElse(\"unknown\")"
    },
    "moonbit": {
      "status": "partial",
      "note": "Option 型の map/unwrap_or で処理する。",
      "code": "user.bind(fn(u){u.address})\n    .map(fn(a){a.city})\n    .unwrap_or(\"unknown\")"
    },
    "php": {
      "status": "yes",
      "note": "?-> (PHP8) と ?? と ??= がある。",
      "code": "$user?->address?->city ?? \"unknown\";"
    },
    "haskell": {
      "status": "partial",
      "note": "Maybe の >>= / <|> / fromMaybe で書く。専用演算子はない。",
      "code": "city = address u >>= cityOf\n       <|> Nothing\nfromMaybe \"unknown\" city"
    },
    "fsharp": {
      "status": "yes",
      "note": "Option.map/bind と defaultArg/defaultValue。null許容型にも ?. が部分的にある。",
      "code": "user |> Option.bind (fun u -> u.Address)\n     |> Option.map (fun a -> a.City)\n     |> Option.defaultValue \"unknown\""
    },
    "ocaml": {
      "status": "partial",
      "note": "Option.map/bind と |? 系の自前演算子。専用構文はない。",
      "code": "let city = Option.(user >>= fun u ->\n    u.address >>= fun a ->\n    Some a.city)"
    },
    "python": {
      "status": "partial",
      "note": "?. はない。getattr や三項演算子、or (falsy 判定) で書く。",
      "code": "city = user and user.address and user.address.city\n# or は falsy 全般に効くので 0/\"\" でも右辺になる罠がある"
    },
    "ruby": {
      "status": "yes",
      "note": "&. (ぼっち演算子) と || イディオム。nil 以外でも falsy 判定される点に注意。",
      "code": "user&.address&.city || \"unknown\""
    },
    "c": {
      "status": "no",
      "note": "構文はない。if でチェック。",
      "code": "if (user && user->addr)\n    city = user->addr->city;"
    },
    "julia": {
      "status": "partial",
      "note": "?. はないが isnothing チェックや @something マクロが使える。",
      "code": "city = isnothing(user) ? nothing :\n       isnothing(user.address) ? nothing :\n       user.address.city"
    },
    "elixir": {
      "status": "partial",
      "note": "&& の短絡と || で書く。nil が falsy なので自然。",
      "code": "user && user.address && user.address.city\ncity || \"unknown\""
    },
    "clojure": {
      "status": "yes",
      "note": "some-> / -> / get-in が組み込み。nil-punning が言語文化。",
      "code": "(some-> user :address :city)\n(or city \"unknown\")"
    },
    "dart": {
      "status": "yes",
      "note": "?. と ?? と ??= が言語機能。",
      "code": "user?.address?.city ?? \"unknown\""
    },
    "zig": {
      "status": "partial",
      "note": "orelse と if 式で Optional を剥がす。チェーンは .? あるいはネスト。",
      "code": "const city = if (user) |u|\n    if (u.address) |a| a.city else \"unknown\"\nelse \"unknown\";\nconst v = opt orelse fallback;"
    },
    "idris": {
      "status": "partial",
      "note": "Maybe の >>= と fromMaybe。",
      "code": "fromMaybe \"unknown\" $\n  user >>= address >>= city"
    },
    "agda": {
      "status": "partial",
      "note": "Maybe の _>>=_。",
      "code": "fromMaybe \"unknown\"\n  (user >>= address >>= city)"
    },
    "lean": {
      "status": "partial",
      "note": "Option の bind/getD など。",
      "code": "(user.bind (·.address)).getD \"unknown\""
    }
  }
});

EXPRESSIONS.push({
  "id": "range-slicing",
  "title": "レンジ・スライス",
  "subtitle": "a..b や arr[1..3] という区切り記法",
  "description": "1..10 や arr[2..5] のように「範囲」をそのまま書く構文。for の範囲指定・配列の部分切り出し・パターンマッチでの範囲指定など、使える場面の広さが言語差になる。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "範囲構文はない。Array.from や slice() で代用。",
      "code": "arr.slice(2, 5)\nArray.from({length: 10}, (_, i) => i)"
    },
    "rust": {
      "status": "yes",
      "note": "a..b, a..=b, a.., ..b が式として成立。配列スライス・パターン・for 全部に使える。",
      "code": "for i in 0..10 {}\nlet s = &arr[2..5];\nmatch x { 1..=5 => ..., _ => ... }"
    },
    "go": {
      "status": "partial",
      "note": "for i := range 10 と arr[2:5] は書けるが範囲式はない。",
      "code": "for i := range 10 {}\ns := arr[2:5]"
    },
    "csharp": {
      "status": "yes",
      "note": "a..b の Range 型と ^ 演算子があり、配列・文字列に使える。",
      "code": "var s = arr[2..5];\nvar last = arr[^1];\nforeach (var i in Enumerable.Range(0, 10)) {}"
    },
    "cpp": {
      "status": "partial",
      "note": "範囲構文はないが ranges::views::iota / subrange がある。",
      "code": "for (int i : std::views::iota(0, 10)) {}\nauto v = std::vector(arr.begin()+2, arr.begin()+5);"
    },
    "swift": {
      "status": "yes",
      "note": "a..<b, a...b, arr[2...5] が言語構文。",
      "code": "for i in 0..<10 {}\nlet s = arr[2...5]\nswitch x { case 1...5: ... }"
    },
    "java": {
      "status": "no",
      "note": "範囲構文はない。IntStream.range や Arrays.copyOfRange。",
      "code": "IntStream.range(0, 10).forEach(...);\nArrays.copyOfRange(arr, 2, 5);"
    },
    "kotlin": {
      "status": "yes",
      "note": "a..b, a until b, downTo, step が式としてある。",
      "code": "for (i in 0 until 10) {}\nval s = arr.slice(2..4)\nwhen (x) { in 1..5 -> ... }"
    },
    "scala": {
      "status": "yes",
      "note": "a to b / a until b / by step。",
      "code": "for (i <- 0 until 10) yield i\nval s = arr.slice(2, 5)"
    },
    "moonbit": {
      "status": "partial",
      "note": "for i in 0..<10 形式はあるがスライス記法は薄い。",
      "code": "for i in 0..<10 { }\nlet s = arr[2:5] // 限定的"
    },
    "php": {
      "status": "partial",
      "note": "range() 関数と array_slice()。構文ではない。",
      "code": "foreach (range(0, 9) as $i) {}\n$s = array_slice($arr, 2, 3);"
    },
    "haskell": {
      "status": "yes",
      "note": "[a..b] [a,b..c] の等差列挙構文が式としてある。",
      "code": "[1..10]\n[0,2..100]\ntake 3 (drop 2 arr)"
    },
    "fsharp": {
      "status": "yes",
      "note": "a..b、arr.[2..5]、a..step..b が言語構文。",
      "code": "for i in 0..9 do ()\nlet s = arr.[2..5]\nmatch x with | 1..5 -> ..."
    },
    "ocaml": {
      "status": "partial",
      "note": "標準に範囲構文はない。Array.sub や自分で回す。",
      "code": "let s = Array.sub arr 2 3\nfor i = 0 to 9 do ... done"
    },
    "python": {
      "status": "yes",
      "note": "range() と arr[2:5] スライスが言語の中核。",
      "code": "for i in range(10):\ns = arr[2:5]\ns = arr[::2]  # step 付き"
    },
    "ruby": {
      "status": "yes",
      "note": "(a..b) と (a...b) が Range オブジェクト。配列にもそのまま使える。",
      "code": "for i in 0..10\ns = arr[2..5]\ncase x when 1..5 then ... end"
    },
    "c": {
      "status": "no",
      "note": "範囲構文はない。インデックスを回す。",
      "code": "for (int i = 0; i < 10; i++)\nmemcpy(out, arr+2, 3*sizeof(int));"
    },
    "julia": {
      "status": "yes",
      "note": "a:b, a:s:b が第一級。配列添字にもそのまま使える。",
      "code": "for i in 1:10\ns = arr[2:5]\ns = arr[1:2:end]"
    },
    "elixir": {
      "status": "yes",
      "note": "a..b//step の Range が第一級。",
      "code": "for i <- 0..9, do: i\ns = Enum.slice(list, 2, 3)"
    },
    "clojure": {
      "status": "yes",
      "note": "(range a b) が遅延シーケンスを返す。スライスは subvec 等。",
      "code": "(range 0 10)\n(subvec arr 2 5)"
    },
    "dart": {
      "status": "partial",
      "note": "arr.sublist(2, 5) はあるが a..b 構文はない。",
      "code": "var s = arr.sublist(2, 5);\nfor (var i = 0; i < 10; i++) {}"
    },
    "zig": {
      "status": "yes",
      "note": "arr[2..5] のスライス構文が言語機能。範囲forはインデックスで回す。",
      "code": "const s = arr[2..5];\nfor (0..10) |i| { }"
    },
    "idris": {
      "status": "partial",
      "note": "[a..b] の列挙構文はあるがスライス操作とは一体ではない。",
      "code": "[1..10]"
    },
    "agda": {
      "status": "no",
      "note": "範囲構文はない。",
      "code": "-- なし"
    },
    "lean": {
      "status": "partial",
      "note": "List.range 等の関数はあるが構文ではない。",
      "code": "let s := List.range 10"
    }
  }
});

EXPRESSIONS.push({
  "id": "generators",
  "title": "ジェネレータ (yield)",
  "subtitle": "途中で値を返して中断・再開できる関数",
  "description": "yield で値を1つずつ吐き出し、呼び出し側のペースで再開する関数。遅延シーケンスやイテレータの自前実装、非同期処理の基盤になる。コルーチンの一種とみなせる。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "function* / yield と for...of が言語機能。",
      "code": "function* fib() {\n  let [a,b] = [0,1];\n  while (true) { yield a; [a,b]=[b,a+b]; }\n}"
    },
    "rust": {
      "status": "partial",
      "note": "nightly に gen 構文が入りつつあるが、stable では Iterator を impl するのが定石。",
      "code": "struct Fib(u64, u64);\nimpl Iterator for Fib {\n    type Item = u64;\n    fn next(&mut self) -> Option<u64> { ... }\n}"
    },
    "go": {
      "status": "partial",
      "note": "iter.Seq (1.23) + yield 関数で range-over-func が書けるようになった。",
      "code": "func fib(yield func(int) bool) {\n    a, b := 0, 1\n    for yield(a) { a, b = b, a+b }\n}\nfor v := range fib { }"
    },
    "csharp": {
      "status": "yes",
      "note": "yield return が言語機能。IEnumerable と LINQ に直結。",
      "code": "IEnumerable<int> Fib() {\n    int a=0,b=1;\n    while(true){ yield return a; (a,b)=(b,a+b); }\n}"
    },
    "cpp": {
      "status": "partial",
      "note": "C++20 のコルーチン (co_yield) があるが、ジェネレータ型は自分で書くか std::generator (C++23)。",
      "code": "std::generator<int> fib() {\n    int a=0,b=1;\n    while(true){ co_yield a; tie(a,b)=...; }\n}"
    },
    "swift": {
      "status": "yes",
      "note": "AsyncSequence + yield 相当の構文。AsyncStream で作る。",
      "code": "func fib() -> AsyncStream<Int> {\n    AsyncStream { c in ... c.yield(a) }\n}"
    },
    "java": {
      "status": "no",
      "note": "yield 構文はない。Stream.generate や独自 Iterator。",
      "code": "Stream.iterate(new int[]{0,1},\n    p -> new int[]{p[1], p[0]+p[1]})\n  .map(p -> p[0]);"
    },
    "kotlin": {
      "status": "yes",
      "note": "sequence { yield(x) } が言語機能に近い (コルーチン基盤)。",
      "code": "fun fib() = sequence {\n    var (a,b) = 0 to 1\n    while(true){ yield(a); a=b.also{b=a+b} }\n}"
    },
    "scala": {
      "status": "yes",
      "note": "for/yield 式と LazyList。#yield はジェネレータではなく内包表記。",
      "code": "def fib: LazyList[Int] =\n  0 #:: 1 #:: fib.zip(fib.tail).map(_+_)"
    },
    "moonbit": {
      "status": "no",
      "note": "yield 構文はない。",
      "code": "// Iter を自前で書く"
    },
    "php": {
      "status": "yes",
      "note": "yield が言語機能。",
      "code": "function fib() {\n    [$a,$b]=[0,1];\n    while(true){ yield $a; [$a,$b]=[$b,$a+$b]; }\n}"
    },
    "haskell": {
      "status": "partial",
      "note": "遅延リストが事実上ジェネレータの役割。専用構文はない。",
      "code": "fib = 0 : 1 : zipWith (+) fib (tail fib)"
    },
    "fsharp": {
      "status": "yes",
      "note": "seq { yield x } が組み込み。",
      "code": "let fib = seq {\n    let mutable (a,b) = (0,1)\n    while true do\n        yield a\n        (a,b) <- (b,a+b) }"
    },
    "ocaml": {
      "status": "partial",
      "note": "Seq.t と yield 相当の構文 (5.1+)。",
      "code": "let rec fib a b () =\n    Seq.Cons(a, fib b (a+b))"
    },
    "python": {
      "status": "yes",
      "note": "yield が言語の中核。ジェネレータ・async ジェネレータ・send() による双方向通信まで。",
      "code": "def fib():\n    a,b = 0,1\n    while True:\n        yield a; a,b = b,a+b"
    },
    "ruby": {
      "status": "yes",
      "note": "Enumerator/Fiber で同じことができる。",
      "code": "fib = Enumerator.new do |y|\n    a,b = 0,1\n    loop { y << a; a,b = b,a+b }\nend"
    },
    "c": {
      "status": "no",
      "note": "言語にない。状態をstructに持って自前実装。",
      "code": "typedef struct { int a,b; } Fib;\nint fib_next(Fib* f){\n    int r=f->a; f->a=f->b; f->b=r+f->a; return r;\n}"
    },
    "julia": {
      "status": "yes",
      "note": "Channel + @yield 相当、または Task で書ける。",
      "code": "function fib()\n    Channel() do ch\n        a,b=0,1\n        while true; put!(ch,a); a,b=b,a+b; end\n    end\nend"
    },
    "elixir": {
      "status": "partial",
      "note": "Stream.unfold / Stream.iterate で遅延列を作るのがイディオム。",
      "code": "Stream.unfold({0,1}, fn {a,b} ->\n    {a, {b, a+b}} end)"
    },
    "clojure": {
      "status": "partial",
      "note": "遅延シーケンス (lazy-seq) が同等の役割。",
      "code": "(defn fib []\n  ((fn step [a b]\n     (lazy-seq (cons a (step b (+ a b)))))\n   0 1))"
    },
    "dart": {
      "status": "yes",
      "note": "sync*/async* と yield が言語機能。",
      "code": "Stream<int> fib() async* {\n    var a=0,b=1;\n    while(true){ yield a; final t=a+b; a=b; b=t; }\n}"
    },
    "zig": {
      "status": "no",
      "note": "コルーチン構文は削除され再設計中。",
      "code": "// 独自実装するしかない"
    },
    "idris": {
      "status": "partial",
      "note": "遅延リスト (Stream) で同等のことを書く。",
      "code": "fibs : Stream Integer\nfibs = 0 :: 1 :: zipWith (+) fibs (tail fibs)"
    },
    "agda": {
      "status": "partial",
      "note": "余帰納型 (coinductive) で無限列を書く。",
      "code": "fibs = ...  -- coinductive"
    },
    "lean": {
      "status": "partial",
      "note": "遅延ストリームは Std.Stream 等で書けるが、yield 構文はない。",
      "code": "partial def fib : Stream Nat :=\n  Stream.cons 0 (Stream.cons 1 ...)"
    }
  }
});

EXPRESSIONS.push({
  "id": "pipeline-operator",
  "title": "パイプライン演算子",
  "subtitle": "x |> f |> g で左から右へ処理を流す",
  "description": "f(g(x)) を x |> f |> g と読み順に書く演算子。関数型言語の象徴的な構文で、データ変換の流れを自然に書ける。TC39 の pipe 演算子 proposal は長年議論されてきた。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "|> は TC39 proposal (Stage 2 前後を長年行き来) で、言語には入っていない。",
      "code": "// x |> f |> g はまだ書けない\nconst r = g(f(x));"
    },
    "rust": {
      "status": "no",
      "note": "演算子はない。メソッドチェーンとトレイトで代替。",
      "code": "x.f().g()\n// 関数なら let r = g(f(x));"
    },
    "go": {
      "status": "no",
      "note": "ない。",
      "code": "r := g(f(x))"
    },
    "csharp": {
      "status": "no",
      "note": "ない。メソッドチェーンや拡張メソッドで代替。",
      "code": "var r = x.F().G(); // 拡張メソッドで似た見た目に"
    },
    "cpp": {
      "status": "partial",
      "note": "ranges の view に限り | 演算子で繋げられる (C++20)。汎用ではない。",
      "code": "auto r = xs | std::views::filter(f)\n           | std::views::transform(g);"
    },
    "swift": {
      "status": "partial",
      "note": "標準にはないが |> を自分で定義できる。",
      "code": "infix operator |>\nfunc |><T,U>(x: T, f: (T)->U) -> U { f(x) }\nlet r = x |> f |> g"
    },
    "java": {
      "status": "no",
      "note": "ない。",
      "code": "var r = g(f(x));"
    },
    "kotlin": {
      "status": "no",
      "note": "演算子は定義できない。let/run でチェーンする。",
      "code": "val r = x.let(::f).let(::g)"
    },
    "scala": {
      "status": "partial",
      "note": "自分で |> を定義できる (標準にはない)。",
      "code": "extension [T](x: T) def |>[U](f: T=>U) = f(x)\nval r = x |> f |> g"
    },
    "moonbit": {
      "status": "yes",
      "note": "|> が言語組み込み。",
      "code": "let r = x |> f |> g"
    },
    "php": {
      "status": "no",
      "note": "ない。",
      "code": "$r = g(f($x));"
    },
    "haskell": {
      "status": "yes",
      "note": "& (逆適用) や >>> がある。& が |> に相当。",
      "code": "x & f & g\n-- Data.Function.&"
    },
    "fsharp": {
      "status": "yes",
      "note": "|> が言語の象徴的演算子。<|, ||> など仲間も豊富。",
      "code": "x |> f |> g\nlet r =\n    input\n    |> parse\n    |> validate"
    },
    "ocaml": {
      "status": "yes",
      "note": "|> が言語組み込み (Stdlib)。@@ もある。",
      "code": "x |> f |> g\nlet r = input |> parse |> validate"
    },
    "python": {
      "status": "no",
      "note": "ない。",
      "code": "r = g(f(x))"
    },
    "ruby": {
      "status": "partial",
      "note": "|> はないが then/yield_self で同じ流れが書ける。",
      "code": "x.then { f(_1) }.then { g(_1) }"
    },
    "c": {
      "status": "no",
      "note": "ない。",
      "code": "r = g(f(x));"
    },
    "julia": {
      "status": "yes",
      "note": "|> が言語組み込み。",
      "code": "x |> f |> g\n[1,2,3] |> sum |> sqrt"
    },
    "elixir": {
      "status": "yes",
      "note": "|> が言語の代名詞的構文。",
      "code": "x |> f() |> g()\ninput |> parse() |> validate()"
    },
    "clojure": {
      "status": "yes",
      "note": "-> / ->> マクロがパイプライン。",
      "code": "(-> x f g)\n(->> xs (map f) (filter p))"
    },
    "dart": {
      "status": "partial",
      "note": "演算子はない。cascade (..) があるが用途は別。",
      "code": "x..f()..g() // cascade は別物\nvar r = g(f(x));"
    },
    "zig": {
      "status": "no",
      "note": "ない。",
      "code": "const r = g(f(x));"
    },
    "idris": {
      "status": "yes",
      "note": "|> が標準ライブラリにある。",
      "code": "x |> f |> g"
    },
    "agda": {
      "status": "partial",
      "note": "|> はライブラリで定義するもの。",
      "code": "_|>_ : A → (A → B) → B -- 自前定義"
    },
    "lean": {
      "status": "yes",
      "note": "|> が言語組み込み。",
      "code": "x |> f |> g"
    }
  }
});

EXPRESSIONS.push({
  "id": "tuples-multiple-returns",
  "title": "タプル・複数戻り値",
  "subtitle": "まとまりのない複数値をひとかたまりで返す・受け取る",
  "description": "(a, b) のような位置ベースの値のまとまり。レコードをわざわざ定義しなくても複数値を返せる手軽さが売り。関数の複数戻り値、エラー+値、座標などに使う。",
  "entries": {
    "typescript": {
      "status": "yes",
      "note": "タプル型 [A, B] が言語機能。分解代入と組み合わせられる。",
      "code": "function f(): [number, string] {\n  return [1, \"ok\"];\n}\nconst [n, s] = f();"
    },
    "rust": {
      "status": "yes",
      "note": "タプル (A, B) が言語機能。",
      "code": "fn f() -> (i32, String) { (1, \"ok\".into()) }\nlet (n, s) = f();"
    },
    "go": {
      "status": "yes",
      "note": "複数戻り値が言語の中核。エラー慣例 (v, err) の基盤。",
      "code": "func f() (int, error) {\n    return 1, nil\n}\nv, err := f()"
    },
    "csharp": {
      "status": "yes",
      "note": "ValueTuple が言語統合。要素名もつけられる。",
      "code": "(int n, string s) f() => (1, \"ok\");\nvar (n, s) = f();"
    },
    "cpp": {
      "status": "yes",
      "note": "std::tuple/pair + structured bindings (C++17) で実用的。",
      "code": "auto f() { return std::tuple{1, \"ok\"}; }\nauto [n, s] = f();"
    },
    "swift": {
      "status": "yes",
      "note": "タプルが言語機能。ラベル付きも書ける。",
      "code": "func f() -> (n: Int, s: String) { (1, \"ok\") }\nlet (n, s) = f()"
    },
    "java": {
      "status": "partial",
      "note": "record で代用するのが主流。タプル型自体はない。",
      "code": "record Pair(int n, String s) {}\nPair f() { return new Pair(1, \"ok\"); }\n// 型を定義する必要がある"
    },
    "kotlin": {
      "status": "yes",
      "note": "Pair/Triple と data class。n>=4 は data class を書く。",
      "code": "fun f() = Pair(1, \"ok\")\nval (n, s) = f()"
    },
    "scala": {
      "status": "yes",
      "note": "Tuple2〜Tuple22。要素名つきの named tuple も Scala 3.7 で登場。",
      "code": "def f(): (Int, String) = (1, \"ok\")\nval (n, s) = f()"
    },
    "moonbit": {
      "status": "yes",
      "note": "(A, B) のタプル型がある。",
      "code": "fn f() -> (Int, String) { (1, \"ok\") }\nlet (n, s) = f()"
    },
    "php": {
      "status": "partial",
      "note": "配列で返すか list() で受ける。型の区別はつかない。",
      "code": "function f() { return [1, \"ok\"]; }\n[$n, $s] = f();"
    },
    "haskell": {
      "status": "yes",
      "note": "(a, b) のタプル型。ただしフィールド名がないのが弱点。",
      "code": "f :: (Int, String)\nf = (1, \"ok\")\nlet (n, s) = f"
    },
    "fsharp": {
      "status": "yes",
      "note": "タプルが言語の中核。",
      "code": "let f() = (1, \"ok\")\nlet n, s = f()"
    },
    "ocaml": {
      "status": "yes",
      "note": "タプル型 * が言語機能。",
      "code": "let f () = (1, \"ok\")\nlet n, s = f ()"
    },
    "python": {
      "status": "yes",
      "note": "タプルが中核機能。NamedTuple もある。",
      "code": "def f():\n    return 1, \"ok\"\nn, s = f()"
    },
    "ruby": {
      "status": "yes",
      "note": "配列で返すイディオムが定着。Data.define もある。",
      "code": "def f = [1, \"ok\"]\nn, s = f"
    },
    "c": {
      "status": "no",
      "note": "複数戻り値はない。out 引数か構造体を返す。",
      "code": "void f(int* n, char* s) {\n    *n = 1; strcpy(s, \"ok\");\n}"
    },
    "julia": {
      "status": "yes",
      "note": "タプル (a, b) が第一級。named tuple もある。",
      "code": "f() = (1, \"ok\")\nn, s = f()\ng() = (n=1, s=\"ok\")"
    },
    "elixir": {
      "status": "yes",
      "note": "{a, b} タプルが言語の中核。{:ok, v} イディオムの基盤。",
      "code": "def f, do: {:ok, 1}\n{:ok, n} = f()"
    },
    "clojure": {
      "status": "yes",
      "note": "vector [a b] が事実上のタプル。",
      "code": "(defn f [] [1 \"ok\"])\n(let [[n s] (f)] ...)"
    },
    "dart": {
      "status": "yes",
      "note": "Dart 3 で record 型 (a, b) が言語機能に。",
      "code": "(int, String) f() => (1, \"ok\");\nvar (n, s) = f();"
    },
    "zig": {
      "status": "partial",
      "note": "タプル的な匿名構造体はあるが使い勝手は限定的。",
      "code": "const t = .{ 1, \"ok\" };\n// 戻り値には struct を返すのが普通"
    },
    "idris": {
      "status": "yes",
      "note": "(a, b) タプル。",
      "code": "f : (Int, String)\nf = (1, \"ok\")"
    },
    "agda": {
      "status": "yes",
      "note": "A × B の直積型。",
      "code": "f : ℕ × String\nf = 1 , \"ok\""
    },
    "lean": {
      "status": "yes",
      "note": "Prod 型 (α × β) とタプル記法。",
      "code": "def f : Nat × String := (1, \"ok\")"
    }
  }
});

EXPRESSIONS.push({
  "id": "design-by-contract",
  "title": "契約プログラミング (DbC)",
  "subtitle": "事前条件・事後条件・不変条件をコードに書く",
  "description": "関数に「呼ぶ側が満たすべき事前条件」と「関数が保証する事後条件」、データ型に「常に成り立つ不変条件」をコードとして書き、違反を検出する手法。Eiffel が起源。assert とは違い、型/関数の仕様として構造化されているのが特徴。",
  "entries": {
    "typescript": {
      "status": "no",
      "note": "構文はない。assertion 関数と型述語で細工する。",
      "code": "function assert(x: unknown): asserts x {\n  if (!x) throw new Error();\n}"
    },
    "rust": {
      "status": "partial",
      "note": "debug_assert! と型で表現する文化。DbC構文はないが契約プログラミングの実験言語はある。",
      "code": "debug_assert!(x > 0);\n// 契約は型で表現するのが Rust 流"
    },
    "go": {
      "status": "no",
      "note": "assertすらない。if + panic か戻り値のerr。",
      "code": "if x <= 0 { panic(\"precondition\") }"
    },
    "csharp": {
      "status": "partial",
      "note": "Code Contracts はかつてあったが廃止。Debug.Assert と nullable 注釈で部分的に。",
      "code": "Debug.Assert(x > 0);\n// Contract.Requires は廃止された"
    },
    "cpp": {
      "status": "partial",
      "note": "contracts は C++26 で入る予定 (何度か延期)。現行は assert/expects。",
      "code": "// C++26 の pre/post:\nint f(int x)\n    pre(x > 0) post(r: r > 0);"
    },
    "swift": {
      "status": "partial",
      "note": "precondition/assert が組み込みだが、事後条件や不変条件の構文はない。",
      "code": "precondition(x > 0)\nassert(y > 0)"
    },
    "java": {
      "status": "partial",
      "note": "assert 文はあるが不変条件や契約フレームワークはない。",
      "code": "assert x > 0 : \"precondition\";"
    },
    "kotlin": {
      "status": "partial",
      "note": "require/check/assert のイディオムがある。事後条件は手動。",
      "code": "require(x > 0) { \"pre\" }\ncheck(y > 0) { \"invariant\" }"
    },
    "scala": {
      "status": "partial",
      "note": "require/ensuring/assert が Predef にある。",
      "code": "def f(x: Int) = {\n  require(x > 0)\n  ...\n} ensuring(_ > 0)"
    },
    "moonbit": {
      "status": "no",
      "note": "契約構文はない。",
      "code": "// debug_assert 程度"
    },
    "php": {
      "status": "no",
      "note": "assert 関数はあるが構文としては弱い。",
      "code": "assert($x > 0);"
    },
    "haskell": {
      "status": "no",
      "note": "契約構文はない。型と QuickCheck で同じ目的を果たす文化。",
      "code": "-- 契約は型と property test で書く"
    },
    "fsharp": {
      "status": "partial",
      "note": "assert と契約的なライブラリはあるが言語構文ではない。",
      "code": "assert (x > 0)"
    },
    "ocaml": {
      "status": "no",
      "note": "契約構文はない。",
      "code": "assert (x > 0)"
    },
    "python": {
      "status": "partial",
      "note": "assert とデコレータベースの icontract/deal ライブラリ。",
      "code": "assert x > 0\n# icontract:\n# @pre(lambda x: x > 0)\n# @post(lambda r: r > 0)"
    },
    "ruby": {
      "status": "no",
      "note": "assert 的なものは外部 gem。",
      "code": "raise \"pre\" unless x > 0"
    },
    "c": {
      "status": "partial",
      "note": "assert.h の assert だけ。契約体系はない。",
      "code": "assert(x > 0);"
    },
    "julia": {
      "status": "partial",
      "note": "@assert マクロはあるが契約体系はない。",
      "code": "@assert x > 0"
    },
    "elixir": {
      "status": "no",
      "note": "構文はない。",
      "code": "# assert もない"
    },
    "clojure": {
      "status": "partial",
      "note": "{:pre :post} マップが関数定義に書ける。",
      "code": "(defn f [x]\n  {:pre [(pos? x)]\n   :post [(pos? %)]}\n  ...)"
    },
    "dart": {
      "status": "partial",
      "note": "assert はあるが契約体系はない。",
      "code": "assert(x > 0);"
    },
    "zig": {
      "status": "partial",
      "note": "std.debug.assert と unreachable だが契約体系ではない。",
      "code": "std.debug.assert(x > 0);"
    },
    "idris": {
      "status": "no",
      "note": "型が全てを表現するので別途契約は要らない思想。",
      "code": "-- 型が契約そのもの"
    },
    "agda": {
      "status": "no",
      "note": "型が契約。別の仕組みはない。",
      "code": "-- 型が全て"
    },
    "lean": {
      "status": "no",
      "note": "型レベルで証明するので別の契約機構は要らない設計。",
      "code": "-- 型が全て"
    }
  }
});

EXPRESSIONS.push({
  "id": "mixin-traits",
  "title": "mixin・トレイトの継承",
  "subtitle": "実装を持つ部品を複数クラスに混ぜ込む",
  "description": "継承は1つだけ、でも「比較可能」「シリアライズ可能」みたいな実装つき能力を複数組み合わせたい。mixin (Ruby)、trait (Scala/PHP/Rust)、protocol extension (Swift) など、言語ごとに形が違う同じ問題意識の解決策。",
  "entries": {
    "typescript": {
      "status": "partial",
      "note": "mixin は関数+型の複雑なパターンで書けるが言語機能ではない。",
      "code": "function Drawable<TBase extends Ctor>(Base: TBase) {\n  return class extends Base {\n    draw() {}\n  };\n}\nclass C extends Drawable(Base) {}"
    },
    "rust": {
      "status": "yes",
      "note": "trait にデフォルト実装を書き、impl で混ぜ込む。",
      "code": "trait Drawable {\n    fn draw(&self) { /* デフォルト */ }\n}\nimpl Drawable for Circle {}"
    },
    "go": {
      "status": "partial",
      "note": "struct 埋め込みで似た効果。メソッドも昇格する。",
      "code": "type Base struct{}\nfunc (Base) Draw() {}\ntype Circle struct { Base } // Draw() を継承"
    },
    "csharp": {
      "status": "partial",
      "note": "interface にデフォルト実装 (C# 8) はあるが状態は持てない。",
      "code": "interface IDraw {\n    void Draw() => ...; // デフォルト\n    // 状態 (フィールド) は持てない\n}"
    },
    "cpp": {
      "status": "yes",
      "note": "多重継承がそのまま mixin。CRTP というテンプレート技法もある。",
      "code": "template<class T>\nstruct Drawable {\n    void draw(){ static_cast<T*>(this)->drawImpl(); }\n};\nstruct Circle : Drawable<Circle> {};"
    },
    "swift": {
      "status": "yes",
      "note": "protocol extension が実装つき mixin。",
      "code": "protocol Drawable {}\nextension Drawable {\n    func draw() { /* デフォルト */ }\n}\nstruct Circle: Drawable {}"
    },
    "java": {
      "status": "partial",
      "note": "interface の default メソッド。状態は持てない。",
      "code": "interface Drawable {\n    default void draw() { ... }\n}"
    },
    "kotlin": {
      "status": "yes",
      "note": "interface のデフォルト実装 + 委譲 by が強い。",
      "code": "interface Drawable {\n    fun draw() { /* default */ }\n}\nclass Circle : Drawable"
    },
    "scala": {
      "status": "yes",
      "note": "trait が実装・状態を持てる mixin。",
      "code": "trait Drawable {\n    def draw() = println(\"draw\")\n}\nclass Circle extends Drawable"
    },
    "moonbit": {
      "status": "yes",
      "note": "trait にデフォルト実装を書ける。",
      "code": "trait Drawable {\n    draw(Self) -> Unit = _ // デフォルト\n}"
    },
    "php": {
      "status": "yes",
      "note": "trait が言語機能。",
      "code": "trait Drawable {\n    public function draw() {}\n}\nclass Circle { use Drawable; }"
    },
    "haskell": {
      "status": "yes",
      "note": "型クラスのデフォルト実装が mixin に相当。",
      "code": "class Drawable a where\n    draw :: a -> IO ()\n    draw _ = pure () -- デフォルト\ninstance Drawable Circle"
    },
    "fsharp": {
      "status": "partial",
      "note": "interface の default impl (F# 6 から) があるが多重 mixin の文化は薄い。",
      "code": "type IDraw =\n    abstract Draw: unit -> unit\n    default _.Draw() = ()"
    },
    "ocaml": {
      "status": "partial",
      "note": "class の多重継承か module の include。型クラスではない。",
      "code": "class drawable = object\n    method draw = ()\nend\nclass circle = object\n    inherit drawable\nend"
    },
    "python": {
      "status": "yes",
      "note": "多重継承が mixin として使われる文化。",
      "code": "class Drawable:\n    def draw(self): ...\nclass Circle(Drawable, Base):\n    pass"
    },
    "ruby": {
      "status": "yes",
      "note": "module include が mixin の代名詞的実装。",
      "code": "module Drawable\n    def draw; end\nend\nclass Circle\n    include Drawable\nend"
    },
    "c": {
      "status": "no",
      "note": "ない。",
      "code": "// 関数ポインタをstructに詰めて自前で"
    },
    "julia": {
      "status": "partial",
      "note": "多重ディスパッチで同じ問題を別のやり方で解決する。mixin という発想自体はない。",
      "code": "# 型ではなく関数に多態性を持たせる\narea(s::Circle) = ...\narea(s::Rect) = ..."
    },
    "elixir": {
      "status": "partial",
      "note": "use/behaviour/protocol で類似のことをするが mixin という概念はない。",
      "code": "defmodule Drawable do\n    @callback draw() :: :ok\nend\ndefmodule Circle do\n    @behaviour Drawable\nend"
    },
    "clojure": {
      "status": "partial",
      "note": "protocol/multimethod で解決。mixin という発想はない。",
      "code": "(defprotocol Drawable (draw [_]))\n(extend-protocol Drawable Circle ...)"
    },
    "dart": {
      "status": "yes",
      "note": "mixin キーワードで mixin クラスが言語機能。",
      "code": "mixin Drawable {\n    void draw() {}\n}\nclass Circle with Drawable {}"
    },
    "zig": {
      "status": "partial",
      "note": "混入ではなく anytype と構造体埋め込みで類似効果。",
      "code": "// struct 埋め込み + @fieldParentPtr"
    },
    "idris": {
      "status": "yes",
      "note": "interface のデフォルト実装が mixin に相当。",
      "code": "interface Drawable a where\n    draw : a -> IO ()\n    draw _ = pure ()"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "-- instance arguments で部分的"
    },
    "lean": {
      "status": "yes",
      "note": "typeclass のデフォルト実装が mixin に相当。",
      "code": "class Drawable (α : Type) where\n    draw : α → IO Unit\n    draw _ := pure ()"
    }
  }
});
