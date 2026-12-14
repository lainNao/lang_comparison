// コンテンツデータ。
// status: "yes" = ○ 素直に書ける / "partial" = △ 制約付き・工夫が必要 / "no" = ✗ できない
//
// 表現やコード例を追加するときは、このファイルに追記するだけでよい。

const SITE = {
  // フィードバック受付先。リポジトリを作ったら Issues の URL に書き換える。
  feedbackUrl: "https://github.com/",
};

const LANGUAGES = [
  { id: "typescript", name: "TypeScript", version: "v7.0" },
  { id: "rust", name: "Rust", version: "v1.100" },
  { id: "go", name: "Go", version: "v1.27" },
  { id: "csharp", name: "C#", version: "15 (.NET 11)" },
  { id: "cpp", name: "C++", version: "C++23" },
  { id: "swift", name: "Swift", version: "v6.4" },
  { id: "java", name: "Java", version: "JDK 27" },
  { id: "kotlin", name: "Kotlin", version: "v2.3" },
  { id: "scala", name: "Scala", version: "v3.10" },
  { id: "moonbit", name: "MoonBit", version: "v0.10" },
  { id: "php", name: "PHP", version: "v8.6" },
];


const EXPRESSIONS = [
  {
    id: "union-types",
    title: "ユニオン型 (直和型)",
    subtitle: "「A または B のどちらか」を1つの型で表す",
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
        note: "直和型は存在しない。インターフェース + type switch で似たことはできるが、インターフェースは誰でも実装できるため「ケースが閉じない」= 網羅性チェックが効かない。プライベートメソッドを入れて密封する hack はあるが、それでも default 節なしの完全な網羅検査はコンパイラはしてくれない。",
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
    },
  },
  {
    id: "literal-types",
    title: "リテラル型",
    subtitle: "「赤という文字列だけ」を型で表す",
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
    },
  },
];
