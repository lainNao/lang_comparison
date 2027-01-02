// コンテンツデータ。
// status: "yes" = ○ 素直に書ける / "partial" = △ 制約付き・工夫が必要 / "no" = ✗ できない
//
// 表現やコード例を追加するときは、このファイルに追記するだけでよい。

const SITE = {
  // フィードバック受付先。リポジトリを作ったら Issues の URL に書き換える。
  feedbackUrl: "https://github.com/lainNao/lang_comparison/issues",
};

const LANGUAGES = [
  { id: "typescript", name: "TypeScript", version: "v7.0", year: 2012, pop: 3 },
  { id: "rust", name: "Rust", version: "v1.100", year: 2010, pop: 9 },
  { id: "go", name: "Go", version: "v1.27", year: 2009, pop: 8 },
  { id: "csharp", name: "C#", version: "15 (.NET 11)", year: 2000, pop: 4 },
  { id: "cpp", name: "C++", version: "C++23", year: 1985, pop: 5 },
  { id: "swift", name: "Swift", version: "v6.4", year: 2014, pop: 12 },
  { id: "java", name: "Java", version: "JDK 27", year: 1995, pop: 2 },
  { id: "kotlin", name: "Kotlin", version: "v2.3", year: 2011, pop: 10 },
  { id: "scala", name: "Scala", version: "v3.10", year: 2004, pop: 13 },
  { id: "moonbit", name: "MoonBit", version: "v0.10", year: 2023, pop: 25 },
  { id: "php", name: "PHP", version: "v8.6", year: 1995, pop: 7 },
  { id: "haskell", name: "Haskell", version: "GHC 9.14", year: 1990, pop: 15 },
  { id: "fsharp", name: "F#", version: "11 (.NET 11)", year: 2005, pop: 19 },
  { id: "ocaml", name: "OCaml", version: "v5.5", year: 1996, pop: 20 },
  { id: "python", name: "Python", version: "v3.15", year: 1991, pop: 1 },
  { id: "ruby", name: "Ruby", version: "v4.0", year: 1995, pop: 11 },
  { id: "c", name: "C", version: "C23", year: 1972, pop: 6 },
  { id: "julia", name: "Julia", version: "v1.13", year: 2012, pop: 18 },
  { id: "elixir", name: "Elixir", version: "v1.20", year: 2012, pop: 17 },
  { id: "clojure", name: "Clojure", version: "v1.12", year: 2007, pop: 16 },
  { id: "dart", name: "Dart", version: "v3.14", year: 2011, pop: 14 },
  { id: "zig", name: "Zig", version: "v0.17", year: 2016, pop: 21 },
  { id: "idris", name: "Idris 2", version: "v0.8", year: 2009, pop: 24 },
  { id: "agda", name: "Agda", version: "v2.9", year: 2007, pop: 23 },
  { id: "lean", name: "Lean 4", version: "v4.36", year: 2013, pop: 22 },
  { id: "blood", name: "Blood", version: "pre-alpha", year: 2026, pop: 26 },
  { id: "dlang", name: "D", version: "DMD v2.111", year: 2001, pop: 27 },
  { id: "nim", name: "Nim", version: "v2.2", year: 2008, pop: 28 },
  { id: "lyren", name: "Lyren", version: "pre-alpha", year: 2026, pop: 29 },
];


