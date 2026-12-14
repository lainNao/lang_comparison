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
