// 追加の表現行。EXPRESSIONS.push で追加するだけでよい。
// 行の並び順は点数で自動ソートされるので、ここでの順序は表示に影響しない。

EXPRESSIONS.push(
  {
    id: "pattern-matching",
    title: "型安全なパターンマッチ",
    subtitle: "値の形で分岐しつつ中身を取り出し、網羅性も検査する",
    description:
      "値の構造 (どのケースか、どんな値を持つか) で分岐し、同時に中身を変数に束縛する機能。「型安全」とは、コンパイル時にパターンの網羅性や型の整合が検査されることを指す。ユニオン型の行が「表現できるか」なら、こちらは「分解する側の構文と検査」。動的言語にもパターンマッチの構文はあるが、静的検査がなければ型安全とは言えない。",
    entries: {
      typescript: {
        status: "yes",
        note: "discriminated union + switch / 条件分岐の narrowing が事実上のパターンマッチ。never への代入で網羅性も検査できる。ただしネストしたパターンや専用構文はなく、専用構文のある言語よりは見劣りする。",
        code: `type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number };

function area(s: Shape): number {
  // kind で絞り込むと中身の型が付く
  if (s.kind === "circle") {
    return Math.PI * s.radius ** 2;
  }
  return s.width * s.height; // rect に narrow される
}`,
      },
      rust: {
        status: "yes",
        note: "match が言語の中核。ネスト・ガード・参照の分解まででき、網羅性はコンパイルエラー。if let / let-else など派生構文も豊富な最強格。",
        code: `match shape {
    Shape::Circle { radius } if radius > 100.0 => big(),
    Shape::Circle { radius } => pi * radius * radius,
    Shape::Rect { width, height } => width * height,
    // ネストや条件 (ガード) も書ける。
    // 網羅しないとコンパイルエラー
}`,
      },
      go: {
        status: "partial",
        note: "type switch はあるが、値の分解 (フィールドの束縛) やネストはできず、網羅性検査もない。構造体のフィールドマッチングのようなものは言語に存在しない。",
      },
      csharp: {
        status: "yes",
        note: "is/switch 式のパターンが強力。型パターン・プロパティパターン・位置パターン (Deconstruct)・ガード (when) があり、union 型との組み合わせでは網羅性も検査される。",
        code: `string Describe(object o) => o switch
{
    Circle { Radius: > 100 } => "big circle",
    Circle(var r) => $"circle {r}",
    Rect { Width: var w, Height: var h } => $"rect {w}x{h}",
    _ => "other",
};`,
      },
      cpp: {
        status: "partial",
        note: "パターンマッチング構文はない (C++26 でも入らなかった)。std::variant + std::visit が型安全な分岐だが、ネストやガードのある構文的なマッチングではない。",
      },
      swift: {
        status: "yes",
        note: "switch は強力なパターンマッチ。associated values の束縛、where ガード、if case など。網羅性はコンパイルエラー。",
      },
      java: {
        status: "yes",
        note: "Java 21 で record パターン + switch の型パターンが正式機能。sealed 型との組み合わせで網羅性も検査される。ネストした分解も可能になり、JVM 言語では大きく前進した。",
        code: `double area(Shape s) {
    return switch (s) {
        case Circle(double r) -> Math.PI * r * r;
        case Rect(double w, double h) -> w * h;
    };
}`,
      },
      kotlin: {
        status: "yes",
        note: "when 式で型による分岐とスマートキャスト。sealed との組み合わせで網羅性検査。ただしネストした分解パターンは弱く、分解は data class の componentN 頼み。",
      },
      scala: {
        status: "yes",
        note: "パターンマッチは言語の中核で最も得意な領域のひとつ。ケースクラスのネスト分解、ガード、シーケンスパターン、@switch による検査。extractor (unapply) で拡張もできる。",
      },
      moonbit: {
        status: "yes",
        note: "match はネスト・ガードつきで、enum の中身もその場で束縛できる。網羅し忘れは警告 (エラーではない)。文字列リテラルへのマッチなど値パターンも強い。",
      },
      php: {
        status: "partial",
        note: "match 式 (8.0) は値の一致で分岐するだけで、型パターンや分解はない。検査も実行時。instanceof の連鎖か match(true) イディオムで代用する。",
      },
      haskell: {
        status: "yes",
        note: "パターンマッチは言語の本質部分。ネスト、ガード、view patterns、パターンシノニムまで。網羅性は警告 (GHC2024 ではデフォルト有効)。この機能の本家筋のひとつ。",
      },
      fsharp: {
        status: "yes",
        note: "match は網羅性警告つきで強力。アクティブパターンという「パターンを関数で拡張する」独自機構があり、表現力はトップクラス。",
      },
      ocaml: {
        status: "yes",
        note: "Haskell と同じく本家筋。ネスト・ガード・多相バリアントのパターン、網羅性はコンパイラ検査 (警告)。exception パターンなど独自の発展もある。",
      },
      python: {
        status: "partial",
        note: "match 文 (3.10) は構文的には本格的 (クラスパターン・ネスト・ガード)。ただし検査は実行時のみで、型安全ではない。mypy 等と組み合わせれば union に対する網羅性は静的に見てもらえる。",
      },
      ruby: {
        status: "no",
        note: "case/in によるパターンマッチ構文はある (2.7〜実験的、3.x で安定)。ただし静的な型がないので「型安全」ではなく、網羅性チェックもない。この行の趣旨には合わない。",
      },
      c: {
        status: "no",
        note: "switch は整数の等値分岐でしかなく、パターンマッチではない。分解も網羅性検査もない (enum に対する -Wswitch 警告があるだけ)。",
      },
      julia: {
        status: "partial",
        note: "コアにパターンマッチ構文はないが、多重ディスパッチが型による分岐と分解を兼ねる。ただし静的な網羅性検査はなく、Match.jl などの外部パッケージ頼み。",
      },
      elixir: {
        status: "partial",
        note: "パターンマッチは言語の中心機能で、代入ですらマッチ (= は代入ではなくマッチ演算子)。ネスト・ガード・バイナリマッチも強力。ただし静的型検査ではないので「型安全」ではない。構文力はトップ級。",
      },
      clojure: {
        status: "no",
        note: "コアにパターンマッチはない (外部ライブラリ core.match にはある)。destructuring はあるが分岐と一体の型安全なマッチングではない。",
      },
      dart: {
        status: "yes",
        note: "Dart 3 で本格的なパターンが入った。オブジェクトパターン・ネスト・ガード、sealed との組み合わせで網羅性はコンパイル時検査。switch 式もある。",
      },
      zig: {
        status: "yes",
        note: "switch がパターンマッチの役割。tagged union のペイロード capture、範囲パターン、enum の網羅はコンパイルエラー。ネスト分解の表現力は控えめだが型安全ではある。",
      },
      idris: {
        status: "yes",
        note: "依存型言語のパターンマッチはさらに強力で、マッチの結果で型自体が変わる (場合によっては片方のケースが型エラーになることを型が知っている)。網羅性は totality checking で検査。",
      },
      agda: {
        status: "yes",
        note: "網羅性は必ず検査され、dependently typed pattern matching では不可能なケースを型が排除する (absurd pattern)。証明の一部なので検査はこの表で最も厳格。",
      },
      lean: {
        status: "yes",
        note: "inductive の分解は網羅が強制され、依存型によりケースごとに型が精密に変わる。match 構文も現代的で読みやすい。",
      },
    },
  },

  {
    id: "raii",
    title: "RAII / 確定的リソース解放",
    subtitle: "スコープを抜けた瞬間に、確実に解放処理が走る",
    description:
      "ファイル・ソケット・メモリなどのリソースを、変数のスコープと結びつけて自動解放する仕組み。C++ のデストラクタと Rust の Drop が代表で、例外が飛んでも解放が保証される。GC 言語はメモリは自動回収されるが、ファイル等の外部リソースの解放タイミングは不定なので、with / using / defer のような明示的な scoped イディオムで代用する。",
    entries: {
      typescript: {
        status: "yes",
        note: "TS 5.2 / JS の Explicit Resource Management で `using` 宣言が入り、スコープ脱出時に Symbol.dispose が確実に呼ばれるようになった。try/finally を手で書かなくてよい。",
        code: `function process() {
  // スコープを抜けた瞬間に file[Symbol.dispose]() が呼ばれる
  using file = openFile("data.txt");

  // 例外が飛んでも解放される
  return file.read();
}`,
      },
      rust: {
        status: "yes",
        note: "Drop トレイトが RAII。スコープを抜けた時点で確実にデストラクタが走り、panic 時の巻き戻しでも実行される。Mutex ガードの解放などもこれで、言語設計の中核。",
        code: `{
    let file = File::open("data.txt")?;
    // file を使う…
}   // ← ここで file は確実に close される。
    // 早期 return や panic でも同じ`,
      },
      go: {
        status: "partial",
        note: "defer があり、関数を抜ける時に確実に実行される。ただしブロックスコープではなく関数スコープなのと、解放は自分で defer に書く必要がある (RAII ほど自動ではない)。",
        code: `func process() error {
    f, err := os.Open("data.txt")
    if err != nil {
        return err
    }
    defer f.Close()  // 関数を抜ける時に必ず実行

    return doSomething(f)
}`,
      },
      csharp: {
        status: "partial",
        note: "using 宣言 / using 文で IDisposable が確実に Dispose される。ただし対象は IDisposable 実装型に限られ、デストラクタ的な自動機構ではない (GC 前提の言語なので)。",
      },
      cpp: {
        status: "yes",
        note: "RAII の本家。デストラクタがスコープ脱出で確実に走り、例外のスタック巻き戻しでも実行される。スマートポインタ・ロックガードなど標準も充実。言語設計の中心思想そのもの。",
        code: `void process() {
    std::ifstream file("data.txt");
    std::lock_guard lock(mutex);
    // 例外が飛んでも、スコープを抜ければ
    // 両方のデストラクタが確実に走る
}`,
      },
      swift: {
        status: "partial",
        note: "ARC の reference counting で class の deinit は参照が切れた時点で走る (GC よりは確定的)。ただし循環参照で遅れない保証はなく、struct には deinit を書けない。defer 文はスコープ脱出時の確定的実行。",
      },
      java: {
        status: "partial",
        note: "try-with-resources で AutoCloseable の確実な close はできる。ただしこれは明示的イディオムで、GC 言語なのでオブジェクトの破棄タイミング自体は不定。finalize は非推奨。",
      },
      kotlin: {
        status: "partial",
        note: "use {} 拡張関数で Closeable の確実なクローズ。Java と同じく明示的イディオムで、RAII の自動性はない。",
      },
      scala: {
        status: "partial",
        note: "scala.util.Using で同様の scoped 解放ができる。 cats-effect 等の Resource 型は合成可能な解放管理でこの方向では強力だが、ライブラリ頼み。",
      },
      moonbit: {
        status: "no",
        note: "デストラクタや確定的解放の言語機能はない。GC 言語で、外部リソースは明示的に close する。",
      },
      php: {
        status: "partial",
        note: "PHP は参照カウント方式なので、参照が切れた時点でデストラクタが比較的確定的に走る (循環参照は GC 待ち)。ただし scoped な解放構文はなく、RAII というほどの文化はない。",
      },
      haskell: {
        status: "partial",
        note: "bracket パターンで確実な解放は書けるが関数を明示的に挟むイディオム。GC 言語でデストラクタはなく、ファイナライザは非確定的。ResourT モナド変換子ライブラリが実務では定番。",
      },
      fsharp: {
        status: "partial",
        note: "use キーワードで IDisposable のスコープ解放が書ける。.NET の using と同じく明示的イディオム。",
      },
      ocaml: {
        status: "partial",
        note: "Fun.protect や with_open 系の関数で確実な解放は書けるが明示的。GC 言語でデストラクタはない。",
      },
      python: {
        status: "partial",
        note: "with 文 (コンテキストマネージャ) は確定的な scoped 解放として確立していて、この用途は得意。ただしオブジェクト破棄のタイミング自体は処理系依存 (CPython は参照カウントで即時、PyPy は不定)。",
        code: `with open("data.txt") as f:
    data = f.read()
# ブロックを抜けた時点で f.close() が確実に呼ばれる。
# 例外でも同じ

# 複数リソースや async にも対応している`,
      },
      ruby: {
        status: "partial",
        note: "ブロックつきの File.open などが scoped 解放のイディオムで、ensure で確実な後処理も書ける。ただしオブジェクトの破棄タイミングは GC 任せで、RAII 的な自動機構はない。",
      },
      c: {
        status: "no",
        note: "言語機能はない。free/fclose はすべて手動で、早期 return やエラーパスでの解放忘れは C のバグの定番。GCC 拡張の cleanup 属性はあるが標準ではない。",
      },
      julia: {
        status: "partial",
        note: "do ブロック構文で scoped な解放が自然に書ける (open(...) do io ... end は確実に close される)。ただしオブジェクトの破棄自体は GC で、デストラクタ的な確定的機構ではない。",
      },
      elixir: {
        status: "no",
        note: "デストラクタやスコープ解放の機能はない。try/after で後処理は保証できるが明示的。プロセスの死に紐付けて監視・回収する BEAM 流のやり方はあるが、RAII とは別物。",
      },
      clojure: {
        status: "partial",
        note: "with-open マクロで scoped な close は書ける (try-with-resources のマクロ版)。それ以外の自動解放機構はない。",
      },
      dart: {
        status: "no",
        note: "デストラクタはなく (GC 言語)、using 的な scoped 解放構文もない。close を手で呼ぶか try/finally で確実に呼ぶ。",
      },
      zig: {
        status: "partial",
        note: "defer がスコープ脱出時に確実に実行される (ブロックスコープでも効くのは Go より強い)。ただしデストラクタ的な自動機構ではなく、解放処理は自分で defer に書く。errdefer はエラーパス専用で巧妙。",
        code: `fn process() !void {
    const file = try std.fs.cwd().openFile("data.txt", .{});
    defer file.close();  // ブロックを抜ければ確実に実行

    // エラーで抜けても close される
}`,
      },
      idris: {
        status: "no",
        note: "GC 言語で RAII はない。線形型を使えば「解放し忘れを型エラーにする」ことは理論上可能だが、標準的な仕組みではない。",
      },
      agda: {
        status: "no",
        note: "リソース管理の言語機能はない。証明支援系なのでそもそも実用的な入出力リソースの扱いは薄い。",
      },
      lean: {
        status: "partial",
        note: "ランタイムが参照カウント方式なので、最後の参照が切れた時点で即時解放される仕組みは内部にある。ただしユーザー向けの RAII/デストラクタ機構としては提供されていない。",
      },
    },
  },

  {
    id: "operator-overloading",
    title: "演算子オーバーロード",
    subtitle: "独自型に + や == の意味を定義する",
    description:
      "ユーザー定義型に対して + や * 、== などの演算子の意味を定義できるか。数値型 (複素数・行列・金融計算の Decimal など) を作るときに記法が自然になる。乱用を嫌って意図的に持たない言語 (Java・Go) と、演算子を単なる関数/メソッドとして扱う言語 (Scala・Ruby) に分かれる。TypeScript は JavaScript の制約上、持たない。",
    entries: {
      typescript: {
        status: "no",
        note: "JavaScript の仕様上、演算子オーバーロードはない (tc39 に提案すらほぼ立ち消え)。valueOf/toString 経由の暗黙変換に頼ると型が崩壊するので、実務では add() のようなメソッドで諦める。",
      },
      rust: {
        status: "yes",
        note: "std::ops のトレイト (Add, Mul, PartialEq など) を実装すれば演算子が使える。トレイトなので実装できる意味づけが制限され、乱用を防ぐ設計。",
        code: `use std::ops::Add;

struct Vector2 { x: f64, y: f64 }

impl Add for Vector2 {
    type Output = Self;
    fn add(self, rhs: Self) -> Self {
        Self { x: self.x + rhs.x, y: self.y + rhs.y }
    }
}

// v1 + v2 と書ける`,
      },
      go: {
        status: "no",
        note: "演算子オーバーロードは意図的に排除された (読みやすさ優先の設計判断)。数値計算ライブラリは Add() メソッドを並べることになる。",
      },
      csharp: {
        status: "yes",
        note: "operator + などを静的メソッドとして型に定義できる。==/!= やキャスト演算子、true/false 演算子まで対応。struct 型との相性がよい。",
        code: `public readonly struct Vector2 {
    public double X { get; }
    public double Y { get; }

    public static Vector2 operator +(Vector2 a, Vector2 b)
        => new(a.X + b.X, a.Y + b.Y);
}`,
      },
      cpp: {
        status: "yes",
        note: "ほぼすべての演算子を自由に定義できる最も解放された言語 (スコープ解決やメンバアクセス以外)。自由すぎて乱用の歴史もある。<< のストリーム入出力への流用は有名。",
      },
      swift: {
        status: "yes",
        note: "既存演算子のオーバーロードに加えて、新しい演算子記号自体を定義できる (優先度グループも指定)。prefix/infix/postfix も。",
      },
      java: {
        status: "no",
        note: "演算子オーバーロードは意図的に排除された (C++ の乱用への反動)。BigDecimal が add() を並べる不自由さは Java あるある。",
      },
      kotlin: {
        status: "yes",
        note: "operator 修飾子つきの決まった名前のメソッド (plus, times, compareTo など) として定義する方式。演算子と意味の対応が固定されていて乱用しにくい。",
        code: `data class Vector2(val x: Double, val y: Double) {
    operator fun plus(o: Vector2) = Vector2(x + o.x, y + o.y)
}

// v1 + v2 と書ける`,
      },
      scala: {
        status: "yes",
        note: "演算子は単なるメソッド (+ は plus ではなく + という名前のメソッド)。識別子に記号が使えるので自然な表記になる。自由度は高く、ライブラリ独自記法が跋扈した歴史も。",
      },
      moonbit: {
        status: "yes",
        note: "トレイト (Add 等) の実装で演算子をオーバーロードできる。Rust と似た方式。",
      },
      php: {
        status: "no",
        note: "ユーザー定義の演算子オーバーロードはない。GMP など内部クラスに限定的な例外があるだけ。",
      },
      haskell: {
        status: "yes",
        note: "演算子は単なる関数で、型クラス (Num など) を通じてオーバーロードされる。独自演算子の定義も自由で、記号演算子の文化が強い。自由すぎてライブラリごとに記法が違う問題も。",
      },
      fsharp: {
        status: "yes",
        note: "型に静的メンバとして演算子を定義できる。カスタム演算子も定義可能。",
      },
      ocaml: {
        status: "partial",
        note: "演算子は関数なので新しい記号演算子は定義できるが、+ を自分の型に多重定義する仕組みはない (型ごとに Float 用 +. のように演算子が分かれているのがその表れ)。modular implicits 待ちの領域。",
      },
      python: {
        status: "yes",
        note: "dunder メソッド (__add__, __eq__ など) を定義すれば演算子が使える。NumPy の行列計算などが自然に書けるのはこれのおかげ。",
        code: `class Vector2:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, other):
        return Vector2(self.x + other.x, self.y + other.y)

# v1 + v2 と書ける`,
      },
      ruby: {
        status: "yes",
        note: "演算子はメソッドなので再定義できる。+ や == だけでなく [] や <=> (宇宙船演算子) も。DSL 構築に多用される文化。",
      },
      c: {
        status: "no",
        note: "演算子オーバーロードはない。ジェネリックな選択として _Generic (C11) があるが、演算子の意味は変えられない。",
      },
      julia: {
        status: "yes",
        note: "演算子は関数で、多重ディスパッチで自分の型への意味を追加するのが標準的な流儀。Unicode 演算子も使え、数値計算の記法はこの表で最も自然な部類。",
        code: `struct Vector2
    x::Float64
    y::Float64
end

import Base: +
+(a::Vector2, b::Vector2) = Vector2(a.x + b.x, a.y + b.y)

# v1 + v2 と書ける`,
      },
      elixir: {
        status: "no",
        note: "既存演算子の再定義はできない。一部のカスタム演算子は定義可能だが制限が厳しく、オーバーロードの文化はない。",
      },
      clojure: {
        status: "partial",
        note: "+ は関数なので自分の型用の加算関数を作ることはできるが、+ そのものを型に応じて多重定義する仕組みはない (マルチメソッドで自作はできる)。前置記法なのでそもそも演算子らしく見えない。",
      },
      dart: {
        status: "yes",
        note: "operator + などをメソッドとして定義できる。Kotlin に近い方式で、定義できる演算子の種類は固定。",
      },
      zig: {
        status: "no",
        note: "演算子オーバーロードは意図的に排除されている (隠れた制御フローを嫌う設計)。add() のような関数呼び出しになる。",
      },
      idris: {
        status: "yes",
        note: "演算子は関数で、インターフェース (型クラス相当) によるオーバーロードができる。独自記法の定義力は高い。",
      },
      agda: {
        status: "yes",
        note: "mixfix 記法でほぼ任意の構文を定義でき、演算子の自由度はこの表で最強。証明の可読性のために記法を凝る文化がある。",
      },
      lean: {
        status: "yes",
        note: "型クラス (HAdd など) による多重化と、notation による自由な記法定義ができる。数学ライブラリの自然な記法はこれで実現されている。",
      },
    },
  },
);

