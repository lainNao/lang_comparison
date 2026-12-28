// 追加の表現行 (第2弾): 各言語の固有機能を示す行。
// EXPRESSIONS.push で追加するだけでよい。行の並び順は点数で自動ソートされる。

EXPRESSIONS.push({
  "id": "units-of-measure",
  "title": "単位つき数値 (Units of Measure)",
  "subtitle": "「3.0<m> + 2.0<cm>」の単位の合わない計算をコンパイルエラーにする",
  "description": "数値に「メートル」「秒」などの単位を型レベルで持たせ、単位の合わない加減算をコンパイル時に検出し、乗除算では単位が合成される (m/s など) 仕組み。言語組込で持つのは F# が代表例で、他言語では newtype・型パラメータ・マクロなどで自作するか、ライブラリに頼る。「ライブラリでできる」と「言語機能として型検査される」では精度と記述力が違う。",
  "entries": {
    "fsharp": {
      "status": "yes",
      "note": "言語組込の代表的機能。[<Measure>] で単位を宣言し、リテラルに直接付けられる。乗除で単位が合成され、加算の単位不一致はコンパイルエラー。型引数を単位に取るジェネリック関数も書ける。",
      "code": "[<Measure>] type m\n[<Measure>] type s\nlet d = 100.0<m>\nlet t = 9.58<s>\nlet v = d / t        // float<m/s> に合成される\n// d + t はコンパイルエラー (単位が合わない)"
    },
    "csharp": {
      "status": "partial",
      "note": "言語機能としてはないが、UnitsNet ライブラリが実用上の標準。構造体で単位ごとの型が定義され、演算子も単位を考慮する。ジェネリックな単位合成は表現しきれない。",
      "code": "using UnitsNet;\nLength d = Length.FromMeters(100);\nDuration t = Duration.FromSeconds(9.58);\nSpeed v = d / t;   // ライブラリの型で表現"
    },
    "cpp": {
      "status": "partial",
      "note": "言語組込ではないが、テンプレートメタプログラミングで単位を型に埋め込むライブラリ (Boost.Units, mp-units) が強力。コンパイル時に単位が検査される。C++26 の反射でさらに書きやすくなる見込み。",
      "code": "#include <boost/units/systems/si.hpp>\nusing namespace boost::units;\nquantity<si::length> d = 100.0 * si::meters;\nquantity<si::time> t = 9.58 * si::seconds;\nauto v = d / t;  // quantity<si::velocity>"
    },
    "rust": {
      "status": "partial",
      "note": "newtype + トレイトで自作するか uom クレート。型レベル整数で単位の冪を表現できるが、言語機能ではないので記述は重め。",
      "code": "// uom クレートの例\nuse uom::si::{f64::*, length::meter, time::second};\nlet d = Length::new::<meter>(100.0);\nlet t = Time::new::<second>(9.58);\nlet v = d / t;  // Velocity 型"
    },
    "dlang": {
      "status": "partial",
      "note": "テンプレートと CTFE で型レベル単位をライブラリ実装できる。言語組込ではないがメタプログラミングが強いので比較的素直に書ける。",
      "code": "// テンプレートで単位次元を型パラメータに持つ自作型\nauto d = meters(100.0);\nauto t = seconds(9.58);\nauto v = d / t;  // 型に m/s が残る"
    },
    "nim": {
      "status": "partial",
      "note": "distinct 型とマクロで自作可能。概念としては表現できるが、単位合成のジェネリックな型検査を自前で作り込む必要がある。",
      "code": "type Meter = distinct float\ntype Sec = distinct float\n# distinct 同士は暗黙変換されないが、\n# 演算子の定義は自前"
    },
    "scala": {
      "status": "partial",
      "note": "value class や opaque type で自作。ライブラリ (squants) もある。型レベルでの単位合成は型級プログラミングが必要。",
      "code": "// squants ライブラリ\nimport squants.space.Meters\nimport squants.time.Seconds\nval v = Meters(100) / Seconds(9.58)"
    },
    "kotlin": {
      "status": "partial",
      "note": "value class で単位ごとの型を自作できるが、合成を型で追うのは難しい。",
      "code": "@JvmInline value class Meter(val v: Double)\n@JvmInline value class Sec(val v: Double)\n// 演算子は型ごとに自前定義"
    },
    "swift": {
      "status": "partial",
      "note": "struct と演算子で自作。型レベルの単位合成は難しいが、単位ごとの型で誤用は防げる。",
      "code": "struct Meter { let v: Double }\nstruct Sec { let v: Double }\n// 加算は型が違うのでそもそも書けない"
    },
    "typescript": {
      "status": "partial",
      "note": "ブランド型 (幽霊型パラメータ) で擬似的に表現できるが、乗除での単位合成を型レベルで行うのは困難。",
      "code": "type Meter = number & { __u: \"m\" };\ntype Sec = number & { __u: \"s\" };\nconst d = 100 as Meter;\n// 異なるブランド同士の加算はエラーにできるが\n// m/s のような合成型は自動では出ない"
    },
    "haskell": {
      "status": "partial",
      "note": "型レベル自然数で次元を表現するライブラリ (units 等) はあるが、言語機能ではなく記述は高度。",
      "code": "-- units パッケージ的なイメージ (型レベルで次元を持つ)\n-- 実際には型ファミリ等の高度な拡張が必要"
    },
    "java": {
      "status": "partial",
      "note": "クラスで包むしかなく、プリミティブのオーバーヘッドもある。演算子オーバーロードがないので式が読みにくい。",
      "code": "// 単位ごとにクラスを作るしかない\nrecord Meter(double v) {}\n// d.plus(cm) のような呼び出しになり式が書きにくい"
    },
    "ocaml": {
      "status": "partial",
      "note": "functor や phantom type で単位を型に持たせることはできるが実用的ではない。",
      "code": "(* phantom type で単位を型パラメータにする手法はある *)"
    },
    "julia": {
      "status": "partial",
      "note": "Unitful.jl が実行時レベルでは非常に強力で、単位合成も動作する。ただし検査は実行時で、静的な型検査ではない。",
      "code": "using Unitful\nd = 100u\"m\"\nt = 9.58u\"s\"\nv = d / t   # 単位 m/s が付いて動く (実行時)"
    },
    "go": {
      "status": "partial",
      "note": "単位一般の機能はないが、time.Duration (int64 の別名型) が事実上の単位つき数値として標準で使われている。",
      "code": "d := 100 * time.Second  // Duration 型\n// d + 5 はコンパイルエラーに近いが、\n// 任意の単位を型で作れるわけではない"
    },
    "python": {
      "status": "no",
      "note": "静的な型検査がないので、単位の不一致はライブラリ (pint 等) を使っても実行時のエラーにしかならない。",
      "code": "# pint 等のライブラリはあるが、\n# 単位ミスが実行時まで気づけない"
    },
    "ruby": {
      "status": "no",
      "note": "型検査がないのでライブラリを使っても実行時。言語機能としては存在しない。",
      "code": "# ライブラリでの実行時チェックがせいぜい"
    },
    "php": {
      "status": "no",
      "note": "言語機能としては存在しない。",
      "code": "// なし"
    },
    "dart": {
      "status": "no",
      "note": "extension type で包むことはできるが、単位合成の型検査は作り込めない。",
      "code": "// なし (extension type での代替が精一杯)"
    },
    "elixir": {
      "status": "no",
      "note": "型検査がないので実行時ライブラリ頼み。",
      "code": "# なし"
    },
    "clojure": {
      "status": "no",
      "note": "動的言語なので言語機能としては存在しない。",
      "code": ";; なし"
    },
    "moonbit": {
      "status": "no",
      "note": "言語機能としては存在しない。newtype で個別の型は作れるが合成は追えない。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "演算子オーバーロードがないので自然な式も書けず、言語機能としても存在しない。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに単位系の機能はない。linear 型で包むことはできるが単位合成の検査はできない。",
      "code": "// なし"
    },
    "idris": {
      "status": "partial",
      "note": "依存型なので原理的には単位を型に完全にエンコードできるが、実用ライブラリはなく自力で作り込む必要がある。",
      "code": "-- 依存型で次元を型に持たせることは原理的には可能"
    },
    "agda": {
      "status": "partial",
      "note": "依存型なので表現は可能だが、実用向けの仕組みとして整っているわけではない。",
      "code": "-- 依存型で理論上は表現可能"
    },
    "lean": {
      "status": "partial",
      "note": "依存型なので表現可能だが、実用ライブラリとして成熟したものはない。",
      "code": "-- 依存型で理論上は表現可能"
    },
    "c": {
      "status": "no",
      "note": "typedef は別名にしかならず検査も弱い。",
      "code": "/* なし */"
    }
  }
});
EXPRESSIONS.push({
  "id": "reified-generics",
  "title": "実行時に残るジェネリクス (reified)",
  "subtitle": "実行時に「これは List<string> か」を判定できるか。型消去 (erasure) しないか",
  "description": "ジェネリック型の型引数 (List<string> の string) が実行時にも残り、型判定やリフレクションで使えるかという違い。.NET 系 (C#/F#) や Dart・Swift は reified で実行時に区別できる。JVM 系 (Java/Kotlin/Scala) は型消去 (erasure) で、コンパイル時にはチェックされるが実行時には List<string> と List<Int> の区別が消える。C++/Rust はモノモーフィゼーション (単一化 = 型ごとにコードが複製される) なので個別の型としては残るが、型引数そのものを動的に検査する仕組みは弱い。TypeScript は型が実行時に全て消える。",
  "entries": {
    "csharp": {
      "status": "yes",
      "note": "完全に reified。typeof(List<string>) と typeof(List<int>) は実行時に区別でき、is 演算子やリフレクションで型引数を調べられる。ジェネリック型の配列も正確な型を持つ。",
      "code": "var list = new List<string>();\nConsole.WriteLine(list.GetType().GetGenericArguments()[0]);\n// => System.String\nConsole.WriteLine(list is List<int>);    // false\nConsole.WriteLine(list is List<string>); // true"
    },
    "fsharp": {
      "status": "yes",
      "note": ".NET なので reified。実行時に型引数を検査できる。",
      "code": "let xs = [ \"a\"; \"b\" ]\n// .NET の型システム上は List<string> として残る\nprintfn \"%A\" (xs.GetType().GetGenericArguments())"
    },
    "swift": {
      "status": "yes",
      "note": "ジェネリクスは reified で、実行時に型引数を含む型情報を検査できる。",
      "code": "let xs: [String] = [\"a\"]\nprint(xs is [Int])    // false\nprint(type(of: xs))   // Array<String>"
    },
    "dart": {
      "status": "yes",
      "note": "ジェネリクスは reified。is チェックで型引数まで実行時に判定される。",
      "code": "var xs = <String>['a'];\nprint(xs is List<int>);    // false\nprint(xs is List<String>); // true"
    },
    "cpp": {
      "status": "partial",
      "note": "テンプレートはモノモーフィゼーション (型ごとに別コード生成) なので typeid で vector<string> と vector<int> は区別できる。ただし型引数を取り出す動的な仕組みはなく、実行時多態とは別物。",
      "code": "#include <typeinfo>\nstd::vector<std::string> vs;\n// typeid(vs) != typeid(std::vector<int>)\n// ただし「T は何か」を実行時に辿る機能はない"
    },
    "rust": {
      "status": "partial",
      "note": "モノモーフィゼーションなので型自体は個別に存在するが、実行時の型情報は std::any::TypeId が 'static 型に限られ、型引数を検査する仕組みはない。",
      "code": "use std::any::TypeId;\n// Vec<String> 型同士の比較はできるが…\nassert_ne!(\n  TypeId::of::<Vec<String>>(),\n  TypeId::of::<Vec<i32>>()\n);\n// 「要素型は何か」を動的に辿ることはできない"
    },
    "kotlin": {
      "status": "partial",
      "note": "JVM の型消去が基本だが、inline 関数の reified 型パラメータで限定的に回避できる。",
      "code": "// 通常は消去: list is List<String> は書けない\n// inline 関数なら型引数を実行時に使える\ninline fun <reified T> isA(x: Any) = x is T\nisA<List<String>>(xs) // 型引数の具体型は判定できない"
    },
    "scala": {
      "status": "partial",
      "note": "JVM の型消去が基本。TypeTag/ClassTag で明示的に型情報を引き回すことはできるが言語のジェネリクス自体は消える。",
      "code": "import scala.reflect.runtime.universe._\ndef typeOf[T: TypeTag](x: T) = typeOf[T]\n// 型タグを引き回すのであって、\n// List[String] 自体は実行時に区別されない"
    },
    "java": {
      "status": "no",
      "note": "型消去 (erasure)。実行時は全て素の List になり、型引数は消える。instanceof も素の型でしか判定できない。",
      "code": "List<String> xs = List.of(\"a\");\n// xs instanceof List<String> はコンパイルエラー\nSystem.out.println(xs instanceof List); // true (素の型)"
    },
    "typescript": {
      "status": "no",
      "note": "型はコンパイル時に全て消去される。実行時には型引数の情報は一切残らない。",
      "code": "const xs: string[] = [\"a\"];\n// 実行時に string[] かどうかを調べる術はない。\n// 型ガードを自前で書く必要がある"
    },
    "zig": {
      "status": "partial",
      "note": "comptime で型ごとにコード生成されるのでコンパイル時には完全に区別されるが、実行時の型情報という概念自体がない。",
      "code": "// 型は全て comptime に解決される。\n// 実行時に型を調べるという概念がない"
    },
    "ocaml": {
      "status": "no",
      "note": "型は実行時に消える (parametricity の保持)。型引数を実行時に区別する手段はない。",
      "code": "(* 型引数は実行時には消える *)"
    },
    "haskell": {
      "status": "partial",
      "note": "Typeable で型の実行時表現を得られるが、多相関数では型は消えるのが基本。",
      "code": "import Data.Typeable\n-- typeOf ([1,2] :: [Int]) で型表現は取れるが\n-- 「変数の型引数を動的に検査」する文化ではない"
    },
    "julia": {
      "status": "yes",
      "note": "パラメトリック型は実行時にも完全に残り、型引数で多重ディスパッチされる。Julia の型システムの中核。",
      "code": "xs = [\"a\", \"b\"]\nprintln(xs isa Vector{String})  # true\nprintln(xs isa Vector{Int})     # false\n# メソッドのディスパッチにも型引数が使われる"
    },
    "clojure": {
      "status": "no",
      "note": "動的言語でジェネリック型という概念がない。",
      "code": ";; なし"
    },
    "elixir": {
      "status": "no",
      "note": "動的言語でジェネリクスがない。",
      "code": "# なし"
    },
    "python": {
      "status": "no",
      "note": "型ヒントは実行時にほぼ残らず、list[str] と list[int] の区別は実行時の is 判定に使えない。",
      "code": "xs: list[str] = [\"a\"]\n# isinstance(xs, list[str]) は TypeError。\n# 型引数つきでは判定できない"
    },
    "ruby": {
      "status": "no",
      "note": "ジェネリクスがない (RBS 型記述も実行時には消える)。",
      "code": "# なし"
    },
    "php": {
      "status": "no",
      "note": "ジェネリクスが言語にない。",
      "code": "// なし"
    },
    "go": {
      "status": "yes",
      "note": "型消去しない。ジェネリック型は実行時にも区別され、リフレクションで型引数を調べられる。",
      "code": "xs := []string{\"a\"}\nt := reflect.TypeOf(xs)\nfmt.Println(t.Elem()) // string (要素型が残る)"
    },
    "c": {
      "status": "no",
      "note": "ジェネリクス自体がない。",
      "code": "/* なし */"
    },
    "moonbit": {
      "status": "partial",
      "note": "ドキュメントが少なく未検証。wasm ネイティブコンパイルでモノモーフィゼーションに近いと思われるが、実行時の型検査機能は見当たらない。",
      "code": "// 未検証"
    },
    "nim": {
      "status": "yes",
      "note": "ジェネリクスはインスタンスごとに特殊化され、コンパイル時に完全に区別される。",
      "code": "var xs: seq[string] = @[\"a\"]\n# seq[string] と seq[int] は別の型として生成される"
    },
    "dlang": {
      "status": "yes",
      "note": "テンプレートは型ごとにインスタンス化され、typeid で実行時に型を区別できる。",
      "code": "auto xs = [\"a\"];\nwriteln(typeid(typeof(xs))); // string[]\n// 配列・クラスは typeid で実行時に区別可能"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに実行時型検査の記述がない。モノモーフィゼーションと思われるが未保証。",
      "code": "// 未保証"
    },
    "idris": {
      "status": "no",
      "note": "型は実行時に消去される (量化された型は実行時に残らない設計)。",
      "code": "-- 型引数は実行時には消える"
    },
    "agda": {
      "status": "no",
      "note": "型は実行時に消去される。",
      "code": "-- なし"
    },
    "lean": {
      "status": "no",
      "note": "型は実行時に消去される設計 (型は計算に影響しない)。",
      "code": "-- なし"
    }
  }
});
EXPRESSIONS.push({
  "id": "hot-code-reload",
  "title": "ホットコードリロード",
  "subtitle": "止めずに動いているプログラムのコードを入れ替える",
  "description": "実行中のプログラムを停止・再起動せずにコードを差し替える仕組み。Erlang/Elixir の BEAM VM はこれを本番運用レベルで持ち (モジュールの新旧2世代を同時に保持し、既存プロセスは古いコードで走り切れる)、電話交換機以来の「止められないシステム」の伝統。Dart (Flutter) のホットリロードは開発時の著名な例で、JVM にも制限つきの HotSwap がある。多くの言語では再起動が前提。",
  "entries": {
    "elixir": {
      "status": "yes",
      "note": "BEAM VM の中核機能。モジュールは新旧2バージョンを同時保持でき、既存プロセスは旧コードで継続・新規呼び出しは新コードに入る。リリースツール (hot upgrade) も整備されている。",
      "code": "# 動いているシステムに新バージョンをデプロイ\n# 既存プロセスは古いコードで走り切り、\n# 新しいメッセージは新しいコードで処理される\n# 状態を持つ GenServer も code_change で移行できる\ndef code_change(_old, state, _extra) do\n  {:ok, migrate(state)}\nend"
    },
    "dart": {
      "status": "partial",
      "note": "Flutter のホットリロードは開発体験として著名だが、これは開発時の VM 機能で、本番の無停止アップグレード機構ではない。",
      "code": "// 開発中は状態を保持したままコード反映 (hot reload)\n// ただし本番運用の無停止更新ではない"
    },
    "java": {
      "status": "partial",
      "note": "JVM HotSwap はメソッド本体の差し替えのみで、フィールドやメソッドの追加・シグネチャ変更はできない。実用では JRebel 等の外部ツール頼み。",
      "code": "// デバッガ経由でメソッド本体だけ差し替え可能。\n// 構造変更はクラスローダの作り直しが必要"
    },
    "csharp": {
      "status": "partial",
      "note": ".NET の Hot Reload (Edit and Continue) は開発時には動くが、本番の無停止更新機構ではない。",
      "code": "// 開発時の Edit and Continue はあるが\n// 本番運用の仕組みではない"
    },
    "fsharp": {
      "status": "partial",
      "note": ".NET なので C# と同じく開発時の Edit and Continue 止まり。",
      "code": "// 開発時支援のみ"
    },
    "clojure": {
      "status": "partial",
      "note": "動的言語なので REPL から関数を再定義すれば実行中の挙動は変わる。ただし「正式なアップグレード機構」ではなく、状態やスレッドとの整合は利用者の責任。",
      "code": "(defn handler [req] ...)  ; REPLで再定義\n;; 動いているサーバの挙動が変わる。\n;; 公式の運用機構ではないが文化として広く使われる"
    },
    "ruby": {
      "status": "partial",
      "note": "動的言語なのでメソッドの再定義は実行中にできるが、無停止アップグレードの公式機構ではない。",
      "code": "# load で再読み込みすれば再定義は効くが\n# 正式な仕組みではない"
    },
    "python": {
      "status": "partial",
      "note": "importlib.reload でモジュールの再読み込みはできるが、既存オブジェクトは古いクラスのまま残るなど制限が大きい。",
      "code": "import importlib\nimportlib.reload(mod)\n# 既存インスタンスは古いクラスのまま"
    },
    "kotlin": {
      "status": "partial",
      "note": "JVM HotSwap 準拠で Java と同じ制限。",
      "code": "// Java と同じ"
    },
    "scala": {
      "status": "partial",
      "note": "JVM HotSwap 準拠。",
      "code": "// Java と同じ"
    },
    "moonbit": {
      "status": "no",
      "note": "無停止更新の機構はない。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "リクエストごとにコードが読み直されるモデルなので、そもそも「リロード」という概念がいらないが、長時間動くプロセス向けの機構もない。",
      "code": "// リクエスト単位でリセットされるモデル"
    },
    "haskell": {
      "status": "no",
      "note": "なし。GHCi での再読み込みは開発用。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "julia": {
      "status": "partial",
      "note": "Revise.jl で実行中の関数再定義が広く使われるが、公式の運用機構ではない。",
      "code": "# Revise.jl を使うと編集が実行中の\n# セッションに反映される (開発時)"
    },
    "c": {
      "status": "no",
      "note": "なし。共有ライブラリの動的差し替えを自前でやることになる。",
      "code": "/* なし */"
    },
    "cpp": {
      "status": "no",
      "note": "なし。プラグイン的な dlopen のやり直しを自前で設計するしかない。",
      "code": "/* なし */"
    },
    "rust": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "typescript": {
      "status": "no",
      "note": "言語としてはなし (各種バンドラの HMR は開発時の枠組み)。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "go": {
      "status": "no",
      "note": "なし。サーバの無停止更新はプロセスの入れ替えで設計する。",
      "code": "// なし"
    },
    "swift": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});

EXPRESSIONS.push({
  "id": "distributed-nodes",
  "title": "分散ノード・プロセス間通信の組込",
  "subtitle": "ネットワーク越えの別マシンと、言語レベルでメッセージをやり取りする",
  "description": "複数マシン (ノード) をまたいで、言語の通常のオブジェクトやプロセスと同じ感覚で通信できる仕組み。Erlang/Elixir の BEAM はノード接続が言語・VM 組込で、別マシンのプロセスにもローカルと同じ構文でメッセージを送れる。Julia も分散処理を標準ライブラリに持つ。多くの言語では gRPC 等の外部仕組みを使い、「言語のプロセス」と「ネットワーク越えの相手」は別世界になる。",
  "entries": {
    "elixir": {
      "status": "yes",
      "note": "Node.connect でノードを接続すれば、別マシンのプロセスにもローカルと同じ send でメッセージを送れる。プロセスの生成も Node.spawn_link でリモートにできる。分散が VM の設計前提。",
      "code": "# ノード同士を接続\nNode.connect(:\"app@host2\")\n# リモートノードでプロセスを起動\npid = Node.spawn_link(:\"app@host2\", fn -> work() end)\n# ローカルと同じ構文でメッセージ送信\nsend(pid, {:hello, self()})"
    },
    "julia": {
      "status": "partial",
      "note": "Distributed 標準ライブラリで複数プロセス・複数マシンにまたがる並列が組込で可能。ただしプロセスベースで、アクターのような軽量プロセスではない。",
      "code": "using Distributed\naddprocs([(\"host2\", 4)])  # リモートマシンのワーカー\n@spawnat 2 heavy_computation()\n# ワーカー間でデータをやり取りできる"
    },
    "scala": {
      "status": "partial",
      "note": "Akka (今は Pekko) がアクターによる分散を実現してきたが、ライブラリであり言語機能ではない。ライセンス問題もあった。",
      "code": "// akka-remote で分散アクター。\n// 言語組込ではなくライブラリ"
    },
    "cpp": {
      "status": "no",
      "note": "なし。MPI 等の外部ライブラリ。",
      "code": "/* なし */"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "rust": {
      "status": "no",
      "note": "なし。ライブラリ頼み。",
      "code": "// なし"
    },
    "go": {
      "status": "no",
      "note": "なし。チャネルはプロセス内のみ。分散は外部の仕組み。",
      "code": "// なし"
    },
    "csharp": {
      "status": "no",
      "note": "なし。Orleans 等のフレームワークはあるが言語機能ではない。",
      "code": "// なし"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "java": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "swift": {
      "status": "partial",
      "note": "Swift 5.x で distributed actor が言語機能として導入されたが、トランスポートは外部実装が必要でエコシステムは未成熟。",
      "code": "distributed actor Worker {\n  distributed func work() { ... }\n}\n// 言語機能としてはあるが、実際の通信は\n// 別途トランスポート実装が必要"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "haskell": {
      "status": "no",
      "note": "Cloud Haskell というライブラリはあるが言語機能ではない。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "python": {
      "status": "no",
      "note": "なし。multiprocessing はマシン内。",
      "code": "# なし"
    },
    "ruby": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "clojure": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "dart": {
      "status": "no",
      "note": "なし。Isolate はプロセス内。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "no",
      "note": "なし。std.concurrency はプロセス内。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "typescript": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});

EXPRESSIONS.push({
  "id": "stm",
  "title": "ソフトウェアトランザクショナルメモリ (STM)",
  "subtitle": "共有メモリを DB トランザクションのように安全に更新する",
  "description": "共有メモリの読み書きをトランザクションとしてまとめ、衝突時は自動でリトライすることで、ロックなしで安全な並行更新を行う仕組み。ロックでは起きがちなデッドロックや優先度逆転を構造的に回避でき、トランザクション同士の合成もできる (ロックは合成できない) のが本質的な強み。Clojure が言語の中核に据え、Haskell も強力に持つ。ハードウェアやOSの支援が要らないソフトウェア実装なので原理的にはどの言語にも実装できるが、組込で持つものは少ない。",
  "entries": {
    "clojure": {
      "status": "yes",
      "note": "言語の中核。ref + dosync でトランザクションを書き、値は全て永続データ構造なので整合が取れる。明示的なロックは書かない設計。",
      "code": "(def account (ref 1000))\n(dosync\n  (alter account - 100)   ; トランザクション内で更新\n  (alter other + 100))\n;; 衝突時は自動リトライ。ロックは書かない"
    },
    "haskell": {
      "status": "yes",
      "note": "stm パッケージが GHC 標準添付。TVar と atomically で書き、型システムが IO と分離するのでトランザクション内で副作用を乱用できない設計。retry/orElse による合成も強力。",
      "code": "import Control.Concurrent.STM\natomically $ do\n  balance <- readTVar account\n  writeTVar account (balance - 100)\n  -- 衝突すれば自動リトライ"
    },
    "scala": {
      "status": "partial",
      "note": "scala-stm ライブラリがあるが言語組込ではない。",
      "code": "// scala-stm 等のライブラリ"
    },
    "cpp": {
      "status": "partial",
      "note": "C++ で transactional memory の TS (技術仕様) が長らく検討され GCC は実験実装を持つが、標準には入っていない。",
      "code": "// __transaction_atomic { ... } (GCC拡張・実験的)\n// 標準化は頓挫している"
    },
    "rust": {
      "status": "no",
      "note": "なし。所有権システムで多くをカバーする設計思想。ライブラリも実験的。",
      "code": "// なし"
    },
    "csharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "java": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "swift": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "go": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "typescript": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "python": {
      "status": "no",
      "note": "なし (GIL があるので必要性も薄い)。",
      "code": "# なし"
    },
    "ruby": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "julia": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "elixir": {
      "status": "no",
      "note": "アクターモデルで状態を共有しない設計なので STM は持たない (その設計上ほぼ必要ない)。",
      "code": "# プロセスが状態を抱える設計なので\n# 共有メモリのトランザクションは要らない"
    },
    "dart": {
      "status": "no",
      "note": "なし。Isolate なので共有メモリ自体がない。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "dlang": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。Shared はロックベースの設計。",
      "code": "// なし"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});
EXPRESSIONS.push({
  "id": "persistent-data-structures",
  "title": "永続データ構造",
  "subtitle": "「変更」しても元が残るデータ構造が標準で使える",
  "description": "永続データ構造 (persistent data structure) とは、更新しても元のバージョンが残り続けるデータ構造のこと。内部で構造を共有するので、コピー全体を取るよりはるかに安く「変更版」を作れる。不変データを並行処理で安全に扱える土台で、Clojure が言語の中核に据える代表例。immutable.js のようなライブラリで導入する言語や、標準のコレクションが値型でコピーされる言語 (値型は永続とは実装が違う) もある。",
  "entries": {
    "clojure": {
      "status": "yes",
      "note": "言語の中核。vector/map/set は全て永続データ構造で、「変更」操作は構造共有された新バージョンを返す。STM との組み合わせで並行処理の土台になっている。",
      "code": "(def v [1 2 3])\n(def v2 (conj v 4))\n;; v は [1 2 3] のまま。v2 は構造を共有した新値\n;; 全コレクションがこの挙動"
    },
    "haskell": {
      "status": "yes",
      "note": "不変がデフォルトなのでデータは全て永続。Data.Map 等の純粋なデータ構造が充実している。",
      "code": "import qualified Data.Map as M\nlet m1 = M.insert \"a\" 1 M.empty\n    m2 = M.insert \"b\" 2 m1\n-- m1 は変わらず残る。全てがこの挙動"
    },
    "scala": {
      "status": "yes",
      "note": "標準の immutable コレクションが永続データ構造として実装されている (Vector はビットマップトライ)。",
      "code": "val v1 = Vector(1, 2, 3)\nval v2 = v1 :+ 4\n// v1 は残る。構造共有で効率的"
    },
    "elixir": {
      "status": "yes",
      "note": "データは全て不変で、更新は構造を共有した新しい値を返す。BEAM の設計の土台。",
      "code": "m = %{a: 1}\nm2 = Map.put(m, :b, 2)\n# m は %{a: 1} のまま残る"
    },
    "ruby": {
      "status": "partial",
      "note": "コアはミュータブルだが、Ractor 時代に向け immutable なデータの需要はある。ライブラリ (hamster) は古い。",
      "code": "# 標準はミュータブル。\n# freeze する文化はあるが構造共有はない"
    },
    "python": {
      "status": "partial",
      "note": "tuple や frozenset は不変だが、永続データ構造 (効率的な部分更新) ではない。pyrsistent ライブラリはある。",
      "code": "# 標準に永続データ構造はない\n# tuple は不変だが「一部変更した新値」を\n# 効率的に作る仕組みではない"
    },
    "typescript": {
      "status": "partial",
      "note": "immutable.js や Immer などのライブラリで実現できるが言語・標準にはない。",
      "code": "// Immer: produce で「変更した新値」を作る\nimport { produce } from \"immer\";\nconst next = produce(base, (draft) => {\n  draft.items.push(4);\n});\n// base は変わらない (ライブラリ)"
    },
    "rust": {
      "status": "partial",
      "note": "im クレート等で永続データ構造はあるが標準ではない。所有権があるので必要性は薄め。",
      "code": "// im クレート等 (標準ではない)"
    },
    "fsharp": {
      "status": "yes",
      "note": "標準の list・Map・Set が不変で永続データ構造として実装されている。",
      "code": "let m1 = Map.empty |> Map.add \"a\" 1\nlet m2 = m1 |> Map.add \"b\" 2\n// m1 は残る"
    },
    "ocaml": {
      "status": "yes",
      "note": "データは基本不変で、Map 等も永続データ構造。関数型の標準的な土台。",
      "code": "(* list や Map は永続データ構造 *)\nlet m1 = ...\n(* 更新しても元は残る *)"
    },
    "julia": {
      "status": "partial",
      "note": "配列はミュータブルがデフォルト。ライブラリ (FunctionalCollections 等) はあるが主流ではない。",
      "code": "# 標準はミュータブル"
    },
    "csharp": {
      "status": "partial",
      "note": "System.Collections.Immutable に永続データ構造があるが、主戦場はミュータブルなコレクション。",
      "code": "using System.Collections.Immutable;\nvar v1 = ImmutableList.Create(1, 2);\nvar v2 = v1.Add(3); // v1 は残る (ライブラリ)"
    },
    "dart": {
      "status": "no",
      "note": "標準コレクションはミュータブル。",
      "code": "// なし"
    },
    "java": {
      "status": "partial",
      "note": "Vavr 等のライブラリがあるが標準にはない。record 不変型はあってもコレクションはミュータブル。",
      "code": "// Vavr 等のライブラリ (標準ではない)"
    },
    "kotlin": {
      "status": "partial",
      "note": "読み取り専用インターフェースはあるが実体はミュータブル。kotlinx.collections.immutable ライブラリはある。",
      "code": "// kotlinx.collections.immutable (ライブラリ)"
    },
    "swift": {
      "status": "partial",
      "note": "Array は値型でコピーされるので見た目は似ているが、実装はコピーオンライトで構造共有の永続データ構造ではない。",
      "code": "// 値型+コピーオンライト。構造共有ではない"
    },
    "go": {
      "status": "no",
      "note": "なし。スライスやマップはミュータブル。",
      "code": "// なし"
    },
    "cpp": {
      "status": "no",
      "note": "なし (immer ライブラリはある)。",
      "code": "/* なし */"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "moonbit": {
      "status": "yes",
      "note": "標準のイミュータブルデータ構造があり、言語の設計上も不変が中心。",
      "code": "// @immut/list 等、不変なリストが標準にあり\n// 関数型らしく構造共有される"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "idris": {
      "status": "yes",
      "note": "不変がデフォルトでデータは永続。",
      "code": "-- データは全て不変で永続"
    },
    "agda": {
      "status": "yes",
      "note": "不変がデフォルト。",
      "code": "-- なし (全て永続)"
    },
    "lean": {
      "status": "yes",
      "note": "不変がデフォルトで、実行時にも構造共有される設計。",
      "code": "-- データは不変で永続"
    }
  }
});

EXPRESSIONS.push({
  "id": "channel-select",
  "title": "チャネルの選択受信 (select)",
  "subtitle": "複数のチャネルから「来た方」を1か所で受け取る",
  "description": "複数のチャネルやメッセージ受信を同時に待ち、最初に届いた方で分岐する仕組み。Go の select 文が代表例で、タイムアウトやキャンセルの合成が書きやすい。並行プログラミングで頻出するパターンだが、言語機能として持つのは少数で、ライブラリやイベントループで頑張る言語が多い。",
  "entries": {
    "go": {
      "status": "yes",
      "note": "言語の中核機能。select で複数のチャネルを同時に待ち、default で非ブロッキングにもできる。time.After と組み合わせたタイムアウトが定番。",
      "code": "select {\ncase msg := <-ch1:\n    handle(msg)\ncase v := <-ch2:\n    use(v)\ncase <-time.After(time.Second):\n    // タイムアウト\n}"
    },
    "elixir": {
      "status": "yes",
      "note": "receive がメールボックスに対する select の役割。パターンで複数種のメッセージを選んで受け取り、after でタイムアウトも書ける。",
      "code": "receive do\n  {:ok, v} -> handle(v)\n  {:error, e} -> fail(e)\nafter\n  1000 -> :timeout\nend"
    },
    "rust": {
      "status": "partial",
      "note": "std には select がないが、crossbeam クレートの select! マクロや tokio::select! が実用上の標準。",
      "code": "tokio::select! {\n    msg = ch1.recv() => handle(msg),\n    v = ch2.recv() => use(v),\n    // ライブラリ (tokio/crossbeam)"
    },
    "dart": {
      "status": "partial",
      "note": "Stream ベースで似たことはできるが、select 相当の第一級構文はない。",
      "code": "// Stream の merge や Future.any で代用"
    },
    "cpp": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "csharp": {
      "status": "partial",
      "note": "Channel 型と WaitToReadAsync の組み合わせや Task.WhenAny で似たことはできるが専用構文はない。",
      "code": "// Task.WhenAny で「先に終わった方」は取れるが\n// select 専用の構文ではない"
    },
    "typescript": {
      "status": "partial",
      "note": "Promise.race が「最初に settle した方」を取る点では近いが、チャネルの選択受信ではない。",
      "code": "await Promise.race([p1, p2]);\n// チャネルではなく Promise ベース"
    },
    "python": {
      "status": "partial",
      "note": "selectors や asyncio でソケットの多重待ちはあるが、チャネル/キューの select 構文はない。",
      "code": "# asyncio.wait(FIRST_COMPLETED) が近いが\n# チャネルの select ではない"
    },
    "scala": {
      "status": "no",
      "note": "なし (ライブラリの Channel と組み合わせる)。",
      "code": "// なし"
    },
    "java": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "yes",
      "note": "kotlinx.coroutines の select 式が言語水準で整備されている。チャネル・Deferred・コールバックを同時に待てる。",
      "code": "select<Unit> {\n    ch1.onReceive { handle(it) }\n    ch2.onReceive { use(it) }\n}"
    },
    "swift": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "haskell": {
      "status": "partial",
      "note": "STM の orElse がトランザクショナルな選択を提供し、チャネル (TChan) と組み合わせれば同等以上のことができるが、専用構文ではない。",
      "code": "atomically $\n  readTChan ch1 `orElse` readTChan ch2\n-- 片方が来た方で進む"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "ruby": {
      "status": "partial",
      "note": "IO.select はソケット向けの多重待ちで、チャネル/キューの select とは別物。",
      "code": "IO.select([sock1, sock2])\n# IO オブジェクト向けでチャネルではない"
    },
    "julia": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "clojure": {
      "status": "yes",
      "note": "core.async の alts! が select 相当。ライブラリではあるが事実上の標準的な立ち位置。",
      "code": "(alts! [ch1 ch2])\n;; core.async はライブラリだが標準的な使い方"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});
EXPRESSIONS.push({
  "id": "doctest",
  "title": "ドキュメント内の実行テスト (doctest)",
  "subtitle": "ドキュメントのコード例をそのままテストとして実行する",
  "description": "APIドキュメント中のコード例をテストとして実行し、「ドキュメントと実装のズレ」を自動で検出する仕組み。ドキュメントの例は腐りやすい (実装が変わっても誰も直さない) ので、実行検査できると価値が大きい。Python の doctest、Rust の rustdoc テスト、Elixir の doctest、Nim の runnableExamples が代表的。",
  "entries": {
    "python": {
      "status": "yes",
      "note": "doctest が標準ライブラリ。docstring 内のインタラクティブ例をそのまま実行して検証する。元祖の1つ。",
      "code": "def add(a, b):\n    \"\"\"\n    >>> add(1, 2)\n    3\n    >>> add(0, 0)\n    0\n    \"\"\"\n    return a + b\n# python -m doctest で実行検証"
    },
    "rust": {
      "status": "yes",
      "note": "rustdoc のコードブロックはデフォルトでテストとしてコンパイル・実行される。cargo test で一緒に走る。ドキュメントが腐らない強い仕組み。",
      "code": "/// ```\n/// let v = add(1, 2);\n/// assert_eq!(v, 3);\n/// ```\nfn add(a: i32, b: i32) -> i32 { a + b }\n// cargo test でドキュメントのコードも実行される"
    },
    "elixir": {
      "status": "yes",
      "note": "@moduledoc/@doc 内の iex> 例を doctest で実行できる。ExUnit と統合されている。",
      "code": "@doc \"\"\"\n  iex> add(1, 2)\n  3\n\"\"\"\ndef add(a, b), do: a + b\n# doctest MyModule で実行"
    },
    "nim": {
      "status": "yes",
      "note": "runnableExamples ブロックがドキュメントとテストを兼ねる。ドキュメント生成時に表示され、コンパイル時に実行検証される。",
      "code": "proc add(a, b: int): int =\n  runnableExamples:\n    doAssert add(1, 2) == 3\n  a + b"
    },
    "haskell": {
      "status": "partial",
      "note": "doctest パッケージがあり広く使われるが、GHC 標準の枠組みではない。",
      "code": "-- >>> add 1 2\n-- 3\n-- doctest パッケージで実行 (外部ツール)"
    },
    "dart": {
      "status": "partial",
      "note": "dartdoc のサンプルをテストする仕組みは弱い。",
      "code": "// ほぼなし"
    },
    "scala": {
      "status": "partial",
      "note": "mdoc 等の外部ツールはあるが標準ではない。",
      "code": "// 外部ツール頼み"
    },
    "typescript": {
      "status": "no",
      "note": "標準にはない。",
      "code": "// なし"
    },
    "ruby": {
      "status": "no",
      "note": "標準にはない。",
      "code": "# なし"
    },
    "go": {
      "status": "yes",
      "note": "Example 関数が godoc に表示され、go test で出力検証までされる。言語のテスト文化の中核。",
      "code": "func ExampleAdd() {\n    fmt.Println(Add(1, 2))\n    // Output: 3\n}\n// go test で // Output: と照合される"
    },
    "java": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "csharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "cpp": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "swift": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "julia": {
      "status": "partial",
      "note": "Documenter.jl が doctest をサポートし広く使われるが、言語組込ではない。",
      "code": "# Documenter.jl の jldoctest (ライブラリ)"
    },
    "clojure": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "zig": {
      "status": "partial",
      "note": "テストブロックは組込だがドキュメントテストという形ではない。",
      "code": "// test ブロックはあるが doctest ではない"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "yes",
      "note": "documented unittest があり、unittest のコードがそのままドキュメントに表示される。dlang らしい組込機能。",
      "code": "int add(int a, int b) { return a + b; }\n/// documentation\nunittest {\n    assert(add(1, 2) == 3);  // これが doc に載る\n}"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    }
  }
});

EXPRESSIONS.push({
  "id": "symbol-atoms",
  "title": "シンボル・アトム型",
  "subtitle": "「名前だけを持つ値」をコレクションのキーやフラグに使う",
  "description": "文字列とは別に「名前そのもの」を表す軽量な値の型。内部でインターン (同一名字が同一オブジェクト) されることが多く、比較が速く、マップのキーやタグ付けに適する。Ruby のシンボル、Lisp 系の symbol/keyword、BEAM 系のアトム、JavaScript の Symbol が代表例。文字列で代用できるが、用途が型として分かれていると意図が明確になる。",
  "entries": {
    "ruby": {
      "status": "yes",
      "note": "シンボルが言語の中核。:name はインターンされ、ハッシュのキーの定番。",
      "code": "h = { name: \"abc\" }   # :name がキー\n:name == :name        # true (同一オブジェクト)\n# 文字列よりキー用途に適する"
    },
    "elixir": {
      "status": "yes",
      "note": "アトムが言語の中核。モジュール名すらアトム。タプルのタグづけに多用する。",
      "code": "{:ok, result} = work()\n# :ok はアトム。パターンマッチのタグに使う"
    },
    "clojure": {
      "status": "yes",
      "note": "keyword (:name) と symbol が中心。マップのキーは keyword が標準で、関数としても呼べる。",
      "code": "(:name {:name \"abc\"})  ; => \"abc\" (keywordは関数)\n;; キーは keyword が定番"
    },
    "typescript": {
      "status": "yes",
      "note": "JS の Symbol に加え、unique symbol 型で型レベルの区別もできる。",
      "code": "const sym = Symbol(\"id\");\n// unique symbol として型にもできる"
    },
    "python": {
      "status": "partial",
      "note": "enum やインターン文字列で似たことはできるが、専用のシンボル型はない。",
      "code": "# 文字列インターン (sys.intern) はあるが\n# シンボル型というものはない"
    },
    "haskell": {
      "status": "no",
      "note": "シンボル型はない。型レベルリテラルは別物。",
      "code": "-- なし"
    },
    "rust": {
      "status": "no",
      "note": "なし。enum のバリアントが事実上の代替。",
      "code": "// enum のバリアントでタグを作るのが Rust 流"
    },
    "java": {
      "status": "no",
      "note": "enum 定数で代替するがシンボル型ではない。",
      "code": "// enum が代替"
    },
    "csharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "cpp": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "swift": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "scala": {
      "status": "yes",
      "note": "Scala 2 には Symbol があった (Scala 3 では非推奨寄りだが存在)。",
      "code": "val s = Symbol(\"name\")\n// Scala 3 では使われなくなったが存在はする"
    },
    "go": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "julia": {
      "status": "yes",
      "note": "Symbol 型がある。メタプログラミングの要。",
      "code": "s = :name\n# Symbol 型。AST の識別子は Symbol"
    },
    "dart": {
      "status": "yes",
      "note": "Symbol 型がある (ミラーや動的な識別子参照に使う)。",
      "code": "var sym = #name;  // シンボルリテラル"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "yes",
      "note": "多相バリアント (`name) がシンボルに相当する役割を果たす。",
      "code": "let tag = `Ok\n(* 多相バリアントは宣言なしで使えるタグ *)"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});

EXPRESSIONS.push({
  "id": "multiple-inheritance",
  "title": "多重継承",
  "subtitle": "1つのクラスが複数の親の実装を引き継ぐ",
  "description": "1つのクラスが複数の親クラスから実装を継承する機能。菱形継承 (diamond) 時の曖昧さ解決が問題になるため、多くの言語は「実装の継承は1つ、インターフェースは複数」に制限している。C++ と Python が本格的な多重継承を持つ代表例。mixin やトレイトで「実装の混入」だけはできる言語は mixin-traits の行を参照。",
  "entries": {
    "cpp": {
      "status": "yes",
      "note": "完全な多重継承。仮想継承 (virtual) で菱形問題に対応する仕組みもある。",
      "code": "struct A { void f(); };\nstruct B { void g(); };\nstruct C : A, B {};  // 両方の実装を継承\n// 菱形は virtual 継承で解決"
    },
    "python": {
      "status": "yes",
      "note": "完全な多重継承。MRO (メソッド解決順序) が C3 線形化で定義され、super() が協調的に動く。",
      "code": "class C(A, B):   # 両方を継承\n    pass\n# C.mro() で解決順序が決まる"
    },
    "scala": {
      "status": "partial",
      "note": "クラスの継承は単一だが、trait の mixin で実装を複数取り込める。菱形は線形化で解決。実質多重継承に近い。",
      "code": "class C extends A with B with T\n// trait の実装が線形化されて合成される"
    },
    "ruby": {
      "status": "partial",
      "note": "クラス継承は単一だが、module の include で実装を複数取り込める。継承チェーンに module が挿入される設計。",
      "code": "class C < A\n  include M1\n  include M2\nend\n# 祖先チェーン C -> M2 -> M1 -> A"
    },
    "dlang": {
      "status": "partial",
      "note": "クラス継承は単一でインターフェースは複数。ただしインターフェースは final メソッドを持てるので、実装の混入は限定的に可能。",
      "code": "class C : A, Iface1, Iface2 {}\n// A はクラス1つだけ。Iface は複数可"
    },
    "csharp": {
      "status": "partial",
      "note": "クラス継承は単一でインターフェースは複数。default interface メソッドで実装混入に近いことはできるが、状態は持てない。",
      "code": "class C : A, IFoo, IBar {}\n// インターフェースに実装を持たせられるが\n// 状態は持てない"
    },
    "kotlin": {
      "status": "partial",
      "note": "単一継承+複数インターフェース。インターフェースに実装を持たせられる。",
      "code": "class C : A(), IFoo, IBar\n// インターフェースの実装は混入できる"
    },
    "java": {
      "status": "partial",
      "note": "単一継承+複数インターフェース。default メソッドで実装混入に近いことができる。",
      "code": "class C extends A implements IFoo, IBar {}\n// default メソッドは実装を持てるが状態は持てない"
    },
    "swift": {
      "status": "partial",
      "note": "単一継承+プロトコル拡張で実装を複数取り込める。",
      "code": "// protocol extension で実装を混入"
    },
    "dart": {
      "status": "partial",
      "note": "単一継承+mixin で実装を複数混入できる。",
      "code": "class C extends A with M1, M2 {}\n// mixin は実装を持てる"
    },
    "rust": {
      "status": "no",
      "note": "継承自体がない。trait の実装は多重にできるが親の実装を「継承」するものではない。",
      "code": "// 継承なし。trait 実装のみ"
    },
    "go": {
      "status": "no",
      "note": "継承がなく、埋め込み (embedding) は委譲であって継承ではない。",
      "code": "type C struct {\n    A  // 埋め込みは委譲であって継承ではない\n    B\n}"
    },
    "typescript": {
      "status": "partial",
      "note": "クラス継承は単一。interface の複数 extends は型の話で実装の継承ではない。",
      "code": "class C extends A implements IFoo, IBar {}\n// 実装の多重継承はなし"
    },
    "php": {
      "status": "partial",
      "note": "単一継承だが trait で実装を複数混入できる。",
      "code": "class C extends A {\n    use T1, T2;   // trait で実装を混入\n}"
    },
    "haskell": {
      "status": "no",
      "note": "クラス継承という概念がない。型クラスの多重実装は別物。",
      "code": "-- なし"
    },
    "fsharp": {
      "status": "partial",
      "note": ".NET なので C# と同じ。",
      "code": "// C# と同じ"
    },
    "ocaml": {
      "status": "yes",
      "note": "class は多重継承できる。",
      "code": "class c = object\n  inherit a\n  inherit b\nend"
    },
    "julia": {
      "status": "no",
      "note": "抽象型の継承は単一。多重ディスパッチがあるので設計思想が違う。",
      "code": "# 単一継承のみ"
    },
    "elixir": {
      "status": "no",
      "note": "継承という概念がない。",
      "code": "# なし"
    },
    "clojure": {
      "status": "no",
      "note": "継承という概念が薄い (マルチメソッドの階層はあるが別物)。",
      "code": ";; なし"
    },
    "moonbit": {
      "status": "no",
      "note": "継承がない。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "継承がない。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "継承はドキュメントに見当たらない。",
      "code": "// なし"
    },
    "nim": {
      "status": "partial",
      "note": "オブジェクト継承は単一。",
      "code": "# 単一継承のみ"
    },
    "idris": {
      "status": "no",
      "note": "継承がない。",
      "code": "-- なし"
    },
    "agda": {
      "status": "no",
      "note": "継承がない。",
      "code": "-- なし"
    },
    "lean": {
      "status": "no",
      "note": "継承がない。",
      "code": "-- なし"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    }
  }
});
EXPRESSIONS.push({
  "id": "inline-assembly",
  "title": "インラインアセンブリ",
  "subtitle": "関数の中に直接アセンブリを埋め込む",
  "description": "高級言語のコードの中に直接アセンブリを埋め込み、CPU の特殊命令 (SIMD・atomic・制御レジスタ等) や極限の最適化を行う仕組み。システム言語の証明みたいな機能で、OS・組み込み・暗号では実用上必要になる。C/C++ の asm、Rust の asm!、D の asm、Zig の asm が代表例。マネージド言語では SIMD 組込関数 (intrinsic) が代替になることが多い。",
  "entries": {
    "rust": {
      "status": "yes",
      "note": "core::arch::asm! マクロが安定化済み。オペランドの束縛が型付きで安全寄り。",
      "code": "use std::arch::asm;\nunsafe {\n    asm!(\"nop\");\n    // in/out レジスタの指定も構文的に書ける\n    asm!(\"mov {}, 5\", out(reg) x);\n}"
    },
    "cpp": {
      "status": "yes",
      "note": "GCC/Clang 系の拡張 asm と MSVC の __asm。長年の実績。",
      "code": "int x;\nasm volatile(\"mov $5, %0\" : \"=r\"(x));\n// GCC 拡張。MSVC は __asm ブロック"
    },
    "c": {
      "status": "yes",
      "note": "asm が事実上の標準。C23 では一部標準化の動きもある。",
      "code": "asm volatile(\"nop\");\n// GCC/Clang で広く使われる"
    },
    "dlang": {
      "status": "yes",
      "note": "asm ブロックが言語機能。",
      "code": "asm {\n    mov EAX, 5;\n    nop;\n}"
    },
    "zig": {
      "status": "yes",
      "note": "asm が言語に組込。",
      "code": "asm volatile (\"nop\");\n// オペランドの受け渡しも言語機能"
    },
    "nim": {
      "status": "yes",
      "note": "asm 文がある (C 経由で出力される)。",
      "code": "asm \"\"\"nop\n\"\"\"\n# C の asm に展開される"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "csharp": {
      "status": "no",
      "note": "なし。System.Runtime.Intrinsics で SIMD 組込関数は使えるがアセンブリは埋め込めない。",
      "code": "// Intrinsics まで"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "java": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "scala": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "swift": {
      "status": "no",
      "note": "なし。intrinsics も限られる。",
      "code": "// なし"
    },
    "go": {
      "status": "no",
      "note": "埋め込みはできないが、.s ファイルでアセンブリ関数を書いてリンクする公式のやり方がある (crypto 等で実際に使われる)。",
      "code": "// 関数全体をアセンブリファイルで書き、\n// Go から宣言して呼ぶ (埋め込みではない)"
    },
    "julia": {
      "status": "no",
      "note": "なし。LLVM レベルの intrinsic は ccall 経由で触れる程度。",
      "code": "# なし"
    },
    "typescript": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "python": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "ruby": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "haskell": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "elixir": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "clojure": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "dart": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "partial",
      "note": "外部関数として C のコードをリンクする仕組みはあるが、インラインアセンブリではない。",
      "code": "-- なし"
    }
  }
});

EXPRESSIONS.push({
  "id": "effect-injection",
  "title": "エフェクト・依存の注入",
  "subtitle": "関数が必要とする外部依存 (時計・FS等) を型に表し、テスト時に差し替える",
  "description": "関数が「どんな外界への依存 (時刻取得・ファイルシステム・乱数など) を必要とするか」を型シグネチャで表し、本番とテストで実装を差し替える (注入する) 仕組み。DI フレームワークでやる言語も多いが、それはオブジェクトの配線であって型システムの話ではない。Blood の needs/provide はこの依存を型と言語機能で直接表現する。Haskell や Scala では型クラスや Reader パターンで設計者が作り込むのが定石。",
  "entries": {
    "blood": {
      "status": "yes",
      "note": "言語の中核機能。関数は needs { Clock, FileSystem } のように必要なエフェクトを型で宣言し、呼び出し側は provide で実装を与える。テストでは偽の時計やインメモリFSを注入できる。宣言にない外界アクセスは書けない。",
      "code": "fn log_time() needs { Clock } {\n  let t = Clock.now();\n  ...\n}\n// テストでは provide で偽物を注入\nprovide { Clock = FakeClock } {\n  log_time();\n}"
    },
    "haskell": {
      "status": "partial",
      "note": "IO モナドが外界との境界で、Reader パターンや型クラスで依存を抽象化する設計は成熟しているが、「言語機能としての注入」ではなく設計パターン。",
      "code": "-- 型クラスで依存を抽象化\nclass MonadClock m where\n  now :: m Time\n-- テストでは別インスタンスを使う\n-- 言語機能ではなくパターン"
    },
    "scala": {
      "status": "partial",
      "note": "ZIO 環境や implicit による依存の受け渡しは成熟しているが、言語機能ではなくライブラリ/パターン。",
      "code": "// ZIO[R, E, A] の R が依存を表す型\n// 言語機能ではなくライブラリ"
    },
    "idris": {
      "status": "partial",
      "note": "型レベルで同様のことは可能だが、専用の注入機構はない。",
      "code": "-- パターンとしては可能"
    },
    "lean": {
      "status": "partial",
      "note": "同上。",
      "code": "-- パターンとしては可能"
    },
    "rust": {
      "status": "partial",
      "note": "トレイトオブジェクトやジェネリクスで依存を注入するのは定石だが、関数の型に依存一覧が現れるわけではない。",
      "code": "fn log_time(clock: &impl Clock) { ... }\n// 引数として渡すだけ。シグネチャに\n// 「依存一覧」は現れない"
    },
    "typescript": {
      "status": "no",
      "note": "なし。DI はフレームワーク頼み。",
      "code": "// なし"
    },
    "go": {
      "status": "partial",
      "note": "インターフェースを引数に取るのが定石で、型には依存が現れるが暗黙の外界アクセスを禁じる仕組みはない。",
      "code": "func LogTime(c Clock) { ... }\n// 引数渡し。依存の宣言強制ではない"
    },
    "csharp": {
      "status": "no",
      "note": "DI コンテナは言語機能ではない。",
      "code": "// なし"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "java": {
      "status": "no",
      "note": "DI フレームワーク頼み。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "swift": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "dart": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "julia": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "elixir": {
      "status": "partial",
      "note": "ビヘイビアとモジュール差し替えで似た設計はできるが型の話ではない。",
      "code": "# ビヘイビアでモックに差し替える文化はある"
    },
    "clojure": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "cpp": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ruby": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "python": {
      "status": "no",
      "note": "なし。monkeypatch の文化。",
      "code": "# なし"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "partial",
      "note": "functor でモジュール単位の依存注入は言語機能として書ける。",
      "code": "module Make(Clock : CLOCK) = struct\n  let log_time () = Clock.now ()\nend\n(* モジュールごと依存を差し替えられる *)"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});

EXPRESSIONS.push({
  "id": "property-testing",
  "title": "プロパティベーステスト",
  "subtitle": "「どんな入力でも成り立つ性質」を書くと乱数入力で自動検証される",
  "description": "テストを個別の入出力例ではなく「任意のリストを reverse 2回すると元に戻る」のような性質 (property) で書き、フレームワークが大量の乱数入力を生成して反例を探す手法。反例が見つかると自動で最小化 (シュリンク) されるのが重要な特徴。Haskell の QuickCheck が元祖で、Blood はなんと言語組込。普通の単体テストでは書けない「網羅的な検証」ができる。",
  "entries": {
    "blood": {
      "status": "yes",
      "note": "言語組込。property テストがビルトインで、反例のシュリンクも自動。公式のテスト機能の柱の1つ。",
      "code": "test \"reverse twice\" {\n  property(fn(xs) {\n    reverse(reverse(xs)) == xs\n  });\n}"
    },
    "haskell": {
      "status": "yes",
      "note": "元祖 QuickCheck。ライブラリだが言語文化の中核で、型クラスによる入力生成が強力。",
      "code": "import Test.QuickCheck\nprop_reverse xs =\n  reverse (reverse xs) == (xs :: [Int])\n-- quickCheck で100個の乱数入力を検証"
    },
    "python": {
      "status": "yes",
      "note": "Hypothesis が成熟していて広く使われる。",
      "code": "from hypothesis import given, strategies as st\n@given(st.lists(st.integers()))\ndef test_reverse(xs):\n    assert xs[::-1][::-1] == xs"
    },
    "typescript": {
      "status": "yes",
      "note": "fast-check が成熟している。",
      "code": "import fc from \"fast-check\";\nfc.assert(\n  fc.property(fc.array(fc.integer()), (xs) => {\n    expect([...xs].reverse().reverse()).toEqual(xs);\n  })\n);"
    },
    "rust": {
      "status": "yes",
      "note": "proptest/quickcheck クレートが実用レベル。",
      "code": "proptest! {\n    #[test]\n    fn reverse_twice(xs in prop::collection::vec(any::<i32>(), 0..100)) {\n        let mut ys = xs.clone();\n        ys.reverse(); ys.reverse();\n        prop_assert_eq!(xs, ys);\n    }\n}"
    },
    "scala": {
      "status": "yes",
      "note": "ScalaCheck が元祖の1つで成熟。",
      "code": "prop { (xs: List[Int]) =>\n  xs.reverse.reverse == xs\n}"
    },
    "csharp": {
      "status": "partial",
      "note": "ライブラリはあるが主流度は低い。",
      "code": "// FsCheck (F#系だが使える)"
    },
    "fsharp": {
      "status": "yes",
      "note": "FsCheck が本家に近い文化で成熟している。",
      "code": "let prop (xs: int list) =\n  List.rev (List.rev xs) = xs\nCheck.Quick prop"
    },
    "java": {
      "status": "partial",
      "note": "jqwik があるが主流度は低い。",
      "code": "// jqwik 等"
    },
    "kotlin": {
      "status": "partial",
      "note": "kotlinx 系や jqwik が使える。",
      "code": "// ライブラリ"
    },
    "swift": {
      "status": "partial",
      "note": "ライブラリはあるが主流ではない。",
      "code": "// ライブラリ"
    },
    "go": {
      "status": "yes",
      "note": "testing/quick はさらに、Go 1.18 以降はファジング (fuzzing) が公式の go test に組込まれた。性質の自動検証に近いことが公式機能でできる。",
      "code": "func FuzzReverse(f *testing.F) {\n    f.Fuzz(func(t *testing.T, s string) {\n        // 自動生成入力で実行される\n    })\n}"
    },
    "julia": {
      "status": "partial",
      "note": "ライブラリはあるが主流ではない。",
      "code": "# ライブラリ"
    },
    "cpp": {
      "status": "partial",
      "note": "ライブラリ (rapidcheck 等) はあるが主流でない。",
      "code": "// ライブラリ"
    },
    "dart": {
      "status": "no",
      "note": "成熟したものはない。",
      "code": "// なし"
    },
    "elixir": {
      "status": "yes",
      "note": "StreamData が成熟していて標準的に使われる。",
      "code": "property \"reverse twice\" do\n  check all xs <- list_of(integer()) do\n    assert xs |> Enum.reverse() |> Enum.reverse() == xs\n  end\nend"
    },
    "clojure": {
      "status": "yes",
      "note": "test.check が核心ライブラリの1つ。",
      "code": "(defspec reverse-twice\n  (prop/for-all [xs (gen/vector gen/int)]\n    (= xs (-> xs reverse reverse))))"
    },
    "ruby": {
      "status": "partial",
      "note": "ライブラリはあるが主流ではない。",
      "code": "# ライブラリ"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "moonbit": {
      "status": "partial",
      "note": "ドキュメントに言及が少なく未検証。",
      "code": "// 未検証"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "partial",
      "note": "ライブラリはあるが主流でない。",
      "code": "// ライブラリ"
    },
    "nim": {
      "status": "partial",
      "note": "ライブラリはある。",
      "code": "# ライブラリ"
    },
    "ocaml": {
      "status": "partial",
      "note": "QCheck がある。",
      "code": "(* QCheck *)"
    },
    "idris": {
      "status": "partial",
      "note": "依存型なので性質を型で書けるが、自動検証フレームワークは別物。",
      "code": "-- 証明で済ませる立場"
    },
    "agda": {
      "status": "no",
      "note": "証明で済ませる立場なので自動テストの発想は薄い。",
      "code": "-- なし"
    },
    "lean": {
      "status": "partial",
      "note": "plausible ライブラリがある。",
      "code": "-- plausible (ライブラリ)"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    }
  }
});

EXPRESSIONS.push({
  "id": "model-checking",
  "title": "モデルチェックの組込",
  "subtitle": "状態遷移の全パターンをコンピュータに網羅探索させてバグを潰す",
  "description": "システムの状態遷移を列挙・探索し、「どんな順序で操作しても不変条件が守られるか」を機械的に検証する手法。ランダムなテストと違い網羅的で、並行バグやプロトコルの抜け漏れを潰せる。専用ツール (TLA+ 等) が有名な領域で、汎用プログラミング言語に組み込まれている例はほぼない。",
  "entries": {
    "blood": {
      "status": "yes",
      "note": "言語組込で持つ稀有な例。状態機械のモデルを書き、不変条件 (invariant) を宣言すると遷移を探索して違反を見つける。公式テスト機能の柱の1つ。",
      "code": "model Counter {\n  state count: int;\n  step inc() { count += 1; }\n  invariant count >= 0;\n}\n// 全遷移を探索して不変条件を検査"
    },
    "csharp": {
      "status": "partial",
      "note": "Coyote (Microsoft 製) が並行プログラムのモデルチェックを提供するが外部ツール。",
      "code": "// Coyote (外部ツール)"
    },
    "java": {
      "status": "partial",
      "note": "JPF (Java Pathfinder) 等の研究ツールはある。",
      "code": "// 外部ツール"
    },
    "scala": {
      "status": "partial",
      "note": "TLA+ 連携等はあるが言語機能ではない。",
      "code": "// なしに近い"
    },
    "haskell": {
      "status": "partial",
      "note": "dejafu で並行プログラムの探索的テストができるがライブラリ。",
      "code": "-- dejafu (ライブラリ)"
    },
    "typescript": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "rust": {
      "status": "partial",
      "note": "loom クレートで並行コードの網羅的テストができるがライブラリ。",
      "code": "// loom: 共有状態の操作順を網羅探索"
    },
    "go": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "cpp": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "swift": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "kotlin": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "fsharp": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "python": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "ruby": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "julia": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "elixir": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "clojure": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "dart": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "partial",
      "note": "証明言語なのでモデル検査を形式的にやることはできるが、自動探索のモデルチェッカではない。",
      "code": "-- 手動の証明になる"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});

EXPRESSIONS.push({
  "id": "query-comprehension",
  "title": "クエリ式 (LINQ 風)",
  "subtitle": "SQL 風の宣言的な構文でコレクションを絞り込み・変形する",
  "description": "コレクションや DB に対して SQL 風の宣言的な構文で問い合わせを書ける機能。C# の LINQ クエリ式が代表例で、from/where/select が言語構文としてあり、同じ式がメモリ上のコレクションにも SQL データベースにも (式木で変換されて) 使えるのが本質。他言語ではメソッドチェーン (map/filter) で書くのが普通で、構文としてのクエリ式は持たない。",
  "entries": {
    "csharp": {
      "status": "yes",
      "note": "LINQ クエリ式が言語構文。メモリ内コレクションにも、Entity Framework 経由で SQL にも同じ構文が使える (式木で変換される)。",
      "code": "var q = from u in users\n        where u.Age > 20\n        orderby u.Name\n        select u.Name;\n// これが SQL 文に変換されることもある"
    },
    "fsharp": {
      "status": "yes",
      "note": "クエリ式 (computation expression の応用) がある。",
      "code": "let q = query {\n    for u in users do\n    where (u.Age > 20)\n    select u.Name\n}"
    },
    "scala": {
      "status": "partial",
      "note": "for内包はクエリ風に見えるがコレクション変換であり、SQL への変換はライブラリ (Slick 等) の領域。",
      "code": "for {\n  u <- users\n  if u.age > 20\n} yield u.name\n// SQL 変換はライブラリ"
    },
    "python": {
      "status": "partial",
      "note": "内包表記はクエリ風だがコレクション変換で、SQL 変換は ORM 頼み。",
      "code": "[u.name for u in users if u.age > 20]\n# SQL への変換はない"
    },
    "typescript": {
      "status": "no",
      "note": "メソッドチェーンで書く。クエリ構文はない。",
      "code": "users.filter(u => u.age > 20).map(u => u.name);\n// 構文ではなくメソッド"
    },
    "rust": {
      "status": "no",
      "note": "イテレータのメソッドチェーン。",
      "code": "users.iter().filter(|u| u.age > 20).map(|u| u.name)"
    },
    "go": {
      "status": "no",
      "note": "ループで書く。",
      "code": "for _, u := range users {\n    if u.Age > 20 { ... }\n}"
    },
    "java": {
      "status": "partial",
      "note": "Stream API は強力だがメソッドチェーンで、構文としてのクエリ式はない。",
      "code": "users.stream()\n     .filter(u -> u.age > 20)\n     .map(u -> u.name)\n// メソッドチェーン"
    },
    "kotlin": {
      "status": "partial",
      "note": "コレクション操作は強力だがクエリ構文ではない。",
      "code": "users.filter { it.age > 20 }.map { it.name }"
    },
    "swift": {
      "status": "no",
      "note": "メソッドチェーン。",
      "code": "users.filter { $0.age > 20 }.map { $0.name }"
    },
    "dart": {
      "status": "no",
      "note": "メソッドチェーン。",
      "code": "// なし"
    },
    "cpp": {
      "status": "partial",
      "note": "ranges でパイプライン風には書けるがクエリ構文ではない。",
      "code": "users | views::filter(...) | views::transform(...)"
    },
    "ruby": {
      "status": "no",
      "note": "ブロックチェーン。",
      "code": "# なし"
    },
    "php": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "clojure": {
      "status": "partial",
      "note": "シーケンス操作は強力で、core.logic 等のクエリもあるが LINQ 型ではない。",
      "code": ";; なしに近い"
    },
    "haskell": {
      "status": "partial",
      "note": "リスト内包表記はクエリ風だが SQL 変換はライブラリ領域。",
      "code": "[ name u | u <- users, age u > 20 ]\n-- 内包表記"
    },
    "julia": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "elixir": {
      "status": "yes",
      "note": "Ecto のクエリ構文が from/where/select で書け、マクロで SQL に変換される。言語組込ではないがマクロによる言語レベルの統合で実用上は LINQ に近い。",
      "code": "from u in User,\n  where: u.age > 20,\n  order_by: u.name,\n  select: u.name\n# これが SQL に変換される"
    },
    "c": {
      "status": "no",
      "note": "なし。",
      "code": "/* なし */"
    },
    "moonbit": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "zig": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "blood": {
      "status": "no",
      "note": "ドキュメントに記述なし。",
      "code": "// なし"
    },
    "dlang": {
      "status": "partial",
      "note": "UFCS でパイプライン風には書けるがクエリ構文ではない。",
      "code": "// UFCS チェーン"
    },
    "nim": {
      "status": "no",
      "note": "なし。",
      "code": "# なし"
    },
    "ocaml": {
      "status": "no",
      "note": "なし。",
      "code": ";; なし"
    },
    "idris": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "agda": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    },
    "lean": {
      "status": "no",
      "note": "なし。",
      "code": "// なし"
    }
  }
});
