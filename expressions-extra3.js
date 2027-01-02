// 追加の表現行 (第3弾): Lyren 追加を機に、安全性まわりで既存行に無かった軸を追加。
// 構造化並行・データ競合の静的防止・アリーナ確保の3行。

EXPRESSIONS.push({
  "id": "structured-concurrency",
  "title": "構造化並行 (Structured Concurrency)",
  "subtitle": "子タスクが親スコープを生き延びられないか。キャンセルが伝播するか",
  "description": "並行タスクを必ずスコープに所属させ、スコープを抜けるときに子が全て終了 (またはキャンセル) されることを保証する設計。タスクの取りこぼし・リーク・ゾンビ化を構造的に防ぐ。Go の goroutine は spawn しっぱなしで親子関係を持たない (非構造化) のに対し、Kotlin の coroutineScope や Swift のタスクグループは構造化が言語の中心設計。失敗時のキャンセル伝播とリソース解放が一体になるのが本質で、単に「スレッドを join できる」こととは違う。",
  "entries": {
    "kotlin": {
      "status": "yes",
      "note": "構造化並行を言語級で普及させた代表例。coroutineScope を抜けるまで子コルーチンは完了せず、親のキャンセルは子に伝播する。Job の親子階層がコルーチン設計の中心。",
      "code": "coroutineScope {\n  launch { fetchA() }   // このスコープの子\n  launch { fetchB() }\n}  // ここに来る時点で両方完了している\n// 親がキャンセルされると子にも伝播する"
    },
    "swift": {
      "status": "yes",
      "note": "タスクグループと async let が構造化。withTaskGroup のスコープ内で子タスクは完結し、async let はスコープ脱出で暗黙に await+キャンセルされる。 unstructured な Task {} は明示的に使い分ける設計。",
      "code": "try await withThrowingTaskGroup(of: Int.self) { group in\n  for url in urls {\n    group.addTask { try await fetch(url) }\n  }\n  for try await result in group { print(result) }\n}  // スコープを抜ければ子は全て終了"
    },
    "java": {
      "status": "yes",
      "note": "StructuredTaskScope (JDK 21 でプレビュー、以降 孵化を経て 25 で確定) が公式の構造化並行API。try-with-resources でスコープを閉じると子タスクは完了かキャンセル済みになる。Project Loom の設計の柱。",
      "code": "try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {\n  var user = scope.fork(() -> fetchUser());\n  var order = scope.fork(() -> fetchOrder());\n  scope.join().throwIfFailed();\n  // この時点で両方完了。失敗時は他方もキャンセル\n}"
    },
    "elixir": {
      "status": "yes",
      "note": "BEAM のプロセスリンクとスーパーバイザーツリーは構造化並行の最古の実装の一つ。子プロセスは親と運命を共有し、Task.async/await はタイムアウトと監視が一体。異常終了は自動で伝播・再起動される。",
      "code": "tasks = Enum.map(urls, &Task.async(fn -> fetch(&1) end))\nresults = Enum.map(tasks, &Task.await/1)\n# プロセスはリンクされ、死は孤立しない。\n# スーパーバイザが子の生死を管理する"
    },
    "lyren": {
      "status": "yes",
      "note": "spawn/scope/join/race が構造化で、キャンセレーションの意味論 (いつ・何が片付くか) まで仕様で厳密に定義されている。linear duty を抱えたタスクはキャンセル時でも資源を必ず片付ける保証つき。",
      "code": "// scope 内で spawn した子はスコープを生き延びられない\n// race は負けた側をキャンセルし、獲得済みの資源は逆順で解放される"
    },
    "scala": {
      "status": "partial",
      "note": "cats-effect / ZIO の Fiber が構造化 (スコープを抜けるとファイバは完了 or 中断) だが、ライブラリレベルの仕組み。生の Future は非構造化で取りこぼせる。",
      "code": "ZIO.scoped {\n  for {\n    f1 <- fetchA.fork\n    f2 <- fetchB.fork\n    r1 <- f1.join\n  } yield r1\n}  // スコープ脱出でファイバは確実に終了する"
    },
    "ocaml": {
      "status": "partial",
      "note": "OCaml 5 のエフェクトベース並行ライブラリ Eio が Switch による構造化を採用 (子は switch を生き延びられない)。ただし言語ではなくライブラリの設計で、古い Lwt 系は非構造化。",
      "code": "Switch.run @@ fun sw ->\nFiber.fork ~sw (fun () -> fetch_a ());\nFiber.fork ~sw (fun () -> fetch_b ());\n(* Switch.run を抜ける時点で子は全て完了 *)"
    },
    "haskell": {
      "status": "partial",
      "note": "async ライブラリの race/concurrently/withAsync は構造化の形をしている (スコープを抜けると子はキャンセル) が、 forkIO でいつでも非構造化に逃げられる。言語の保証ではない。",
      "code": "withAsync (fetchA) $ \\a ->\nwithAsync (fetchB) $ \\b -> do\n  ra <- wait a\n  rb <- wait b\n  pure (ra, rb)\n-- ブロックを抜ければ子はキャンセルされる"
    },
    "rust": {
      "status": "partial",
      "note": "std::thread::scope (1.63〜) でスレッドは構造化されたが、非同期の tokio には言語レベルの構造化がなく tokio::spawn は 'static で親から独立する。moro やキャンセル設計の議論は活発だが未解決。select! 時の drop-cancellation が実質的な代替。",
      "code": "std::thread::scope(|s| {\n  s.spawn(|| work_a());  // スコープ内\n  s.spawn(|| work_b());\n});  // ここで全スレッド join 済み\n\n// tokio::spawn は 'static を要求しスコープを持てない"
    },
    "python": {
      "status": "partial",
      "note": "asyncio.TaskGroup (3.11〜) と Trio の nursery が構造化だが、従来の create_task はファイア&フォーゲットで野放しタスクが作れる。ライブラリ文化として後付けで、混入が起きやすい。",
      "code": "async with asyncio.TaskGroup() as tg:\n  t1 = tg.create_task(fetch_a())\n  t2 = tg.create_task(fetch_b())\n# ブロックを抜ければ全タスク完了。\n# 例外時は他のタスクもキャンセルされる"
    },
    "ruby": {
      "status": "partial",
      "note": "Async gem (socketry/async) はタスクがツリーを形成し親は子の完了を待つ構造化設計。ただし言語機能ではなくライブラリ。Thread は完全に非構造化。",
      "code": "Sync do\n  internet = Async::Internet.new\n  %w[a b].map do |site|\n    Async { internet.get(site) }  # 親タスクの子\n  end\nend  # 外側のブロックで全子タスクを待つ"
    },
    "cpp": {
      "status": "partial",
      "note": "C++26 の std::execution (sender/receiver) は構造化並行を設計の中核に据えたが、実装と普及はこれから。従来の std::thread/future は完全に非構造化。",
      "code": "// C++26 std::execution:\n// sender は必ず接続されてから起動し、\n// ワークは実行スコープに紐づく設計"
    },
    "clojure": {
      "status": "partial",
      "note": "core.async の go ブロックは独立に浮く。missionary 等のライブラリは構造化タスクを提供するが主流ではない。",
      "code": ";; core.async は非構造化:\n(go (fetch-a))  ;; 浮いたタスク\n;; missionary は構造化だがライブラリ文化"
    },
    "csharp": {
      "status": "partial",
      "note": "Task は await を忘れても警告される程度で親子関係はない。Task.WhenAll は join するだけでスコープの保証はない。取りこぼしタスクは普通に書ける。",
      "code": "// await なしで呼べてしまう (警告は出るが動く):\nFetchAsync();   // 浮いたタスク\nawait Task.WhenAll(a, b);  // join はできるが構造ではない"
    },
    "typescript": {
      "status": "no",
      "note": "Promise は浮動する。親の終了で子を止める仕組みはなく、AbortSignal の伝播は手動。Effect-TS 等のライブラリは構造化を実現するが言語にはない。",
      "code": "async function parent() {\n  fetchA();  // 浮く。parent が終わっても走り続ける\n  await fetchB();\n}\n// 言語レベルのスコープはない"
    },
    "dart": {
      "status": "no",
      "note": "Future は非構造化で unawaited な Future は浮く。Isolate 間の親子管理もない。cancel すら統一的でない。",
      "code": "void parent() async {\n  unawaited(fetchA());  // 明示的に浮かせることができる\n  await fetchB();\n}"
    },
    "julia": {
      "status": "no",
      "note": "Task は spawn しっぱなしで親子関係がない。errmonitor で例外の飲み込みを防ぐ程度。構造化はライブラリの実験段階。",
      "code": "@spawn fetch_a()   # 浮いたタスク\n# 親の終了と子の生死は無関係"
    },
    "php": {
      "status": "no",
      "note": "リクエスト=プロセスのモデルで並行タスク自体がほぼない。Fiber はあるが構造化の仕組みはない。",
      "code": "// リクエスト終了で全て破棄されるモデル\n// (これはこれで寿命管理としては原始的に構造化されている)"
    },
    "go": {
      "status": "no",
      "note": "goroutine は親子関係を持たず spawn しっぱなし。親が終わっても子は生き続け、main が終わると全部問答無用で殺される。errgroup はパターンであって言語の保証ではない。この非構造化がリークとゾンビgoroutine の温床。",
      "code": "go worker()   // 浮く。誰の子でもない\n// errgroup はライブラリの慣習であって、\n// 取りこぼしをコンパイラは検査できない"
    },
    "zig": {
      "status": "no",
      "note": "std.Thread で spawn する素朴な形。構造化の言語仕組みはなく、join/detach は呼び出し側の責任。",
      "code": "const t = try std.Thread.spawn(.{}, work, .{});\n// join を忘れてもコンパイラは何も言わない"
    },
    "c": {
      "status": "no",
      "note": "pthread は完全に非構造化。",
      "code": "// pthread_create で浮く"
    },
    "fsharp": {
      "status": "no",
      "note": "async ワークフローは子を張れるが、Async.Start で浮かせられ、親子関係の強制はない。",
      "code": "Async.Start(work)   // 浮いたタスク"
    },
    "nim": {
      "status": "no",
      "note": "spawn は threadpool に投げる形で構造化ではない。",
      "code": "spawn worker()  # 浮く"
    },
    "dlang": {
      "status": "no",
      "note": "std.concurrency の spawn は独立プロセス相当で構造化ではない。",
      "code": "spawn(&worker);  // 浮く"
    },
    "moonbit": {
      "status": "partial",
      "note": "Wasm 中心で本格的な並行モデル自体が発展途上。構造化の明確な情報はない。",
      "code": "// 並行モデル自体が発展途上"
    },
    "idris": {
      "status": "no",
      "note": "研究言語で本格並行の仕組みは薄い。",
      "code": "// 該当機能なし"
    },
    "agda": {
      "status": "no",
      "note": "証明支援系で並行実行は扱わない。",
      "code": "// 該当機能なし"
    },
    "lean": {
      "status": "no",
      "note": "Task/future はあるが親子関係の強制はない。",
      "code": "-- 浮いたタスクを書ける"
    },
    "blood": {
      "status": "partial",
      "note": "pre-alpha で並行の仕組み自体がこれから。公開情報では未確認。",
      "code": "// 未確認"
    }
  }
});