// --- 所有権 / ゼロコスト / 整数 ---

EXPRESSIONS.push(
  {
    id: "ownership",
    title: "コンパイル時の所有権・借用チェック",
    subtitle: "二重解放・use-after-free・データ競合をコンパイル時に防ぐ",
    description:
      "メモリやリソースの「持ち主」と「貸し出し」を型システムで追跡し、解放忘れ・二重解放・ dangling pointer・データ競合をコンパイルエラーにする仕組み。Rust の所有権システムが唯一無二の本実装。なお GC 言語はメモリ安全ではあるが、それは実行時の回収であって借用チェックではない (データ競合は防げない)。また Elixir や Clojure のように「全て immutable にして共有を捨てる」ことで別解を取る言語もある。",
    entries: {
      typescript: { status: "no", note: "JS エンジン任せの GC で、所有権や借用の概念はない。SharedArrayBuffer を使うとデータ競合は普通に起こせる。" },
      rust: {
        status: "yes",
        note: "言語の存在意義そのもの。所有権・借用・ライフタイムをコンパイル時に検査し、GC なしで use-after-free・二重解放・データ競合を防ぐ。&mut の排他性がデータ競合防止の鍵。",
        code: `let v = vec![1, 2, 3];
let r = &v;      // 借用 (読み取り)

// let m = &mut v;  // コンパイルエラー:
                    // 読み取り借用がある間は可変借用できない

println!("{r:?}");
drop(v);
// println!("{r:?}");  // コンパイルエラー:
                        // 所有者が死んだ後の dangling`,
      },
      go: { status: "no", note: "GC なのでメモリ解放の問題は起きないが、データ競合は普通に起きる。検出はランタイムの race detector (実行時検査) で、コンパイル時の所有権機構はない。" },
      csharp: { status: "no", note: "GC 言語。参照の生存期間を型で追う機構はない (unsafe コードや span の ref safety に一部制約はあるが本質的な所有権システムではない)。" },
      cpp: {
        status: "partial",
        note: "unique_ptr / move セマンティクスで所有権を表す術はあるが、コンパイラは借用を追跡しない。use-after-move や dangling は未定義動作で静かに腐る。borrow checker はない。",
      },
      swift: {
        status: "partial",
        note: "変数の排他的アクセス (exclusivity) の検査と、Swift 6 の strict concurrency によるコンパイル時データ競合防止はある。consume/borrow の所有権機能も追加されつつあるが、Rust ほど中心的ではない。ARC + GC なしの構成は近い。",
      },
      java: { status: "no", note: "GC 言語。データ競合は普通に起き、synchronized などは実行時の約束でしかない。" },
      kotlin: { status: "no", note: "GC 言語。JVM と同じ。" },
      scala: { status: "no", note: "GC 言語。JVM と同じ。" },
      moonbit: { status: "no", note: "GC (および WASMGC) ベースで、所有権チェックの機構はない。" },
      php: { status: "no", note: "参照カウント + GC。共有ミュータブル状態をスレッドで扱う文化自体が薄い (リクエスト単位で状態が捨てられる)。" },
      haskell: {
        status: "partial",
        note: "純粋性と immutable なデータ構造により、そもそもデータ競合が起きにくい。線形型 (LinearTypes 拡張) で所有権的な検査も研究段階ながら存在する。ただし Rust のような実用的な借用チェックではない。",
      },
      fsharp: { status: "no", note: "GC 言語。所有権の検査機構はない。" },
      ocaml: { status: "no", note: "GC 言語。データ競合については OCaml 5 のマルチコアで課題になったが、型で防ぐ機構はない。" },
      python: { status: "no", note: "GC + 参照カウント。データ競合は GIL が偶然的に緩和してきたが、free-threaded ビルドでは普通の問題になる。" },
      ruby: { status: "no", note: "GC。GVL があるがデータ競合は起きる。" },
      c: { status: "no", note: "すべて手動。二重解放・use-after-free は C のセキュリティ脆弱性の定番で、コンパイラは何も教えてくれない。" },
      julia: { status: "no", note: "GC 言語。スレッド間のデータ競合は起き得て、型システムでは防げない。" },
      elixir: {
        status: "partial",
        note: "別解: データはすべて immutable で、プロセス間で共有メモリを持たないため、データ競合が構造的に存在しない。所有権チェックではなく「共有を捨てる」ことで同じ問題を消している。",
      },
      clojure: {
        status: "partial",
        note: "Elixir と同じく別解。永続データ構造が immutable なので、参照を共有しても競合しない。変わる状態は atom/ref の STM 経由に限定される。",
      },
      dart: { status: "no", note: "GC 言語。isolate 間はメモリを共有しないのでデータ競合は起きにくいが、所有権チェックではない。" },
      zig: { status: "no", note: "手動メモリ管理で所有権の静的検査はない (二重解放の検出はテスト時のアロケータがやってくれる程度)。実行時の安全性チェックはあるがコンパイル時ではない。" },
      idris: { status: "partial", note: "線形型が言語にあり、リソースを「ちょうど1回使う」ことを型で強制できる。QTT (quantity type theory) ベースなので所有権にかなり近いことが型で書ける。ただし Rust のような実務特化の検査ではない。" },
      agda: { status: "no", note: "メモリ管理はランタイム任せで、所有権の検査機構はない。" },
      lean: { status: "partial", note: "ランタイムは参照カウントで、コンパイラが borrow 推論と reuse (使い回し) 最適化を行う。ユーザーが所有権を書く仕組みではないが、裏側の実装はかなり所有権的。" },
    },
  },

  {
    id: "zero-cost-abstraction",
    title: "ゼロコスト抽象化・メモリレイアウト制御",
    subtitle: "抽象化してもランタイムコストがゼロ。配置も制御できる",
    description:
      "抽象化 (ジェネリクス・高階関数・型による分離) を使っても、使わなければコストゼロ・使っても手書きと同等にコンパイルされる性質 (ゼロコスト抽象化) と、struct のフィールド配置・アラインメント・パッキングを制御できる性質。組み込み・高性能計算・FFI で効く。GC 言語はオブジェクトがヒープにポインタ経由で散らばるため、配列内に構造体をインラインで敷き詰めることすら難しい。",
    entries: {
      typescript: { status: "no", note: "JS エンジンがオブジェクトレイアウトを隠蔽し、配列も実質ダック。抽象化のコストはエンジンの JIT 次第で、制御できない。" },
      rust: {
        status: "yes",
        note: "ゼロコスト抽象化は売り文句そのもの (ジェネリクスは単相化、トレイトオブジェクト以外は静的ディスパッチ)。レイアウトは repr(C) / repr(packed) / repr(align) で制御できる。",
        code: `#[repr(C)]  // C と同じフィールド配置を保証
struct Packet {
    seq: u32,
    flags: u8,
}

// ジェネリックな関数は型ごとに単相化され、
// 手書きと同じ機械語になる (抽象化のコストゼロ)
fn sum<T: std::ops::Add<Output = T> + Copy>(a: T, b: T) -> T {
    a + b
}`,
      },
      go: {
        status: "partial",
        note: "struct は値型でレイアウトはコンパイラが詰めてくれるが、パッキング・アライメントの細かい制御はない (unsafe なら多少)。ジェネリクスは shape 単位の実装で完全な単相化ではなく、インターフェース経由は動的ディスパッチ。",
      },
      csharp: {
        status: "partial",
        note: "struct は値型で [StructLayout] による配置制御はある。ジェネリクスは実行時まで共有されるが struct では特殊化される。ただし class が基本でヒープ配置が多く、制御は限定的。",
      },
      cpp: {
        status: "yes",
        note: "ゼロコスト抽象化の原則は C++ の設計思想そのもの (テンプレートは単相化、inline 展開)。alignas / pragma pack / ビットフィールドでレイアウトも制御できる。",
      },
      swift: {
        status: "partial",
        note: "struct は値型でジェネリクスは特殊化されるが、レイアウトの細かい制御は公開されていない。@frozen や UnsafeRawPointer 系で限定的。",
      },
      java: {
        status: "no",
        note: "オブジェクトはすべてヒープでレイアウトは JVM の管轄。配列にオブジェクトを敷き詰められずキャッシュ効率も悪い。Valhalla (値オブジェクト) が長年開発中だが、レイアウト制御までは来ない。",
      },
      kotlin: {
        status: "partial",
        note: "JVM の制約は同じだが、value class (inline class) でボックス化なしの型安全ラッパーが書ける。ただし配列内のインライン配置やレイアウト制御はできない。",
      },
      scala: {
        status: "partial",
        note: "opaque type alias はコンパイル時のみ存在し実行時コストゼロの型区別ができる。ただし JVM の制約でレイアウト制御はない。",
      },
      moonbit: { status: "partial", note: "struct は値型的に配置されるが、パッキングやアライメントの制御はない。" },
      php: { status: "no", note: "すべて zval とハッシュテーブル。レイアウト制御は皆無。" },
      haskell: {
        status: "partial",
        note: "UNPACK pragma や unboxed 型で一部分布制御はでき、最適化も強力。ただしレイアウトを直接制御する仕組みはなく、デフォルトはポインタだらけ。",
      },
      fsharp: { status: "partial", note: "struct と StructLayout は使える (.NET なので)。ただし言語の中心イディオムは class/参照型。" },
      ocaml: { status: "no", note: "レイアウトはコンパイラが決める (int はタグつき即値、float array は特別扱いなど)。ユーザーからの制御はない。" },
      python: { status: "no", note: "すべてがヒープオブジェクトでレイアウト制御はない。NumPy が速いのは Python を脱出して C 配列を直接触るから。" },
      ruby: { status: "no", note: "すべてオブジェクト。制御なし。" },
      c: {
        status: "yes",
        note: "レイアウト制御は完全 (pragma pack, aligned attribute, ビットフィールド、手動パディング)。ゼロコスト抽象化は「抽象化する機能がそもそも薄い」ので自明だが、インライン + マクロでやることはやる。",
      },
      julia: {
        status: "yes",
        note: "isbits 型は配列内にインラインで敷き詰められ、関数はすべて型特殊化でコンパイルされる。抽象化のコストがほぼゼロで高性能数値計算が書けるのが売り。ただしフィールドの細かい配置制御は限定的。",
      },
      elixir: { status: "no", note: "BEAM VM 上で、レイアウト制御はない。バイナリマッチングでビットレベルの読み書きは得意だが、それはデータ表現であってメモリレイアウトではない。" },
      clojure: { status: "no", note: "JVM でレイアウト制御なし。" },
      dart: { status: "no", note: "GC 言語でレイアウト制御はない。FFI での struct 表現はあるがヒープオブジェクトの配置制御ではない。" },
      zig: {
        status: "yes",
        note: "packed struct / extern struct / align() でレイアウトを完全に制御できる。ジェネリクスは comptime による単相化なのでゼロコスト。この用途では最強格のひとつ。",
        code: `const Packet = packed struct {
    seq: u32,
    flags: u4,
    type_: u4,  // ビット単位で詰め込める
};

comptime {
    // コンパイル時にレイアウトを検証できる
    @compileLog(@sizeOf(Packet));
}`,
      },
      idris: { status: "no", note: "レイアウト制御はない。" },
      agda: { status: "no", note: "レイアウト制御はない。" },
      lean: {
        status: "partial",
        note: "small object は即値で扱われ参照カウントの reuse 最適化もある。ただしユーザーからのレイアウト制御は限定的。",
      },
    },
  },

  {
    id: "integer-overflow",
    title: "整数オーバーフローの制御・厳密な数値型",
    subtitle: "i32/u64 の区別と、溢れた時に何が起きるかを選べる",
    description:
      "整数型のビット幅・符号を型で厳密に区別し、オーバーフロー時の挙動 (ラップ/パニック/飽和/エラー) を制御できるか。Rust・Zig・Swift はデバッグ時にパニックし、wrapping/saturating/checked の演算子が明示的に分かれている。対照的に Java は黙ってラップし、C の符号ありオーバーフローは未定義動作 (最適化で消されることすらある)。Python や Elixir は任意精度なのでそもそも溢れないが、それは制御とは別の話。",
    entries: {
      typescript: {
        status: "no",
        note: "整数型すらない (number は f64)。安全な整数は 2^53 までで、BigInt は別世界。ビット幅の制御もオーバーフローの概念もない。",
      },
      rust: {
        status: "yes",
        note: "i8〜i128/u8〜u128/isize/usize を厳密に区別。デバッグではオーバーフローで panic、リリースではラップ。checked_/wrapping_/saturating_/overflowing_ で挙動を明示できる。",
        code: `let x: u8 = 255;

// x + 1 はデバッグでは panic、リリースでは 0 にラップ

x.checked_add(1)   // Option<u8>: None
x.wrapping_add(1)  // 0 (明示的なラップ)
x.saturating_add(1) // 255 (飽和)`,
      },
      go: {
        status: "partial",
        note: "int8〜uint64 の厳密な型はあるが、オーバーフローは黙ってラップする (仕様で定義済み)。検査や制御の仕組みはない。",
      },
      csharp: {
        status: "yes",
        note: "checked/unchecked コンテキストでオーバーフロー時に例外を投げるか選べる (プロジェクト単位でも設定可)。厳密な幅つき整数型も揃っている。",
      },
      cpp: {
        status: "partial",
        note: "符号なしはラップが定義されているが、符号ありのオーバーフローは未定義動作 (最適化で前提にされる)。ライブラリでの検査は可能だが言語機能としての制御は弱い。",
      },
      swift: {
        status: "yes",
        note: "デフォルトでオーバーフローはトラップ (実行時停止)。&+ や &- などの専用演算子で明示的にラップできる。Int/UInt/Int8... と厳密な型も揃う。",
      },
      java: {
        status: "partial",
        note: "int/long は厳密だが、オーバーフローは黙ってラップ (仕様で定義)。Math.addExact 系で例外にできるが明示的。符号なし型はない。",
      },
      kotlin: {
        status: "partial",
        note: "JVM と同じく黙ってラップ。UInt などの符号なし型はあるが、オーバーフロー制御は変わらない。",
      },
      scala: { status: "partial", note: "JVM と同じ。" },
      moonbit: {
        status: "partial",
        note: "Int/Int64/UInt など固定幅の型はある。オーバーフロー時の挙動制御は限定的。",
      },
      php: {
        status: "no",
        note: "int は 64bit だが、オーバーフローすると黙って float になる (整数としての厳密さを失う)。制御の仕組みはない。",
      },
      haskell: {
        status: "partial",
        note: "Int (固定幅、黙ってラップ) と Integer (任意精度) を型で選べるのは良いが、固定幅での制御は少ない。",
      },
      fsharp: { status: "partial", note: ".NET の checked 相当として Checked モジュールの演算子がある (open Checked で演算子が例外を投げるようになる)。" },
      ocaml: { status: "partial", note: "int は 63bit 固定で黙ってラップ。Int32/Int64/Nativeint は別型。任意精度はライブラリ。" },
      python: {
        status: "partial",
        note: "int は任意精度なのでオーバーフローしない。ただしそれは「制御」ではなく「問題が消える」ので、ビット幅が必要な低レベル用途には struct や numpy で別世界に行く。",
      },
      ruby: { status: "partial", note: "Python と同じく任意精度に自動昇格する。" },
      c: {
        status: "partial",
        note: "unsigned のラップは定義されているが、signed のオーバーフローは未定義動作。-fwrapv で挙動を固定できるが言語機能ではなくコンパイラフラグ。厳密な型はある (stdint.h)。",
      },
      julia: {
        status: "partial",
        note: "Int64 など固定幅で黙ってラップ (定義済み)。Base.Checked モジュールで例外を投げる演算もある。BigInt もある。型は豊富だが制御は opt-in。",
      },
      elixir: { status: "partial", note: "整数は任意精度なのでオーバーフローしない。ビット幅が必要な場合はバイナリ/ビットストリングの世界。" },
      clojure: {
        status: "partial",
        note: "long でも + はオーバーフロー時に例外を投げる (Math.addExact 系)。+' でラップも選べ、BigInt へは自動昇格もある。意外と制御はある方。",
      },
      dart: { status: "partial", note: "int は 64bit でネイティブではラップ。ただし Web にコンパイルすると JS の number になるため挙動が変わる、という罠がある。" },
      zig: {
        status: "yes",
        note: "任意ビット幅の整数型 (i7 など) すら作れる。オーバーフローは安全ビルドで panic、+% などで明示的ラップ、@addWithOverflow で検査。制御はこの表で最も細かい。",
        code: `const x: u8 = 255;

// x + 1 は Debug/ReleaseSafe で panic

const y = x +% 1;           // 明示的ラップ -> 0
const z = @addWithOverflow(x, 1);  // .{ value, overflow_bit }`,
      },
      idris: {
        status: "yes",
        note: "固定幅整数に加えて、「値が範囲内である」ことを型で証明できる (依存型の応用)。静的な排除は重いが原理的には最強。",
      },
      agda: { status: "yes", note: "型レベルで数値の性質を証明に埋め込める。実用性は別として表現力は最上位。" },
      lean: {
        status: "yes",
        note: "UInt8〜UInt64 の厳密な型と、オーバーフローの定義が明確。さらに証明を伴えば「オーバーフローしないこと」を型で保証できる。",
      },
    },
  },
);