const EXPRESSIONS = [
  {
    id: "union-types",
    title: "ユニオン型 (直和型)",
    subtitle: "「A または B のどちらか」を1つの型で表す (discriminated union / 判別可能な共用体)",
    description:
      "値がいくつかの決まったパターンの「どれか1つ」であることを型で表現する機能。代数的データ型の「和」にあたり、列挙するケースが閉じている (コンパイラが全ケースを把握している) のが本質で、これがあると switch / match の網羅性チェックが効く。TypeScript の `A | B`、Rust の enum、Swift の associated values つき enum が代表例。クラス継承で代用する言語では「誰でも新しい派生を足せてしまう (= ケースが閉じない)」ことが問題になりがち。",
    entries: {
      typescript: {
        status: "yes",
        note: "言語の中核機能。`A | B` で書け、kind フィールドなどの判別子 (discriminant) で絞り込める。switch で never を使えば網羅性もコンパイル時に検査できる。",
        code: `type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle":
      return Math.PI * s.radius ** 2;
    case "rect":
      return s.width * s.height;
    default:
      // 全ケースを処理していればここは never 型になる。
      // ケースを追加し忘れるとここでコンパイルエラー。
      const exhaustive: never = s;
      throw new Error(\`unknown: \${exhaustive}\`);
  }
}`,
      },
      rust: {
        status: "yes",
        note: "enum がまさに直和型。各ケースは値を持て、match は網羅性が強制される (足りないとコンパイルエラー)。この機能が Rust の代数的データ型の土台。",
        code: `enum Shape {
    Circle { radius: f64 },
    Rect { width: f64, height: f64 },
}

fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle { radius } => std::f64::consts::PI * radius * radius,
        Shape::Rect { width, height } => width * height,
        // ケースを書き忘れるとコンパイルエラー (non-exhaustive)
    }
}`,
      },
      go: {
        status: "partial",
        note: "直和型は存在しない。インターフェース + type switch で似たことはできるが、インターフェースは誰でも実装できるため「ケースが閉じない」= 網羅性チェックが効かない。プライベートメソッドを入れて密封する hack はあるが、コンパイラ単体では default 節なしの完全な網羅検査はしてくれない。実務では golangci-lint の `gochecksumtype` で type switch の網羅性を補う。",
        code: `// sealed 風: プライベートメソッドを持たせて
// パッケージ外から実装できなくする hack
type Shape interface {
    sealed()
}

type Circle struct{ Radius float64 }
type Rect struct{ Width, Height float64 }

func (Circle) sealed() {}
func (Rect) sealed() {}

func Area(s Shape) float64 {
    switch v := s.(type) {
    case Circle:
        return math.Pi * v.Radius * v.Radius
    case Rect:
        return v.Width * v.Height
    default:
        // 忘れてもコンパイルは通る。実行時にここへ来て初めて気づく
        panic("unknown shape")
    }
}`,
      },
      csharp: {
        status: "yes",
        note: "C# 15 (.NET 11、2026年11月) で union 型が正式機能として登場。`union` キーワードでケース型を列挙し、ケース集合は閉じる。ケース型からの暗黙変換があり、switch 式の網羅性はコンパイラが検査する。それ以前の record 継承による代用は過去のものになった。",
        code: `public record Circle(double Radius);
public record Rect(double Width, double Height);

// C# 15〜: ケース型を列挙するだけ
public union Shape(Circle, Rect);

double Area(Shape s) => s switch
{
    Circle c => Math.PI * c.Radius * c.Radius,
    Rect r => r.Width * r.Height,
    // 全ケースを処理していれば default は不要。
    // ケースが増えた時に未処理の switch はコンパイラが検出する
};

// ケース型から union への暗黙変換がある
Shape s = new Circle(1.0);`,
      },
      cpp: {
        status: "yes",
        note: "C++17 の std::variant が直和型。ケース集合は型に閉じている。ただしパターンマッチング構文はなく、std::visit + オーバーロードラムダで回りくどく書く。網羅性は型で保証される (visit は全ケースの呼び出し可能性をコンパイル時に検査)。",
        code: `#include <variant>
#include <numbers>

struct Circle { double radius; };
struct Rect { double width, height; };

using Shape = std::variant<Circle, Rect>;

template<class... Ts>
struct overloaded : Ts... { using Ts::operator()...; };

double area(const Shape& s) {
    return std::visit(overloaded{
        [](const Circle& c) {
            return std::numbers::pi * c.radius * c.radius;
        },
        [](const Rect& r) {
            return r.width * r.height;
        },
    }, s);
}`,
      },
      swift: {
        status: "yes",
        note: "associated values つき enum が直和型。switch は網羅性が強制され、ケース追加時に全 switch がコンパイルエラーで教えてくれる。Rust と並ぶ模範的な実装。",
        code: `enum Shape {
    case circle(radius: Double)
    case rect(width: Double, height: Double)
}

func area(_ s: Shape) -> Double {
    switch s {
    case .circle(let radius):
        return Double.pi * radius * radius
    case .rect(let width, let height):
        return width * height
    // 網羅しないとコンパイルエラー
    }
}`,
      },
      java: {
        status: "yes",
        note: "Java 17 の sealed classes + Java 21 のパターンマッチング switch の組み合わせで、事実上の直和型が書ける。sealed は permits でケース集合が閉じるため、switch の網羅性がコンパイル時に検査できる。",
        code: `sealed interface Shape
    permits Circle, Rect {}

record Circle(double radius) implements Shape {}
record Rect(double width, double height) implements Shape {}

double area(Shape s) {
    return switch (s) {
        case Circle(double r) -> Math.PI * r * r;
        case Rect(double w, double h) -> w * h;
        // sealed なので default 不要。
        // ケース追加すると全 switch がコンパイルエラー
    };
}`,
      },
      kotlin: {
        status: "yes",
        note: "sealed class / sealed interface が直和型の役割。when 式は網羅性をコンパイル時に検査できる (else なしで全ケースを要求できる)。",
        code: `sealed interface Shape {
    data class Circle(val radius: Double) : Shape
    data class Rect(val width: Double, val height: Double) : Shape
}

fun area(s: Shape): Double = when (s) {
    is Shape.Circle -> Math.PI * s.radius * s.radius
    is Shape.Rect -> s.width * s.height
    // 全ケースを網羅していれば else は不要。
    // 抜けがあるとコンパイルエラー
}`,
      },
      scala: {
        status: "yes",
        note: "Scala 3 の enum (または sealed trait + case class) が直和型。match の網羅性はコンパイラが検査する。関数型言語の流儀が言語コアに入っている代表格。",
        code: `enum Shape:
  case Circle(radius: Double)
  case Rect(width: Double, height: Double)

def area(s: Shape): Double = s match
  case Shape.Circle(r) => math.Pi * r * r
  case Shape.Rect(w, h) => w * h
  // 網羅していないとコンパイル時に警告/エラー`,
      },
      moonbit: {
        status: "yes",
        note: "enum が tagged union (直和型)。各コンストラクタはデータを持て、match で分解する。網羅し忘れるとコンパイラ警告が出る (エラーではなく警告で、該当ケースに到達すると実行時に abort する点には注意)。ライブラリ作者向けに将来ケースを足せる `#non_exhaustive` もある。",
        code: `enum Shape {
  Circle(Double)
  Rect(Double, Double)
}

fn area(s : Shape) -> Double {
  match s {
    Circle(r) => 3.141592653589793 * r * r
    Rect(w, h) => w * h
    // ケースを書き忘れるとコンパイラが警告
  }
}`,
      },
      php: {
        status: "partial",
        note: "PHP 8.0〜で `Circle|Rect` のような union 型宣言は書けるが、検査は実行時 (型違反は実行時 TypeError)。静的な網羅性チェックやパターン分解の構文は言語本体に無く、instanceof を手で並べる。PHPStan / Psalm などの静的解析ツールを併用すれば網羅性も検査できるが、それは言語機能ではない。",
        code: `final class Circle {
    public function __construct(public float $radius) {}
}
final class Rect {
    public function __construct(
        public float $width,
        public float $height,
    ) {}
}

// PHP 8.0〜: union 型宣言そのものは書ける
function area(Circle|Rect $s): float {
    return match (true) {
        $s instanceof Circle => M_PI * $s->radius ** 2,
        $s instanceof Rect => $s->width * $s->height,
        // 抜けていてもエンジンは教えてくれない。
        // 実行時にここへ来て初めて気づく
        default => throw new \\LogicException("unknown"),
    };
}`,
      },
      haskell: {
        status: "yes",
        note: "代数的データ型 (ADT) が言語の中核で、直和型はその「和」。data 宣言でケースを列挙し、ケース集合は閉じる。パターンマッチの非網羅は -Wincomplete-patterns で警告 (GHC2024 以降はデフォルトで有効)。直和型の概念そのものの本家筋。",
        code: `data Shape
  = Circle Double        -- 半径
  | Rect Double Double   -- 幅と高さ

area :: Shape -> Double
area (Circle r)   = pi * r * r
area (Rect w h)   = w * h
-- ケースを書き忘れるとコンパイル時に警告`,
      },
      fsharp: {
        status: "yes",
        note: "discriminated union が言語の中核機能で、まさに直和型。ケースごとに異なるデータを持て、match の網羅性はコンパイル時に警告される。.NET 系だが C# よりずっと前からこの機能が中心にあった。",
        code: `type Shape =
    | Circle of radius: float
    | Rect of width: float * height: float

let area s =
    match s with
    | Circle r -> System.Math.PI * r * r
    | Rect (w, h) -> w * h
    // 網羅していないとコンパイル時警告`,
      },
      ocaml: {
        status: "yes",
        note: "variant 型が直和型。Haskell と同じく ML 系の本家筋で、パターンマッチの網羅性はコンパイラが検査する。多相バリアントという開いたバリアントもあり、こちらはまた別の表現力を持つ。",
        code: `type shape =
  | Circle of float
  | Rect of float * float

let area = function
  | Circle r -> Float.pi *. r *. r
  | Rect (w, h) -> w *. h
  (* 網羅しないとコンパイル時警告 *)`,
      },
      python: {
        status: "partial",
        note: "型アノテーションとして union 型 (\`Circle | Rect\`) は書け、mypy / pyright では assert_never による網羅性検査もできる。ただし Python 本体は実行時に何も強制しない。型チェッカを挟まない限り、書いた型はただのドキュメント。",
        code: `from dataclasses import dataclass
from typing import assert_never

@dataclass
class Circle:
    radius: float

@dataclass
class Rect:
    width: float
    height: float

Shape = Circle | Rect  # Python 3.10〜の記法

def area(s: Shape) -> float:
    match s:  # match 文も 3.10〜
        case Circle(radius=r):
            return 3.14159 * r * r
        case Rect(width=w, height=h):
            return w * h
        case _:
            # 全ケース網羅していれば mypy がここで
            # 「到達不能」と判断し、漏れがあればエラー
            assert_never(s)`,
      },
      ruby: {
        status: "no",
        note: "Ruby 本体に型システムはなく、union 型は書けない。公式の型記述フォーマット RBS や外部 gem の Sorbet には union 型 (\`Circle | Rect\` / \`T.any(...)\`) があるが、別ファイルの型シグネチャか実行時チェック挿入ライブラリであって、言語機能ではない。",
        code: `# Ruby 本体には型がない。実行時の分岐で書く:
def area(shape)
  case shape
  when Circle then Math::PI * shape.radius**2
  when Rect   then shape.width * shape.height
  else raise "unknown shape" # 実行時にしか気づけない
  end
end

# 参考: RBS (別ファイルの型シグネチャ) なら
#   type shape = Circle | Rect
# と union 型を書ける`,
      },
      c: {
        status: "partial",
        note: "タグなし union はあるが、どのケースが入っているかを型は教えてくれない。実務では enum のタグ + union の組み合わせ (tagged union の手実装) が定石で、switch の enum 網羅警告 (-Wswitch) はある。ただし union メンバの誤った読み出しは未定義動作で、検査されない。",
        code: `typedef enum { SHAPE_CIRCLE, SHAPE_RECT } ShapeTag;

typedef struct {
    ShapeTag tag;  // 手動でタグを管理する
    union {
        struct { double radius; } circle;
        struct { double width, height; } rect;
    } as;
} Shape;

double area(const Shape *s) {
    switch (s->tag) {
    case SHAPE_CIRCLE:
        return 3.14159265 * s->as.circle.radius
                            * s->as.circle.radius;
    case SHAPE_RECT:
        return s->as.rect.width * s->as.rect.height;
    }
    // tag と union の中身の対応はプログラマの責任
}`,
      },
      julia: {
        status: "yes",
        note: "Union 型は言語の中核にあって第一級の型。さらに多重ディスパッチ (型でメソッドを振り分ける) が事実上のパターンマッチとして機能し、ケースごとの処理を別メソッドとして書くのが Julia の流儀。ただし静的な網羅性検査はなく、足りないメソッドは実行時 MethodError。",
        code: `struct Circle
    radius::Float64
end
struct Rect
    width::Float64
    height::Float64
end

# Union 型は言語の中核機能
const Shape = Union{Circle, Rect}

# 多重ディスパッチでケースごとにメソッドを書く
area(s::Circle) = π * s.radius^2
area(s::Rect)   = s.width * s.height

# 網羅していない場合に教えてくれるのは実行時`,
      },
      elixir: {
        status: "partial",
        note: "typespec (型仕様) には union 型があり \`@type\` で書けるが、強制するのは外部ツール Dialyzer で、言語本体は実行時に型を見ない。実際のコードは関数句のパターンマッチで分岐し、どの句にも合わなければ実行時 FunctionClauseError。型よりパターンマッチが主役の言語。",
        code: `# typespec 上は union 型を書ける (が強制力は弱い)
@type shape :: {:circle, float} | {:rect, float, float}

@spec area(shape) :: float
def area({:circle, r}), do: :math.pi() * r * r
def area({:rect, w, h}), do: w * h
# 網羅性の検査は Dialyzer 任せ`,
      },
      clojure: {
        status: "no",
        note: "動的言語で静的な型システムはなく、union 型は書けない。clojure.spec で実行時検証を書くか、マルチメソッドでディスパッチするのが流儀。Typed Clojure (外部ライブラリ) を入れれば union 型はあるが、本体の機能ではない。",
        code: `;; 本体に型はなく、実行時の分岐で書く
(defn area [shape]
  (case (:kind shape)
    :circle (* Math/PI (:radius shape) (:radius shape))
    :rect   (* (:width shape) (:height shape))))

;; 参考: clojure.spec なら実行時検証として
;; (s/def ::shape (s/or :circle ::circle
;;                      :rect   ::rect))`,
      },
      dart: {
        status: "yes",
        note: "Dart 3 (2023年) で sealed class + パターンマッチング switch が入り、事実上の直和型が書ける。sealed は同一ライブラリ内でしか継承できないためケース集合が閉じ、switch の網羅性はコンパイル時に検査される。",
        code: `sealed class Shape {}

class Circle extends Shape {
  final double radius;
  Circle(this.radius);
}
class Rect extends Shape {
  final double width, height;
  Rect(this.width, this.height);
}

double area(Shape s) => switch (s) {
  Circle(radius: var r) => 3.14159 * r * r,
  Rect(width: var w, height: var h) => w * h,
  // sealed なので default 不要。網羅性はコンパイル時
};`,
      },
      zig: {
        status: "yes",
        note: "tagged union (\`union(enum)\`) が言語機能としてあり、switch は全ケースの網羅が強制される (else を書かなければ漏れはコンパイルエラー)。システム言語でこの安全性を持つのは Rust に近い立ち位置。",
        code: `const std = @import("std");

const Shape = union(enum) {
    circle: f64,
    rect: struct { width: f64, height: f64 },
};

fn area(s: Shape) f64 {
    return switch (s) {
        .circle => |r| std.math.pi * r * r,
        .rect => |rc| rc.width * rc.height,
        // 網羅しないとコンパイルエラー
    };
}`,
      },
      idris: {
        status: "yes",
        note: "依存型を持つ言語で、ADT (直和型) は基本機能。さらに totality checking を有効にすれば、パターンマッチの非網羅はコンパイルエラーになる。表現力は TypeScript を大きく上回り、「値に関する性質」を型に書ける。",
        code: `data Shape = Circle Double | Rect Double Double

area : Shape -> Double
area (Circle r)   = pi * r * r
area (Rect w h)   = w * h

-- total と宣言すれば非網羅はコンパイルエラー
total area2 : Shape -> Double
area2 = area`,
      },
      agda: {
        status: "yes",
        note: "依存型を持つ証明支援系で、data 宣言が直和型。パターンマッチの網羅性は必ず検査される (証明の健全性に関わるため)。表現力はこの表の中でも最強格で、型の中に値や等式を直接書ける。",
        code: `data Shape : Set where
  circle : Float → Shape
  rect   : Float → Float → Shape

width : Shape → Float
width (circle r)   = r + r
width (rect w _)   = w
-- 網羅しないとコンパイルエラー`,
      },
      lean: {
        status: "yes",
        note: "定理証明支援系としても汎用言語としても使える依存型言語。inductive 宣言が直和型で、パターンマッチの網羅性はコンパイル時に検査される。数学ライブラリ Mathlib の存在もあり「型で仕様を証明する」用途では最先端。",
        code: `inductive Shape where
  | circle (radius : Float)
  | rect (width : Float) (height : Float)

def width : Shape → Float
  | .circle r => 2 * r
  | .rect w _ => w
-- 網羅しないとコンパイルエラー`,
      },
    },
  },
  {
    id: "literal-types",
    title: "リテラル型",
    subtitle: "\"red\" という値そのものを型にする",
    description:
      "「この型の値は、特定のリテラル値だけ」を型レベルで制約する機能。TypeScript の `\"red\" | \"green\"` のように書け、コンパイル時にスペルミスや不正な値をはじける。多くの言語にはこの機能がなく、「enum で近いものを作る」「実行時バリデーションで諦める」のどちらかになる。なお enum は値の集合を閉じられるが「文字列リテラルそのもの」を型にするわけではない点でリテラル型とは別物。",
    entries: {
      typescript: {
        status: "yes",
        note: "文字列・数値・真偽値のリテラル型があり、ユニオンと組み合わせて使うのが定番。さらにテンプレートリテラル型で「`#${string}`」のようなパターン型まで作れる。",
        code: `type Color = "red" | "green" | "blue";

const c1: Color = "red";    // OK
// const c2: Color = "yellow"; // コンパイルエラー

// 数値リテラル型
type Dice = 1 | 2 | 3 | 4 | 5 | 6;

// テンプレートリテラル型: パターンに合う文字列だけ許す
type CssHexColor = \`#\${string}\`;`,
      },
      rust: {
        status: "no",
        note: "特定のリテラル値だけを許す型はない。const generics (`struct Arr<const N: usize>`) は値を型パラメータに埋め込めるが「リテラル型」とは別物で、文字列は扱えない。実際は enum か newtype + 検証付きコンストラクタで代用する。",
        code: `// 代用1: enum (値の集合は閉じるが文字列リテラルではない)
enum Color {
    Red,
    Green,
    Blue,
}

// 代用2: newtype + 検証 (コンパイル時ではなく実行時エラー)
struct HexColor(String);

impl HexColor {
    fn new(s: &str) -> Result<Self, &'static str> {
        if s.starts_with('#') && s.len() == 7 {
            Ok(Self(s.to_string()))
        } else {
            Err("invalid hex color")
        }
    }
}`,
      },
      go: {
        status: "no",
        note: "リテラル型はない。型つき定数で「その型の定数」を並べる慣用パターンがあるが、同じ基礎型の任意の値を変数に入れられるためコンパイル時の不正値排除にはならない。iota + 独自型がせいぜいで、実質 enum 代用。",
        code: `// 慣用パターン: 独自型 + 定数列挙
type Color string

const (
    Red   Color = "red"
    Green Color = "green"
    Blue  Color = "blue"
)

// しかしこれはコンパイルを通ってしまう:
var c Color = "yellow" // 型が同じなので防げない

// 防ぐには実行時バリデーションを書くしかない`,
      },
      csharp: {
        status: "no",
        note: "リテラル型はない。enum は値の集合を閉じられる最も近い仕組みだが、基礎となる整数値へのキャストで抜けられる。文字列リテラルを型で縛る術はなく、実行時検証か enum への写しで済ませるのが現実解。",
        code: `// 代用: enum
enum Color { Red, Green, Blue }

// ただしキャストで不正値を作れてしまう
var c = (Color)999; // コンパイルは通る

// 文字列のリテラル制約は型では書けない。
// static class + 定数を並べても、
// 同じ string 型の任意の値は防げない`,
      },
      cpp: {
        status: "partial",
        note: "「リテラル型」はないが、整数リテラルに限れば template 非型パラメータや std::integral_constant で値を型に埋め込める。C++20 以降はクラス型の非型テンプレートパラメータで固定文字列も型に入れられるが、回りくどく「red という文字列だけ許す型」を実用的に書くほどではない。実務では enum class か実行時チェック。",
        code: `// 整数値を型に埋め込むことはできる (C++11~)
#include <type_traits>

using Answer = std::integral_constant<int, 42>;
static_assert(Answer::value == 42);

// テンプレート非型パラメータでも (C++17~)
template<auto V> struct Constant {};
Constant<42> c;

// ただし「"red" という文字列だけ許す型」のような
// TS 的リテラル型の使い方は実用的には書けない。
// 実務では enum class で代用する
enum class Color { Red, Green, Blue };`,
      },
      swift: {
        status: "no",
        note: "リテラル型はない (コンパイラ内部には Literal プロトコル機構があるが、型として値を縛るものではない)。caseless enum (raw value つき) が最も近い代用で、switch の網羅性は効くが文字列リテラルそのものではない。",
        code: `// 代用: raw value つき enum
enum Color: String {
    case red = "red"
    case green = "green"
    case blue = "blue"
}

// "red" という文字列そのものを型で縛ることはできない。
// 文字列からの変換は実行時 (failable initializer)
let c = Color(rawValue: "yellow") // nil になる`,
      },
      java: {
        status: "no",
        note: "リテラル型はない。enum が値の集合を閉じる唯一の現実解で、不正値はコンパイル時に防げるが、文字列リテラルそのものを型にする発想は言語に存在しない。定数インターフェースや String 定数は型レベルの制約にならない。",
        code: `// 代用: enum
enum Color { RED, GREEN, BLUE }

// 文字列との往復は実行時
Color c = Color.valueOf("yellow");
// ^ IllegalArgumentException (実行時エラー)

// "red" だけを許す String の部分型、
// というものは Java の型システムでは表現できない`,
      },
      kotlin: {
        status: "no",
        note: "リテラル型はない。enum class または value class + 検証で代用する。sealed + object の組み合わせで有限集合を型で表すことはできるが、それはリテラル型ではなくシングルトン型の列挙。",
        code: `// 代用1: enum class
enum class Color { RED, GREEN, BLUE }

// 代用2: value class で実行時検証
@JvmInline
value class HexColor(val value: String) {
    init {
        require(value.startsWith("#")) { "invalid" }
    }
}

// "red" というリテラルだけを許す型は書けない`,
      },
      scala: {
        status: "yes",
        note: "Scala 3 ではリテラル型 (singleton type) が言語機能としてある。`42` や `\"red\"` をそのまま型として書け、Scala 3 の union 型と組み合わせれば TypeScript 相当の表現ができる。",
        code: `// Scala 3: リテラル型 + union 型
type Color = "red" | "green" | "blue"

val c1: Color = "red"     // OK
// val c2: Color = "yellow" // コンパイルエラー

// 数値リテラル型も同様に書ける
val answer: 42 = 42

// def 引数にも使える
def setColor(c: Color): Unit = ()
setColor("red") // コンパイル時に検査される`,
      },
      moonbit: {
        status: "no",
        note: "リテラル型はない。match で文字列リテラルにマッチさせることはできるが、それはパターンであって型ではない。値の集合を閉じたい場合は enum を使う。",
        code: `// 代用: enum (値の集合は閉じるがリテラル型ではない)
enum Color {
  Red
  Green
  Blue
}

// "red" という文字列リテラルだけを許す型は書けない`,
      },
      php: {
        status: "no",
        note: "リテラル型はない。PHP 8.1〜の backed enum が最も近い代用で、文字列値との往復もできるが、enum のケースはリテラルそのものではなく別名。型で値を縛る発想は言語にない。",
        code: `// 代用: backed enum (PHP 8.1〜)
enum Color: string {
    case Red = 'red';
    case Green = 'green';
    case Blue = 'blue';
}

// 文字列からの変換は実行時
$c = Color::tryFrom('yellow'); // null になる

// 'red' というリテラルだけを許す型は書けない`,
      },
      haskell: {
        status: "partial",
        note: "GHC の DataKinds / GHC.TypeLits 拡張で型レベル文字列 (Symbol) や型レベル自然数を扱える。ただし値そのものを縛るというより「値を型に持ち上げる」仕組みで、実用上は singletons ライブラリと組み合わせて使う。素のまま「red だけ許す型」を書く手軽さはない。",
        code: `{-# LANGUAGE DataKinds #-}
import GHC.TypeLits (Symbol, KnownSymbol)

-- 型レベルに "red" という Symbol を持ち上げられる
-- が、値レベルの文字列を直接縛る型ではない

-- 実務での代用はやはり ADT
data Color = Red | Green | Blue`,
      },
      fsharp: {
        status: "no",
        note: "リテラル型はない。enum やケースを持たない discriminated union で代用する。units of measure (単位の型) はリテラル型とは別物だが、F# 独自の型レベル機能としてはある。",
        code: `// 代用: discriminated union
type Color = Red | Green | Blue

// "red" という文字列リテラルだけを許す型は書けない`,
      },
      ocaml: {
        status: "yes",
        note: "多相バリアント (polymorphic variant) が事実上のリテラル型として使える。バックティックつきのタグは文字列ではなくシンボルだが、「決まった定数だけを許す型」を閉じた集合で型レベルに書け、コンパイル時に完全に検査される。型注釈なしでも推論が効く。",
        code: `(* 多相バリアント: タグリテラルだけを許す型 *)
type color = [ \`Red | \`Green | \`Blue ]

let c : color = \`Red     (* OK *)
(* let c2 : color = \`Yellow  (* コンパイルエラー *) *)

(* 関数の引数にも直接書ける *)
let to_hex (c : color) = match c with
  | \`Red -> "#ff0000" | \`Green -> "#00ff00" | \`Blue -> "#0000ff"`,
      },
      python: {
        status: "yes",
        note: "typing.Literal がまさにリテラル型。文字列・数値・真偽値・enum 値を指定でき、mypy / pyright は不正値をエラーにする。ただし TypeScript と同じく実行時には効かない (Python はそもそも言語本体が型を見ないので、型チェッカ依存度は TS より高い)。",
        code: `from typing import Literal

Color = Literal["red", "green", "blue"]

def set_color(c: Color) -> None: ...

set_color("red")     # 型チェッカ上 OK
set_color("yellow")  # mypy / pyright がエラーにする

# ただし実行時は素通し:
# 型チェッカを通さず実行すれば何でも通る`,
      },
      ruby: {
        status: "no",
        note: "Ruby 本体には型がなく、リテラル型もない。RBS には文字列リテラル型 (red という文字列だけの型) があるが、別ファイルの型シグネチャであり本体の強制力はない。実務ではシンボル + 実行時チェックか、定数の列挙で済ませる。",
        code: `# 本体には書けない。実行時チェックで済ませる:
def set_color(color)
  unless %w[red green blue].include?(color)
    raise ArgumentError, "invalid color"
  end
end

# 参考: RBS にはリテラル型がある (が別ファイル・非強制)
#   def set_color: ("red" | "green" | "blue") -> void`,
      },
      c: {
        status: "no",
        note: "リテラル型はない。enum で整数定数の集合を作るのがせいぜいで、文字列を型で縛る術はない。enum ですら int との相互変換が素通しなので、型による保護はほぼない。",
        code: `/* 代用: enum (ただし int と実質同じ) */
typedef enum { RED, GREEN, BLUE } Color;

/* キャストでいくらでも不正値を作れる */
Color c = (Color)999;  /* コンパイルは通る */

/* 文字列リテラルを型で縛る概念は言語に存在しない */`,
      },
      julia: {
        status: "partial",
        note: "リテラル型はないが、\`Val{:red}\` のように値を型に埋め込む仕組みはあり、ディスパッチにも使える (Julia ではコンパイル時定数の受け渡しに使うのが慣習)。ただし Symbol などの bits 値に限られ、文字列リテラルそのものを縛る型ではない。C++ の integral_constant と似た立ち位置。",
        code: `# Val で値を型に埋め込むことはできる (Symbol など)
f(::Val{:red})   = "it's red"
f(::Val{:green}) = "it's green"

f(Val(:red))   # => "it's red"

# ただし「"red" という文字列だけ許す型」ではない。
# 実務では enum 相当か実行時チェック`,
      },
      elixir: {
        status: "partial",
        note: "typespec では atom のリテラルをそのまま型に書ける (\`@type color :: :red | :green | :blue\`)。atom はリテラルなので、これはかなりリテラル型に近い。ただし強制するのは Dialyzer で、本体は実行時に型を検査しない。",
        code: `# typespec 上は atom リテラルの union を書ける
@type color :: :red | :green | :blue

@spec to_hex(color) :: binary
def to_hex(:red),   do: "#ff0000"
def to_hex(:green), do: "#00ff00"
def to_hex(:blue),  do: "#0000ff"

# ただし強制は Dialyzer 任せ。
# 実行時はマッチしない関数句がなければ
# FunctionClauseError で落ちるだけ`,
      },
      clojure: {
        status: "no",
        note: "リテラル型はない。keyword ベースの実行時分岐が流儀。clojure.spec で「この値だけ許す」を実行時検証として書くことはできるが、型ではない。",
        code: `;; spec で実行時検証として書くことはできる
(s/def ::color #{:red :green :blue})

(s/valid? ::color :red)    ;; => true
(s/valid? ::color :yellow) ;; => false

;; ただしこれは型ではなく実行時の述語チェック`,
      },
      dart: {
        status: "no",
        note: "リテラル型はない。enum が代用の最右翼で、switch の網羅性は効くが、文字列リテラルそのものを型にする機能は言語にない。",
        code: `// 代用: enum
enum Color { red, green, blue }

// "red" という文字列リテラルだけを許す型は書けない`,
      },
      zig: {
        status: "no",
        note: "リテラル型はない。comptime 文脈では値を型レベルで扱える部分もあるが、「このリテラルだけ許す型」という機能ではない。enum で代用する。",
        code: `// 代用: enum
const Color = enum { red, green, blue };

// "red" というリテラルだけを許す型は書けない`,
      },
      idris: {
        status: "yes",
        note: "依存型があるため、「値がちょうど \"red\" である」ことを型で直接表現できる。型チェック時に値の等しさまで検査されるので、TypeScript のリテラル型より強力 (任意の計算を経た値の性質も型に書ける)。",
        code: `-- 依存型: 「"red" に等しい文字列」という型が作れる
RedString : Type
RedString = (s : String ** s = "red")

-- 使うには値と「それが red である証明」の両方が必要
example : RedString
example = ("red" ** Refl)

-- ("blue" ** Refl) はコンパイルエラー`,
      },
      agda: {
        status: "yes",
        note: "依存型の本家で、値の等式を型に含められる。Idris と同様に「red に等しい文字列の型」が直接書け、型チェッカが値レベルの等しさまで検査する。表現力はこの表の最上位。",
        code: `open import Agda.Builtin.String
open import Agda.Builtin.Equality
open import Agda.Builtin.Sigma

-- 「"red" に等しい文字列」という型
RedString : Set
RedString = Σ String (λ s → s ≡ "red")

example : RedString
example = "red" , refl`,
      },
      lean: {
        status: "yes",
        note: "依存型があり、subtype 記法 \`{ x // p x }\` で「条件を満たす値の型」を直接書ける。リテラル型はその最も簡単な例として表現可能。型チェック時に証明まで検査される点で TypeScript を大きく上回る。",
        code: `-- subtype: 「"red" に等しい文字列」の型
def RedString := { s : String // s = "red" }

-- 値には証明が必要 (rfl = 反射律による証明)
def example : RedString := ⟨"red", rfl⟩

-- ⟨"blue", rfl⟩ はコンパイルエラー`,
      },
    },
  },
];