EXPRESSIONS.push({
  "id": "data-race-safety",
  "title": "データ競合の静的防止",
  "subtitle": "共有メモリの競合をコンパイル時に排除できるか",
  "description": "複数スレッドが同じメモリを同時に触り、少なくとも一方が書き込む競合 (data race) を、実行してみるまでもなくコンパイル時に防げるか。Rust の Send/Sync による所有権ルールが代表例で、Swift 6 の strict concurrency もコンパイルエラーにする。Go は -race 検出器があるが動的検査 (実行時にたまたま遭遇した競合しか見つからない) で、静的防止ではない。Elixir/Dart 系は「メモリを共有しない」ことで構造的に競合を消す方向。C/C++ では競合は未定義動作 (UB) で、最も危険な領域。",
  "entries": {
    "rust": {
      "status": "yes",
      "note": "言語の看板機能。&mut の一意性と Send/Sync マーカーで、共有可変状態の競合はコンパイルエラーになる。「fearless concurrency」の売り。unsafe 内部では破れるが、境界が明示される。",
      "code": "let mut v = vec![1, 2];\nstd::thread::spawn(|| v.push(3));\nv.push(4);  // コンパイルエラー: 所有権は移動済み\n\n// Rc<T> は Send でないのでスレッドに渡せない (コンパイルエラー)"
    },
    "lyren": {
      "status": "yes",
      "note": "所有権+排他借用 mut が型システムにあり、send/sync はキャプチャと呼び出し規約から導出される。メモリモデル (happens-before) が仕様化され、競合は型で弾かれる設計。",
      "code": "// mut 借用は1つだけ、ref は読み取り専用\n// send/sync はキャプチャから導出され、\n// 競合しうる移動はコンパイル時に拒否される"
    },
    "swift": {
      "status": "yes",
      "note": "Swift 6 の strict concurrency で Sendable 検査が強制になり、アクター隔離違反はコンパイルエラー。Swift 5 モードでは警告止まりだが、6 言語モードでは完全な静的保証。",
      "code": "actor Counter {\n  var n = 0\n  func inc() { n += 1 }  // アクター内は隔離される\n}\n// Sendable でない値をタスク間で渡すとコンパイルエラー (Swift 6)"
    },
    "elixir": {
      "status": "yes",
      "note": "プロセス間でメモリを共有しないので競合が構造的に存在しない。データは immutable で、プロセス間コピー。並行バグはメッセージの順序問題に限定される。",
      "code": "# プロセスはヒープを共有しない\n# 状態の変更はメッセージでしか起きない\nsend(pid, {:inc})\n# 同じメモリを2プロセスが書くことは物理的にない"
    },
    "dart": {
      "status": "yes",
      "note": "Isolate はメモリを共有せずメッセージパッシングのみ。単一 Isolate 内はイベントループで直列化されるので、共有可変の競合は発生しない。",
      "code": "// Isolate.spawn で別 isolate を起こすが、\n// ヒープは分離されていて参照は渡せない\n// 送れるのはコピー可能なメッセージだけ"
    },
    "ocaml": {
      "status": "partial",
      "note": "OCaml 5 で shared memory parallelism が入ったが、メモリモデルが強く競合しても UB にはならない (読み出し破壊がない)。ただし競合そのものは書ける。Atomics モジュールで明示する文化。",
      "code": "(* Domain.spawn で並列化できるが、\n   参照セルへの競合書き込みはエラーにならない。\n   ただし破壊的な読み出し (torn read) は起きない *)"
    },
    "haskell": {
      "status": "partial",
      "note": "純粋な部分は競合しようがないが、IORef/STRef は共有されうる。MVar/STM で管理する文化で、競合の静的排除まではしない。型で pure と IO は分かれるのが救い。",
      "code": "-- 純粋な計算は競合しない (書き込みが存在しない)\n-- IORef は atomicModifyIORef で操作する文化\n-- ただし生の readIORef/writeIORef の競合は止められない"
    },
    "clojure": {
      "status": "partial",
      "note": "永続データ構造と atom/ref/agent の管理された参照で競合は起きにくいが、JVM の素の配列や Java 相互運用では普通に競合できる。防止ではなく文化。",
      "code": "(def counter (atom 0))\n(swap! counter inc)  ;; atom は CAS で安全\n;; ただし Java の素のオブジェクトは素のまま危険"
    },
    "typescript": {
      "status": "partial",
      "note": "シングルスレッドのイベントループなので通常は競合しないが、SharedArrayBuffer + Web Worker を使うと素の共有メモリ競合が書ける。防止する言語機能はない。",
      "code": "// 通常のコードは1スレッドなので競合しない\n// SharedArrayBuffer を使うと競合が書ける:\n// Atomics を忘れたアクセスは普通の競合になる"
    },
    "python": {
      "status": "partial",
      "note": "GIL がバイトコード単位の切り替えを守るだけで、複数操作にまたがる競合は普通に起きる。3.13〜の free-threaded ビルドでは GIL すらない。Lock は手動。",
      "code": "counter += 1  # GIL があっても LOAD/STORE の間で競合しうる\n# 3.13 の free-threaded ではより顕在化\n# Lock を取るのはプログラマの責任"
    },
    "ruby": {
      "status": "partial",
      "note": "GVL があるが Python と同様に複数操作の競合は起きる。Ractor は共有を制限する方向だが、オブジェクトの深い共有まで完全には防げない。",
      "code": "# GVL はあっても counter += 1 は競合しうる\n# Ractor はメッセージパッシング方向だが制約が複雑"
    },
    "php": {
      "status": "partial",
      "note": "リクエストごとにメモリが分離される shared-nothing モデルなので、Web 用途では競合しない。ただし並列処理自体がほぼないため「防止できる」のではなく「問題が存在しない」に近い。",
      "code": "// リクエスト間でメモリを共有しない\n// (並行して書く機会がない)"
    },
    "go": {
      "status": "no",
      "note": "goroutine は素の共有メモリで、競合はコンパイル時に何も言われない。-race 検出器は動的検査で、実行パスで遭遇した競合しか見つけられない。channel 文化はあるが強制ではない。",
      "code": "go func() { x++ }()\ngo func() { x++ }()  // コンパイルは通る。実行時に壊れる\n// go test -race は動的検査 (通ったパスしか見ない)"
    },
    "java": {
      "status": "no",
      "note": "synchronized/volatile/lock は全て手動。忘れてもコンパイルは通り、競合は起きる。JMM は規則を定義するが防止はしない。",
      "code": "class Counter {\n  int n;  // synchronized を忘れてもコンパイルは通る\n  void inc() { n++; }\n}"
    },
    "csharp": {
      "status": "no",
      "note": "lock/volatile/Interlocked は手動。防止する言語機能はない。",
      "code": "int n;\nvoid Inc() => n++;  // 競合する。コンパイラは黙っている"
    },
    "kotlin": {
      "status": "no",
      "note": "JVM の共有メモリモデルそのままで、同期は手動。コルーチンは構造化されているがメモリ共有の安全性は別問題。",
      "code": "// 共有の var は普通に競合する\n// synchronized は手動"
    },
    "scala": {
      "status": "no",
      "note": "JVM と同じ。immutable 文化とアクター/Fiber のエコシステムはあるが、言語は競合を止めない。",
      "code": "// var を共有すれば普通に競合する"
    },
    "fsharp": {
      "status": "no",
      "note": ".NET の共有メモリそのまま。immutable デフォルトは助けになるが防止ではない。",
      "code": "// mutable な値を共有すれば競合する"
    },
    "cpp": {
      "status": "no",
      "note": "競合は未定義動作。最適化がUBを前提にするため症状は最悪で、しかもコンパイラは何も言わない。mutex/atomic は手動。sanitize は動的。",
      "code": "std::thread a([&]{ x++; });\nstd::thread b([&]{ x++; });  // UB。コンパイルは通る"
    },
    "c": {
      "status": "no",
      "note": "同じく競合は UB で防止機能はない。",
      "code": "// pthread で共有して競合。UB"
    },
    "zig": {
      "status": "no",
      "note": "安全性は他領域に注力しているが、データ競合の静的防止はない。",
      "code": "// 共有可変は普通に書ける"
    },
    "julia": {
      "status": "no",
      "note": "マルチスレッドは共有メモリで、競合は普通に起きる。Atomic 型はあるが強制ではない。",
      "code": "Threads.@threads for i in 1:100\n  x += 1   # 競合する\nend"
    },
    "dlang": {
      "status": "partial",
      "note": "shared 型修飾子があり、共有される値は型で区別される。ただし運用は中途半端で、完全な防止には至っていない。",
      "code": "shared int x;  // 共有は型に現れる\n// ただし完全な防止ではない"
    },
    "nim": {
      "status": "partial",
      "note": "スレッド間で共有する値には制約があり、deepCopy や isolate の仕組みで所有権を移す方向。ただし強制力は Rust ほどではない。",
      "code": "# 共有は制限されるが完全な保証ではない"
    },
    "moonbit": {
      "status": "partial",
      "note": "Wasm 単一スレッドが主戦場で共有メモリの並行が薄く、競合の問題自体が小さい。静的防止の明確な情報はない。",
      "code": "// 実行モデル上、競合の機会が少ない"
    },
    "idris": {
      "status": "partial",
      "note": "純粋関数型なので値は immutable。並行の共有可変状態自体が薄い。",
      "code": "-- 可変共有状態を持ちにくい"
    },
    "agda": {
      "status": "partial",
      "note": "同様に純粋で、並行実行は扱わない。",
      "code": "-- 並行は範囲外"
    },
    "lean": {
      "status": "partial",
      "note": "純粋関数型で参照は基本 immutable。Task は共有できるが競合の静的防止という枠組みはない。",
      "code": "-- 大部分は immutable なので競合しにくい"
    },
    "blood": {
      "status": "partial",
      "note": "所有権モデル (1 writer / 多数 reader をコンパイル時に検査) は競合防止に資するが、スレッド並行の仕組み自体がまだなく評価できない。",
      "code": "// 所有権検査はある。並行はこれから"
    }
  }
});