// --- ユーティリティ型 / テンプレートリテラル型 / 構造的部分型 ---

EXPRESSIONS.push(
  {
    id: "utility-types",
    title: "型の写像・ユーティリティ型",
    subtitle: "既存の型から別の型を計算する (Partial<T>, Pick<T, K> など)",
    description:
      "型を引数にとり、型を返す計算。TypeScript のユーティリティ型 (Partial・Pick・Omit・Record) や mapped types / conditional types は、オブジェクト型のフィールドを型レベルで操作できる。構造的なオブジェクト型を持つ言語でないとそもそも対象がなく、ほとんどの言語では「型クラスや派生マクロで生成する」「諦める」のどちらか。依存型言語では型が第一級の値なので、この種の計算はごく普通の関数として書ける。",
    entries: {
      typescript: {
        status: "yes",
        note: "この機能の代名詞。mapped types・conditional types・keyof で型レベルの構造変換が書け、ライブラリの型定義の表現力を支えている。",
        code: `type User = { id: number; name: string; email: string };

// 既存の型から新しい型を計算する
type UserDraft = Partial<User>;           // 全部 optional
type UserPreview = Pick<User, "id" | "name">;
type UserWithoutEmail = Omit<User, "email">;

// 自分でも写像を定義できる
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};`,
      },
      rust: {
        status: "no",
        note: "型レベルの構造変換はない (フィールドを列挙して型を作り変える仕組みがない)。derive マクロでコード生成はできるが、それは型の写像ではなくマクロによるコード生成。",
      },
      go: { status: "no", note: "ジェネリクスはあるが、構造体のフィールドを型レベルで写像する機能はない。" },
      csharp: { status: "no", note: "ジェネリクスはあっても、型の構造を写像する機能はない。record の with 式は値レベルの話。" },
      cpp: {
        status: "partial",
        note: "template メタプログラミングと type traits で型から型を計算することは古くからできる (remove_const など)。ただし構造的なオブジェクトのフィールド写像は、反射がないとできない。C++26 の反射でようやく道が開けたところ。",
      },
      swift: { status: "no", note: "型の写像はない。macro はコード生成であって型レベルの写像ではない。" },
      java: { status: "no", note: "ジェネリクスは use-site の型引数だけで、型を写像する機能はない。" },
      kotlin: { status: "no", note: "同様にない。" },
      scala: {
        status: "partial",
        note: "Scala 3 の Mirror と型レベルのタプルで、case class のフィールドを型レベルに取り出して計算することはできる (typeclass 派生の土台)。ただし書き味は TypeScript の気軽さとは別次元。",
      },
      moonbit: { status: "no", note: "ない。" },
      php: { status: "no", note: "ない。ジェネリクスすらランタイムにはない。" },
      haskell: {
        status: "partial",
        note: "type families で型から型を計算できる。ただしレコードの構造写像は直結せず、Generics/sop ライブラリ経由でかなり込み入った話になる。",
      },
      fsharp: { status: "no", note: "ない。型プロバイダは外部スキーマからの生成であって写像ではない。" },
      ocaml: { status: "no", note: "ない。ppx でのコード生成は別レイヤ。" },
      python: { status: "no", note: "typing に mapped types 相当はない。TypedDict など個別の仕組みがあるだけ。" },
      ruby: { status: "no", note: "ない。" },
      c: { status: "no", note: "ない。" },
      julia: {
        status: "partial",
        note: "型は第一級の値なので、型を引数にとり型を返す関数は普通に書ける (型は実行時にも触れる)。ただし構造的なオブジェクトのフィールド写像として使う文化はなく、静的検査もない。",
      },
      elixir: { status: "no", note: "ない。" },
      clojure: { status: "no", note: "ない。" },
      dart: { status: "no", note: "ない。extension type は既存型のラップであって写像ではない。" },
      zig: {
        status: "yes",
        note: "@typeInfo で型の構造を comptime で覗き、@Type で新しい型を構成できる。つまり構造的な型の写像が言語機能として書ける。TypeScript とは流派が違うが、能力としてはかなり高い。",
        code: `// 全フィールドを optional にする型関数、のようなものが
// comptime で書ける
fn Partial(comptime T: type) type {
    const info = @typeInfo(T).@"struct";
    var fields: [info.fields.len]std.builtin.Type.StructField = undefined;
    inline for (info.fields, 0..) |f, i| {
        fields[i] = f;
        fields[i].type = @Type(.{
            .optional = .{ .child = f.type },
        });
        fields[i].default_value_ptr = &@as(?f.type, null);
    }
    return @Type(.{ .@"struct" = .{
        .layout = .auto,
        .fields = &fields,
        .decls = &.{},
        .is_tuple = false,
    } });
}`,
      },
      idris: {
        status: "yes",
        note: "型は第一級の値なので、型を受けて型を返すのは普通の関数。オブジェクト的な構造の写像も計算として書ける。表現力は TypeScript の上位。",
      },
      agda: { status: "yes", note: "同じく型が第一級で、型を計算する関数は普通に書ける。" },
      lean: {
        status: "yes",
        note: "型は項なので、型を返す関数は普通のプログラム。マクロ/elab による派生機構も強力。",
      },
    },
  },

  {
    id: "template-literal-types",
    title: "テンプレートリテラル型",
    subtitle: "パターンに合う文字列だけを型で許す",
    description:
      "文字列リテラル型をパターン化し、「#から始まる任意の文字列」「size- プレフィックスつき」のように、構造を持つ文字列だけを許す型。TypeScript 固有の機能で、CSS 値・ルートパス・イベント名など文字列ベースの API を型安全にする。他言語には基本的に存在しないが、依存型言語では「任意の述語で絞った文字列」を型にできるので上位互換と言える。",
    entries: {
      typescript: {
        status: "yes",
        note: "この機能の本家かつほぼ唯一の実装。type レベルで文字列のパターンを構成でき、infer による抽出もできる。",
        code: `type HexColor = \`#\${string}\`;
type Size = \`\${number}px\` | \`\${number}rem\`;

const a: HexColor = "#ff0000";  // OK
// const b: HexColor = "red";   // コンパイルエラー

// パターンからの抽出もできる
type ExtractSize<T> =
  T extends \`\${infer N}px\` ? N : never;`,
      },
      rust: { status: "no", note: "ない。文字列の構造を型に入れる術はない。" },
      go: { status: "no", note: "ない。" },
      csharp: { status: "no", note: "ない。" },
      cpp: { status: "no", note: "ない。固定文字列を型に入れることはできてもパターンではない。" },
      swift: { status: "no", note: "ない。" },
      java: { status: "no", note: "ない。" },
      kotlin: { status: "no", note: "ない。" },
      scala: { status: "no", note: "リテラル型はあるが、文字列の構造パターンを型にする機能はない。" },
      moonbit: { status: "no", note: "ない。" },
      php: { status: "no", note: "ない。" },
      haskell: { status: "no", note: "型レベル Symbol はあるが、その構造をパターンで絞る機能はない。" },
      fsharp: { status: "no", note: "ない。" },
      ocaml: { status: "no", note: "ない。" },
      python: { status: "no", note: "Literal 型はあるがパターン化はない。" },
      ruby: { status: "no", note: "ない。" },
      c: { status: "no", note: "ない。" },
      julia: { status: "no", note: "ない。" },
      elixir: { status: "no", note: "ない。" },
      clojure: { status: "no", note: "ない。" },
      dart: { status: "no", note: "ない。" },
      zig: { status: "no", note: "ない。" },
      idris: {
        status: "yes",
        note: "依存型なので「述語を満たす文字列」という型が書ける。テンプレートリテラル型より一般で、パターンではなく任意の計算で絞れる。ただし使うには証明が必要で、気軽さは TypeScript に遠く及ばない。",
        code: `-- 「# で始まる文字列」という型 (述語を型に埋め込む)
data IsHex : String -> Type where
  MkIsHex : IsHex s  -- 実際は先頭が # である証明を要求

HexColor : Type
HexColor = (s : String ** isHexString s = True)

-- 条件は bool 返す普通の関数で書ける。
-- TypeScript のパターンより遥かに強力だが、
-- 値を作るには証明を渡す必要がある`,
      },
      agda: { status: "yes", note: "同じく。任意の述語で文字列を絞った型を作れる。" },
      lean: {
        status: "yes",
        note: "subtype で「述語を満たす文字列」をそのまま型にできる。証明は必要だが、decide 等で自動で済むケースも多い。",
        code: `def isHexColor (s : String) : Bool :=
  s.startsWith "#"

def HexColor := { s : String // isHexColor s = true }

-- 使うには証明が必要 (静的に検査される)`,
      },
    },
  },

  {
    id: "structural-typing",
    title: "ダックタイピング / 構造的部分型",
    subtitle: "名前ではなく構造で「この型を満たす」とみなす",
    description:
      "型の適合を、宣言した名前 ( nominal ) ではなく、持っているメンバや操作の構造で判断する性質。TypeScript の型システムは構造的部分型で、interface の implements 宣言なしに適合する。Go の interface は明示的な実装宣言なしに自動で満たされる。対照的に Rust や Haskell は trait impl / instance を明示する nominal な世界。動的言語のダックタイピングは実行時版で、静的検査があるかは別問題。",
    entries: {
      typescript: {
        status: "yes",
        note: "型システム全体が構造的部分型。implements 宣言は単なるチェックの補助で、宣言がなくても構造が合えば適合する。API の柔軟さの源泉。",
        code: `interface Drawable {
  draw(): void;
}

// implements を書いていなくても、構造が合えば適合する
const obj = {
  draw() { console.log("draw"); },
  extra: 123,
};

function render(d: Drawable) {}
render(obj);  // OK (構造的に適合)`,
      },
      rust: { status: "no", note: "nominal。trait は impl を明示的に書く必要があり、メソッドが偶然一致していても適合しない。" },
      go: {
        status: "yes",
        note: "interface は構造的。implements の宣言なしに、メソッド集合を満たせば自動で適合する (静的に検査される点で TypeScript と同じ側)。",
        code: `type Stringer interface {
    String() string
}

// 宣言不要。String() メソッドを持てば自動で適合
type User struct{ Name string }

func (u User) String() string { return u.Name }

var s Stringer = User{"taro"}  // OK`,
      },
      csharp: { status: "no", note: "nominal。interface は class 宣言で明示する必要がある。" },
      cpp: {
        status: "partial",
        note: "テンプレートはコンパイル時のダックタイピングで、コンセプト (C++20) で構造的に制約できる。ただしこれは部分型の仕組みではなく、テンプレートの実引数の話。",
      },
      swift: { status: "no", note: "nominal。protocol 適合は明示的に宣言する (extension で後から足せるのは構造的寄りだが、宣言は必要)。" },
      java: { status: "no", note: "nominal。" },
      kotlin: { status: "no", note: "nominal。" },
      scala: { status: "no", note: "nominal (Scala 3 の structural type は selectDynamic リフレクション的で別物)。" },
      moonbit: { status: "no", note: "trait の impl は明示的に書く。" },
      php: {
        status: "partial",
        note: "型宣言は nominal だが、そもそも型を書かなければ実行時のダックタイピングになる (静的検査はない)。",
      },
      haskell: { status: "no", note: "nominal。型クラスの instance は明示的に宣言する。" },
      fsharp: {
        status: "partial",
        note: "インターフェースは nominal。ただし statically resolved type parameters (SRTP) は「このメンバを持つ型」という制約をコンパイル時に課せる、構造的な仕組み (対象は限定的で書き味も重い)。",
      },
      ocaml: {
        status: "partial",
        note: "オブジェクト型は構造的で、「このメソッドを持つ型」をそのまま書ける (型注釈に現れる)。ただし OCaml でオブジェクトを使う文化は薄く、実質的には活用されない。",
      },
      python: {
        status: "yes",
        note: "実行時はダックタイピングが文化そのもの。typing.Protocol で静的な構造的部分型も書ける (mypy/pyright が検査)。",
        code: `from typing import Protocol

class Drawable(Protocol):
    def draw(self) -> None: ...

# 継承していなくても、構造が合えば適合
class Circle:
    def draw(self) -> None: ...

def render(d: Drawable) -> None: ...
render(Circle())  # 型チェッカ上 OK`,
      },
      ruby: {
        status: "partial",
        note: "ダックタイピングは Ruby の哲学そのもの (quacks like a duck)。ただし静的な検査はなく、実行時にメソッドがあればいいだけ。構造的部分「型」とは言えない。",
      },
      c: { status: "no", note: "ない。" },
      julia: {
        status: "yes",
        note: "インターフェース宣言がなく、多重ディスパッチで「必要な関数が定義されていれば動く」世界。formal な interface 適合の概念がないので、事実上のダックタイピング。ただし静的検査はない。",
      },
      elixir: {
        status: "partial",
        note: "protocol は明示的な実装が必要だが、実際のコードはパターンマッチで構造的に分岐するのでダックタイピング的。静的検査はない。",
      },
      clojure: {
        status: "partial",
        note: "マップはすべて同じ構造でキーアクセスなので、事実上のダックタイピング。protocol は nominal 寄り。静的検査はない。",
      },
      dart: { status: "no", note: "nominal。" },
      zig: {
        status: "partial",
        note: "anytype や comptime な型検査で、コンパイル時のダックタイピングが書ける (std.Random などは事実上それ)。ただし部分型の仕組みではない。",
      },
      idris: { status: "no", note: "interface (型クラス相当) の実装は明示的。" },
      agda: { status: "no", note: "instance は明示的 (instance argument は自動解決されるが登録は必要)。" },
      lean: { status: "no", note: "typeclass instance は明示的に登録する。" },
    },
  },
);

// --- マルチスレッド / マルチプロセス / コンパイル時評価 ---

EXPRESSIONS.push(
  {
    id: "multithreading",
    title: "マルチスレッド",
    subtitle: "共有メモリの並行処理を安全に書けるか",
    description:
      "スレッドによる並行処理の書きやすさと安全性。観点は「スレッドを作れるか」ではなく (どの言語でもだいたい作れる)、データ競合やデッドロックをどれだけ言語が防いでくれるか。Rust は借用チェックでデータ競合をコンパイル時に排除し、Go は goroutine + channel で軽量スレッドを中核に据え、Swift 6 は strict concurrency でコンパイル時検査に踏み込んだ。Python/Ruby は GIL/GVL により CPU バウンドな並列が実質効かないのが長年の弱点。",
    entries: {
      typescript: {
        status: "partial",
        note: "Web Workers / worker_threads + SharedArrayBuffer はあるが、基本はシングルスレッドのイベントループ。SharedArrayBuffer を使うとデータ競合は普通に起こせ、型も守ってくれない。",
      },
      rust: {
        status: "yes",
        note: "「恐れずに並行処理」は売り文句。Send/Sync トレイトでスレッド間で送っていい型をコンパイル時に区別し、データ競合は構文的に書けない。std::thread、チャネル、rayon など。",
        code: `use std::thread;

let data = vec![1, 2, 3];
let handle = thread::spawn(move || {
    // move により所有権がスレッドに移る。
    // 元スレッドからはもう触れないので競合しない
    data.iter().sum::<i32>()
});

// データ競合はコンパイルエラーになる。
// 書こうとしても Send/Sync を満たさなければ弾かれる`,
      },
      go: {
        status: "yes",
        note: "goroutine は言語の中核で、channel による通信がイディオム。ただしデータ競合自体は防げず、共有変数の保護はプログラマの責任 (検出は実行時の race detector)。書きやすさはトップだが安全性は自分で守る。",
        code: `ch := make(chan int)

go func() {
    ch <- compute()  // goroutine は軽量スレッド
}()

result := <-ch  // channel で受け渡し`,
      },
      csharp: {
        status: "yes",
        note: "Thread/ThreadPool/Task/Parallel/async の層が成熟している。lock 構文や concurrent コレクションもあるが、データ競合の静的防止はない。",
      },
      cpp: {
        status: "partial",
        note: "std::thread、atomic、mutex は揃っていて強力だが、データ競合は未定義動作で静かに腐る。防止はすべてプログラマの規律。",
      },
      swift: {
        status: "yes",
        note: "Swift 6 の strict concurrency で Sendable チェックと actor 分離がコンパイル時に強制され、データ競合を型で防ぐ方向に大きく踏み込んだ。async/await と actor が中心。",
      },
      java: {
        status: "yes",
        note: "スレッドは初期から中核で、java.util.concurrent は成熟。virtual threads (21〜) で軽量スレッド化もした。データ競合の静的防止はない。",
      },
      kotlin: {
        status: "yes",
        note: "coroutine はスレッドをまたいで動き、構造化された並行処理が書ける。データ競合の静的防止はないが、shared flow などイディオムは整っている。",
      },
      scala: { status: "partial", note: "JVM のスレッドに乗るが、Future は可変共有を前提にしがち。cats-effect 等で安全な方向に持っていくのが実務。" },
      moonbit: {
        status: "partial",
        note: "async/await ベースの並行処理はあるが、OS スレッドの直接制御はバックエンド (WASM か native か) に依存する。",
      },
      php: { status: "no", note: "スレッドは標準ではなく (parallel 拡張はある)、基本はリクエストごとに独立したプロセスモデル。" },
      haskell: {
        status: "yes",
        note: "軽量グリーンスレッドと STM (ソフトウェアトランザクショナルメモリ) が言語レベルであり、純粋性のおかげで競合も起きにくい。並行処理はむしろ得意分野。",
      },
      fsharp: { status: "yes", note: ".NET の基盤に乗る。async ワークフローとエージェント (MailboxProcessor) もある。" },
      ocaml: {
        status: "partial",
        note: "OCaml 5 (2022) でやっとマルチコア (domains) が来た。使えるがエコシステムはまだ発展途上。",
      },
      python: {
        status: "partial",
        note: "GIL により CPU バウンドは並列にならないのが長年の弱点。free-threaded ビルド (3.13〜) で改善しつつあるが、拡張モジュールの対応はまだ発展途上。I/O なら asyncio や thread で済む。",
      },
      ruby: { status: "partial", note: "GVL があり CPU バウンドは並列にならない。I/O 待ちの並行には使える。" },
      c: {
        status: "partial",
        note: "pthread でなんでもできるが、なにも守ってくれない。データ競合は未定義動作。",
      },
      julia: {
        status: "yes",
        note: "マルチスレッドは組み込みで、@threads マクロで並列ループが手軽。タスクはスレッド間を migrate できる。ただしデータ競合は防げない。",
      },
      elixir: {
        status: "yes",
        note: "BEAM の軽量プロセス (実態はグリーンスレッド的な共有なし並行) を数十万単位で作れる。共有メモリがないのでデータ競合が構造的に存在しない。並行処理はこの言語の存在意義。",
      },
      clojure: {
        status: "yes",
        note: "JVM スレッド + immutable データ構造で競合が起きにくく、atom/ref/agent の STM と core.async もある。並行処理は設計の中心テーマ。",
      },
      dart: {
        status: "partial",
        note: "isolate モデルでスレッド間の共有メモリがない (メモリを共有しないので競合もない)。並列はできるが、共有メモリのマルチスレッドではない。",
      },
      zig: {
        status: "partial",
        note: "std.Thread は素直に使えるが、安全性はすべてプログラマの責任。データ競合は未定義動作。",
      },
      idris: { status: "no", note: "並行処理の仕組みはバックエンド任せで、言語機能としての売りはない。" },
      agda: { status: "no", note: "ない。" },
      lean: {
        status: "partial",
        note: "ランタイムにタスクとスレッドプールがあり、IO で並行処理は書ける。ただし中心機能ではない。",
      },
    },
  },

  {
    id: "multiprocess",
    title: "マルチプロセス",
    subtitle: "複数プロセスの生成とプロセス間通信",
    description:
      "プロセスを生成し、メッセージやパイプで連携する仕組み。スレッドと違いメモリを共有しないので安全性は上がるが、通信コストは増える。Elixir/Erlang は分散ノード間でプロセスがそのまま通信でき、Julia は分散計算を標準ライブラリに持ち、Python は multiprocessing が標準。シェルの仕事をするなら誰でも子プロセスは作れるが、通信基盤の厚みが違う。",
    entries: {
      typescript: {
        status: "partial",
        note: "Node なら child_process.spawn や cluster でプロセスを扱える。ただしプロセス間通信は自前 (stdio の pipe や IPC チャネル)。",
      },
      rust: {
        status: "partial",
        note: "std::process で子プロセスの生成・stdio のパイプはできる。それ以上の IPC は自前 (crate 頼み)。",
      },
      go: {
        status: "partial",
        note: "os/exec で子プロセスと pipe は素直に書ける。分散通信は自前。",
      },
      csharp: { status: "partial", note: "Process クラスで子プロセス管理はできる。IPC は名前つきパイプ等を別途。" },
      cpp: { status: "partial", note: "fork/exec や popen は OS 直結で書けるが、言語としてのプロセス抽象は薄い (std::process は存在しない)。" },
      swift: {
        status: "partial",
        note: "Process (旧NSTask) に加えて、Swift 6.4 で Subprocess 1.0 の安定な API が来た。",
      },
      java: { status: "partial", note: "ProcessBuilder で子プロセス。IPC は自前。" },
      kotlin: { status: "partial", note: "JVM と同じ。" },
      scala: { status: "partial", note: "JVM と同じ。Akka はアクター分散だったがライセンス問題で凋落。" },
      moonbit: { status: "no", note: "バックエンド依存で、マルチプロセスの標準的な機能はない。" },
      php: {
        status: "partial",
        note: "pcntl_fork はある (Unix のみ) が、基本は Web サーバーがプロセスを管理するモデルで、自分でプロセスを束ねる文化は薄い。",
      },
      haskell: { status: "partial", note: "process ライブラリで子プロセスは扱える。Cloud Haskell (分散) はあるが主流ではない。" },
      fsharp: { status: "partial", note: ".NET と同じ。" },
      ocaml: { status: "partial", note: "Unix モジュールで fork/exec/pipe は素朴に書ける (Unix のみ)。" },
      python: {
        status: "yes",
        note: "multiprocessing が標準ライブラリで、プロセスプール・共有メモリ・キューでの IPC までカバーする。GIL を逃れる手段としても実戦的で、プロセスを束ねる文化がある。",
        code: `from multiprocessing import Pool, Queue

def worker(x):
    return x * x

if __name__ == "__main__":
    # プロセスプールで並列実行
    with Pool(4) as pool:
        print(pool.map(worker, range(10)))

    # Queue でプロセス間通信もできる`,
      },
      ruby: {
        status: "yes",
        note: "fork が素直に使え、Process モジュールと IPC (pipe/socket) も整理されている。GVL を避ける手段として puma や unicorn のワーカープロセスモデルは定番で、文化がある。",
      },
      c: {
        status: "yes",
        note: "fork/exec/pipe/socket の本家で、OS の機能を直接すべて使える。便利さはないが、できることの自由度は最高。",
      },
      julia: {
        status: "yes",
        note: "Distributed 標準ライブラリで複数プロセス (複数マシンでも) にまたがる並列計算が書ける。プロセス間の関数呼び出しやフェッチが高水準。科学計算ではこれが売り。",
        code: `using Distributed
addprocs(4)  # ワーカープロセスを4つ起動

# 全ワーカーに配って並列計算
result = @distributed (+) for i in 1:100
    heavy_compute(i)
end`,
      },
      elixir: {
        status: "yes",
        note: "BEAM のプロセスは軽量で分散対応。ノード (別マシンの BEAM インスタンス) 間でプロセスがそのままメッセージを送り合える。分散システムを言語レベルで書けるのは唯一無二。",
        code: `# ノード間でプロセスにメッセージを送れる
# (別マシンの BEAM ノードでも同じ構文)
send({:worker, :"node1@host"}, {:ping, self()})

receive do
  {:pong, from} -> IO.inspect(from)
end`,
      },
      clojure: { status: "partial", note: "JVM のプロセス起動はできるが、マルチプロセスのイディオムは薄い (並行はスレッドと core.async)。" },
      dart: { status: "partial", note: "Process.run で子プロセスは起こせる。Isolate はプロセスではない。" },
      zig: { status: "partial", note: "std.process で子プロセスと pipe は扱える。IPC の高水準な仕組みはない。" },
      idris: { status: "no", note: "並行・分散の言語機能はない。" },
      agda: { status: "no", note: "ない。" },
      lean: { status: "no", note: "ない。" },
    },
  },

  {
    id: "compile-time-eval",
    title: "コンパイル時評価",
    subtitle: "コンパイル時にプログラムを実行し、結果をコードや定数にする",
    description:
      "コンパイル時に言語のコードを実行する能力。constexpr/comptime のような定数評価から、マクロによるコード生成、型の計算まで幅広い。Zig の comptime は「実行時と同じ言語がそのままコンパイル時に走る」設計で、C++ の constexpr/consteval は年々強化され、Lisp 系 (Clojure・Elixir) のマクロは言語そのものがコンパイル時に動く。TypeScript は型レベルの計算はチューリング完全だが、値レベルのコンパイル時評価はない。",
    entries: {
      typescript: { status: "no", note: "値レベルのコンパイル時評価はない (as const は型の話で評価ではない)。型レベルの計算は強力だが、実行結果を値として埋め込むことはできない。" },
      rust: {
        status: "yes",
        note: "const fn はコンパイル時に実行でき、const generics と組み合わせて使える。マクロはコンパイル時にコード生成。ただし comptime 評価できる処理は制限がある (I/O やヒープ操作は不可)。",
        code: `const fn fibonacci(n: u64) -> u64 {
    match n {
        0 => 0,
        1 => 1,
        _ => fibonacci(n - 1) + fibonacci(n - 2),
    }
}

// コンパイル時に計算されてバイナリに埋め込まれる
const F20: u64 = fibonacci(20);`,
      },
      go: {
        status: "partial",
        note: "定数式はコンパイル時に任意精度で評価されるが、関数のコンパイル時実行はない。go generate はコード生成の仕組みであって評価ではない。",
      },
      csharp: {
        status: "partial",
        note: "const の定数式はコンパイル時に評価されるが限定的。Source Generator はコンパイル時にコード生成できるが、言語の式をそのまま評価する仕組みではない。",
      },
      cpp: {
        status: "yes",
        note: "constexpr / consteval / constinit で関数をコンパイル時に実行でき、年々できることが広がっている (C++23 でかなり自由)。template メタプログラミングより遥かに書きやすくなった。",
      },
      swift: {
        status: "partial",
        note: "限定的な定数評価と macro (コンパイル時のコード生成) はあるが、comptime 的な自由な評価ではない。",
      },
      java: {
        status: "partial",
        note: "定数式のコンパイル時評価はあるが、プリミティブと文字列の限定的なものだけ。アノテーションプロセッサはコード生成であって評価ではない。",
      },
      kotlin: { status: "partial", note: "const val のコンパイル時定数はあるが限定的。" },
      scala: {
        status: "yes",
        note: "Scala 3 の inline 指定でメソッドのコンパイル時展開・評価ができ、compiletime パッケージの操作やマクロでコンパイル時に普通の Scala コードが動く。",
      },
      moonbit: { status: "no", note: "comptime 的な機能はない。" },
      php: { status: "no", note: "ない。" },
      haskell: {
        status: "yes",
        note: "Template Haskell でコンパイル時に Haskell コードを実行してコード生成できる。型レベルの計算も含めれば最強格のひとつ。ただし書き味は二段構えになる。",
      },
      fsharp: {
        status: "partial",
        note: "quotation で式を取り出せるが、コンパイル時に実行して埋め込む主流の仕組みではない。",
      },
      ocaml: {
        status: "partial",
        note: "ppx によるコンパイル時の AST 変換は発達しているが、言語の式をコンパイル時に評価する話とは少し違う。",
      },
      python: { status: "no", note: "すべて実行時 (デコレータは import 時に動くが、コンパイルはインタプリタ言語なので違う)。Numba や Cython は外の世界。" },
      ruby: { status: "no", note: "すべて実行時。" },
      c: {
        status: "no",
        note: "プリプロセッサはトークン操作であって C の評価ではない。定数式は初期化子くらいで、関数のコンパイル時実行はない。",
      },
      julia: {
        status: "yes",
        note: "generated function でコンパイル時に型情報を使ったコード生成ができ、マクロもある。JIT 言語なので「コンパイル時」の境界は独特だが、能力は高い。",
      },
      elixir: {
        status: "yes",
        note: "マクロが言語の中核で、コンパイル時に Elixir コードが普通に動く。compile-time な構成値の評価も当然。ホモイコニシティの恩恵。",
      },
      clojure: {
        status: "yes",
        note: "マクロはコンパイル時に動く Clojure そのもの。ホモイコニックなので変換も自然。コンパイル時評価の本家筋。",
      },
      dart: { status: "partial", note: "const のコンパイル時評価はあるが、関数のコンパイル時実行はない。" },
      zig: {
        status: "yes",
        note: "comptime は言語の中核で、ほぼ同じ言語がそのままコンパイル時に動く。型の生成すら comptime の関数で書く。ジェネリクスは専用構文ではなく comptime の引数に過ぎない。この機能の優等生。",
        code: `// この関数はコンパイル時にも実行時にも動く
fn fibonacci(n: u64) u64 {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

// comptime を付けるとコンパイル時に必ず評価される
const f20 = comptime fibonacci(20);

// 型すら comptime の計算で作れる
fn Vec(comptime T: type) type {
    return struct { items: []T };
}`,
      },
      idris: {
        status: "yes",
        note: "型検査は評価を含むので、コンパイル時に普通の関数が動くことは日常的。値を型の計算に使うこと自体が前提の言語。",
      },
      agda: { status: "yes", note: "同じく。型付けの過程で定義的な評価が行われる。" },
      lean: { status: "yes", note: "同じく。さらに macro システムや elaborator が強力で、コンパイル時の拡張は実用度が高い。" },
    },
  },
);