EXPRESSIONS.push({
  "id": "arena-allocation",
  "title": "アリーナ / リージョン確保",
  "subtitle": "まとめて作ってまとめて捨てるメモリ管理ができるか",
  "description": "関連するオブジェクト群をひとまとめの領域 (アリーナ) に確保し、用が済んだら個別ではなく領域ごと一括で解放する手法。個別の malloc/free や GC トレースを避けられるので、パーサ・リクエスト処理・フレーム単位のゲームループのような「寿命が揃った仕事」で圧倒的に速く、解放漏れも構造的に起きない。Zig は標準ライブラリに ArenaAllocator があり言語文化の中心。Lyren はリージョン (生存期間) を型に持ち、アリーナの容量を事前に見積もる仕組みまで仕様化されている。GC 言語ではそもそも解放のタイミングを制御できないことが多い。",
  "entries": {
    "zig": {
      "status": "yes",
      "note": "std.heap.ArenaAllocator が標準ライブラリにあり、Zig のメモリ管理文化の中心。Allocator を明示的に渡す設計なのでアリーナ化は自然。子アリーナや fixed buffer 版もある。",
      "code": "var arena = std.heap.ArenaAllocator.init(std.heap.page_allocator);\ndefer arena.deinit();  // ここで全て一括解放\nconst alloc = arena.allocator();\nconst s = try alloc.alloc(u8, 1024);  // 個別 free は不要"
    },
    "lyren": {
      "status": "yes",
      "note": "リージョンが型に現れ (`ref {r} t`)、アリーナは配置 (placement) 仕様の中核。容量を事前に見積もり、quota で上限を設け、oom は fail として型に出る。アリーナをファーストクラスで設計している言語は珍しい。",
      "code": "// reserve : ref {r} p -> layout -> result (reservation {r}) oom\n// アリーナの容量は事前に見積もれる\n// リージョンを抜ければ中身はまとめて解放される"
    },
    "cpp": {
      "status": "partial",
      "note": "C++17 の std::pmr::monotonic_buffer_resource が標準で、上流リソースから伸びる一括解放型のアリーナ。ただしコンテナに allocator を渡す必要があり文化としては浸透していない。カスタムアリーナはゲーム業界では昔からの定番。",
      "code": "std::pmr::monotonic_buffer_resource arena;\nstd::pmr::vector<int> v{&arena};\nv.push_back(1);\n// arena のデストラクタで全て一括解放"
    },
    "c": {
      "status": "partial",
      "note": "言語機能はないが、arena は自分で100行程度で書けるので昔からの定番技法 (ゲーム・コンパイラ)。ただし型の支援はゼロで、解放後の使用は自己責任。",
      "code": "// 自前で bump allocator を書く文化:\nvoid* arena_alloc(Arena* a, size_t n) {\n  void* p = a->cur; a->cur += n; return p;\n}\n// 使い終わったら cur を巻き戻すだけ"
    },
    "rust": {
      "status": "partial",
      "note": "bumpalo や typed-arena クレートが充実していて実用レベル。ただし標準ライブラリにはなく、借用をアリーナの寿命に紐付ける設計はライフタイムと相性がよい一方で書き味はやや重い。rustc 自身は内部でアリーナを使っている。",
      "code": "use bumpalo::Bump;\nlet arena = Bump::new();\nlet x = arena.alloc(42);\n// arena を drop すれば全て一括解放"
    },
    "dlang": {
      "status": "partial",
      "note": "std.experimental.allocator に Region 系のアロケータがある (GC とは別に使える)。ただし experimental のままで、文化としての浸透は限定的。",
      "code": "auto region = Region!()(1024);\nauto arr = region.makeArray!int(100);\n// dispose で一括解放"
    },
    "java": {
      "status": "partial",
      "note": "JDK 22〜 の FFM API に Arena があり、オフヒープ (ネイティブ) メモリをスコープつきで一括管理できる。ただしヒープ上の普通のオブジェクトには使えず、GC の世界とは別物。",
      "code": "try (Arena arena = Arena.ofConfined()) {\n  MemorySegment seg = arena.allocate(1024);\n}  // スコープを抜けると一括解放\n// ただしネイティブメモリ専用"
    },
    "nim": {
      "status": "partial",
      "note": "ARC/ORC の参照カウントが主体だが、カスタムアロケータを仕込む余地はある。アリーナ文化というほどではない。",
      "code": "# 標準でアリーナという文化はない"
    },
    "go": {
      "status": "no",
      "note": "GC 言語で制御できない。実験的な arena 機能 (GOEXPERIMENT=arena) が Go 1.20/1.21 に入ったが、API 設計が難しく 1.22 で取り下げられた経緯がある。「やろうとしたが合わなかった」事例として有名。",
      "code": "// arena 実験は撤回済み。\n// GC に任せるのが文化"
    },
    "elixir": {
      "status": "partial",
      "note": "プロセスごとの独立ヒープがアリーナに近い性質を持つ: プロセスが死ねばヒープごと一括で回収され、個別の解放も GC トレースも要らない。短命プロセスに仕事を分ける設計は実質アリーナ活用法。",
      "code": "# プロセスのヒープは独立\n# プロセス終了 = ヒープごと一括回収\n# リクエスト=1プロセスの設計は実質アリーナ"
    },
    "php": {
      "status": "partial",
      "note": "リクエスト終了時に全メモリが破棄されるモデルは、リクエストを1つの暗黙アリーナとみなせる。「細かい解放を考えなくてよい」が PHP の生産性の秘密の一つ。ただし明示的な制御はできない。",
      "code": "// リクエストが終われば全て解放される\n// (言語が強制するアリーナのようなもの)"
    },
    "haskell": {
      "status": "no",
      "note": "GC 言語で、領域管理はランタイムの内部事情。Compact regions という仕組みはあるが用途は限定的。",
      "code": "-- GC に任せる"
    },
    "csharp": {
      "status": "no",
      "note": "GC 言語。ArrayPool はプーリングであってアリーナではない (個別に返却が必要)。",
      "code": "// GC に任せる"
    },
    "kotlin": {
      "status": "no",
      "note": "JVM の GC 任せ。",
      "code": "// GC に任せる"
    },
    "scala": {
      "status": "no",
      "note": "JVM の GC 任せ。",
      "code": "// GC に任せる"
    },
    "fsharp": {
      "status": "no",
      "note": ".NET の GC 任せ。",
      "code": "// GC に任せる"
    },
    "clojure": {
      "status": "no",
      "note": "JVM の GC 任せ。",
      "code": "// GC に任せる"
    },
    "typescript": {
      "status": "no",
      "note": "GC 言語で制御不可。",
      "code": "// GC に任せる"
    },
    "python": {
      "status": "no",
      "note": "CPython 内部では pymalloc がアリーナを使っているが、ユーザーからは見えず制御もできない。",
      "code": "# 内部では使っているがユーザーは触れない"
    },
    "ruby": {
      "status": "no",
      "note": "GC 言語。",
      "code": "# GC に任せる"
    },
    "dart": {
      "status": "no",
      "note": "GC 言語。",
      "code": "// GC に任せる"
    },
    "julia": {
      "status": "no",
      "note": "GC 言語。Bumper.jl 等の実験はあるが文化ではない。",
      "code": "# GC に任せる"
    },
    "swift": {
      "status": "no",
      "note": "ARC が主体で、アリーナの言語仕組みはない。",
      "code": "// ARC。個別解放の自動化であって領域管理ではない"
    },
    "ocaml": {
      "status": "no",
      "note": "GC 言語 (minor heap の bump 式確保は内部的には近いが、ユーザー制御ではない)。",
      "code": "(* GC に任せる *)"
    },
    "moonbit": {
      "status": "no",
      "note": "GC 言語。",
      "code": "// GC に任せる"
    },
    "idris": {
      "status": "no",
      "note": "GC/参照カウント任せ。",
      "code": "-- 該当機能なし"
    },
    "agda": {
      "status": "no",
      "note": "同様。",
      "code": "-- 該当機能なし"
    },
    "lean": {
      "status": "no",
      "note": "参照カウントベースでアリーナの仕組みはない。",
      "code": "-- RC ベース"
    },
    "blood": {
      "status": "partial",
      "note": "所有権ベースで確定的破棄はあるが、アリーナの言語仕組みは公開情報で未確認。",
      "code": "// 未確認"
    }
  }
});