// --- 依存型 / 高階カインド型 (強強機能) ---

EXPRESSIONS.push(
  {
    id: "dependent-types",
    title: "依存型",
    subtitle: "値を含む型。型が値に依存する",
    description:
      "型が値に依存できる仕組み。例えば「長さ n の配列」の型は n (値) を型に含み、インデックスアクセスの境界チェックがコンパイル時に証明できる。「値が red と等しい文字列」のようなリテラル型の一般化もこれ。TypeScript のテンプレートリテラル型や整数リテラル型は、型に特定の「形」を埋め込む点でかすりはするが、型が任意の値に依存することはできない。Idris・Agda・Lean が本実装で、Haskell は拡張を重ねて漸近している。証明が書けるので仕様の正しさを型に直接埋め込めるが、コストは証明を書くこと。",
    entries: {
      typescript: { status: "no", note: "型は値に依存できない。テンプレートリテラル型や整数リテラル型は型にリテラルを埋め込むだけで、計算された値への依存は書けない。" },
      rust: {
        status: "partial",
        note: "const generics で「長さ N の配列」([T; N]) のような値を含む型は書ける。ただし依存先はコンパイル時定数の整数などに限定で、完全な依存型ではない。",
      },
      go: { status: "no", note: "ない。" },
      csharp: { status: "no", note: "ない。" },
      cpp: {
        status: "partial",
        note: "std::array<T, N> のように非型テンプレートパラメータで値を型に埋め込める。ただしコンパイル時定数限定で、実行時の値や任意の計算への依存はできない。",
      },
      swift: { status: "no", note: "ない。" },
      java: { status: "no", note: "ない。" },
      kotlin: { status: "no", note: "ない。" },
      scala: {
        status: "partial",
        note: "path-dependent type はある (オブジェクトのメンバ型がインスタンスに依存する)。ただしこれは「値ではなく型のパス」の話で、配列の長さを型で追うような使い方はできない。",
      },
      moonbit: { status: "no", note: "ない。" },
      php: { status: "no", note: "ない。" },
      haskell: {
        status: "partial",
        note: "DataKinds・type families・GADTs・singletons でかなり依存型に近いことができる (型レベルの長さつきベクタも書ける)。ただし完全な依存型ではなく、書き味は多重言語的になる。",
      },
      fsharp: { status: "no", note: "ない。" },
      ocaml: { status: "no", note: "GADTs はあるが依存型ではない。" },
      python: { status: "no", note: "ない。" },
      ruby: { status: "no", note: "ない。" },
      c: { status: "no", note: "ない。" },
      julia: {
        status: "partial",
        note: "パラメトリック型で値 (Val や整数) を型に埋め込める。ただし型が値の性質を証明する用途ではなく、ディスパッチのスイッチとして使うもの。検査も静的ではない。",
      },
      elixir: { status: "no", note: "ない。" },
      clojure: { status: "no", note: "ない。" },
      dart: { status: "no", note: "ない。" },
      zig: {
        status: "partial",
        note: "型は comptime の第一級の値なので、「型を返す関数」や「値に依存する型の構成」はごく自然に書ける (generic はそれでできている)。ただし型レベルの証明はできないので、完全な依存型とは別物。",
      },
      idris: {
        status: "yes",
        note: "依存型を持つ実用言語の代表。「長さ n のベクタ」のような型を普通に書け、インデックスの境界はコンパイル時に検査される。",
        code: `import Data.Vect

-- Vect n a は「長さ n の a のリスト」
append : Vect n a -> Vect m a -> Vect (n + m) a

-- 境界内であることを型が保証するアクセス
index : Fin n -> Vect n a -> a

-- 範囲外のインデックスはコンパイルエラー。
-- 実行時チェックは要らない`,
      },
      agda: {
        status: "yes",
        note: "依存型の本家のひとつ。型と値の区別がなく、任意の性質を型に書いて証明できる。表現力は上限なしだが、証明のコストは高い。",
        code: `data Vec (A : Set) : Nat → Set where
  []  : Vec A zero
  _∷_ : A → Vec A n → Vec A (suc n)

-- 「長さ n のベクタ」に正確な型がつく。
-- 頭を取る head は空でないことだけ型で要求できる`,
      },
      lean: {
        status: "yes",
        note: "依存型を持ちながら汎用プログラミング言語としても整っている。型に値と証明を埋め込み、数学ライブラリでの実績もある。記法も現代的。",
        code: `-- 「長さ n の配列」
def head? {α : Type} : Vector α (n + 1) → α
  | ⟨a :: _, _⟩ => a

-- n + 1 という型があるので、空チェックは型が強制する。
-- 実行時のチェックは要らない`,
      },
    },
  },

  {
    id: "higher-kinded-types",
    title: "高階カインド型",
    subtitle: "「型構築子」を抽象化する (List や Option そのものを引数にする)",
    description:
      "List<A> や Option<A> のような「型を受けて型を返すもの (型構築子)」そのものを、ジェネリクスの引数や型クラスの対象にできるか。例えば Functor<F> のように「F がなんであれ map できる」という抽象化が書ける。Haskell と Scala は言語機能として持ち、TypeScript や Rust は持たない (fp-ts などのエンコーディングで擬似的に表現する流派はある)。依存型言語ではカインドも普通の型なので当然書ける。",
    entries: {
      typescript: {
        status: "partial",
        note: "言語機能としてはない。ただし fp-ts 流派のエンコーディング (Kind インターフェースと URI の登録) で擬似的に表現する実践はあり、型システムの柔軟さでかなり実用になる。ただしこれはトリックであって機能ではない。",
        code: `// fp-ts 流派のエンコーディング (擬似的な再現)
interface URItoKind<A> {
  Option: Option<A>;
  Array: Array<A>;
}
type URIS = keyof URItoKind<A>;
type Kind<F extends URIS, A> = URItoKind<A>[F];

// これで「F がなんであれ」という抽象化を
// 無理やり書けるが、本来の高階カインド型ではない`,
      },
      rust: {
        status: "no",
        note: "ない。generic associated types (GAT) で関連型にパラメータを持たせることはできるが、型構築子そのものを抽象化する話ではない。",
      },
      go: { status: "no", note: "ない。" },
      csharp: { status: "no", note: "ない。" },
      cpp: {
        status: "partial",
        note: "template template パラメータで「テンプレートをテンプレートの引数にする」ことはできる。しかし concept による制約やカインドの区別は弱く、高階カインド型というほどの抽象化基盤ではない。",
      },
      swift: { status: "no", note: "ない。長年の要望はあるが入っていない。" },
      java: { status: "no", note: "ない。" },
      kotlin: { status: "no", note: "ない。Arrow のエンコーディングがかつてあったが言語機能ではない。" },
      scala: {
        status: "yes",
        note: "型構築子を型パラメータに取れる (F[_] の記法)。Functor[F[_]] のような型クラスの抽象化が普通に書ける JVM 系では稀少な言語。",
        code: `// F は型構築子 (List や Option など)
trait Functor[F[_]] {
  def map[A, B](fa: F[A])(f: A => B): F[B]
}

// 「どんな F でも map できる」という抽象化が書ける`,
      },
      moonbit: { status: "no", note: "ない。" },
      php: { status: "no", note: "ない。" },
      haskell: {
        status: "yes",
        note: "この機能の本家。Functor・Monad などの型クラスは高階カインドの型変数 (* -> *) を抽象化している。関数型プログラミングの抽象化の土台。",
        code: `class Functor f where
  fmap :: (a -> b) -> f a -> f b
  -- f は * -> * というカインド
  -- (型を受けて型を返すもの) ならなんでもいい

-- List でも Maybe でも、同じ fmap で書ける`,
      },
      fsharp: { status: "no", note: "ない。F# コミュニティでは有名な欠如で、inline + SRTP で擬似的にやる流派がある。" },
      ocaml: {
        status: "partial",
        note: "型システムとしてはないが、functor (モジュールを受けてモジュールを返す) がモジュールレベルで相当の抽象化を担う。ただし型クラス的な使い勝手とは別物。",
      },
      python: { status: "no", note: "ない。" },
      ruby: { status: "no", note: "ない。" },
      c: { status: "no", note: "ない。" },
      julia: {
        status: "partial",
        note: "型は第一級の値なので、型構築子を引数にとる関数は普通に書ける (Array 自体を渡せる)。ただしカインドによる制約や静的な検査はなく、事実上のダックタイピング。",
      },
      elixir: { status: "no", note: "ない。" },
      clojure: { status: "no", note: "ない。" },
      dart: { status: "no", note: "ない。" },
      zig: { status: "no", note: "ない。型は comptime の値だが、カインドの階層を制約する概念はない。" },
      idris: { status: "yes", note: "カインドも普通の型なので当然書ける (Functor f where f : Type -> Type のように)。Haskell と同系でさらに一般。" },
      agda: { status: "yes", note: "型の階層 (Set, Set1, ...) があり、型構築子の抽象化は普通に書ける。" },
      lean: { status: "yes", note: "typeclass で Type → Type を抽象化するのは普通。Mathlib でも多用されている。" },
    },
  },
);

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
      "code": "fn parse(s : String) -> Int!ParseError {\n  // 失敗したら ParseError を raise\n  ...\n}\nfn use_it() -> Unit {\n  let n = parse!(\"42\") // 伝播を明示\n}"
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
      "code": "func fetchAll(urls []string) []string {\n    results := make(chan string, len(urls))\n    for _, u := range urls {\n        go func(u string) {\n            results <- fetch(u) // そのまま書ける\n        }(u)\n    }\n    // ...\n}"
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
      "code": "// async fn fetch_all() { ... }\n// (MoonBit の非同期サポートは進化中)"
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
      "code": "fn shout(s: []const u8) []const u8 {\n    // ... 自由関数として書くのみ\n}"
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
      "code": "fn connect(host~ : String = \"localhost\", port~ : Int = 8080) -> Unit {\n  // ...\n}\n// connect(port=3000) のように呼べる"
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
      "code": "struct File: ~Copyable { // コピー不可\n    // ...\n}\n// move セマンティクスは得られるが線形性ではない"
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
