
# ブラウザベースTODOリスト 仕様書

## 1. 基本方針

JavaScriptで作成し、ブラウザ上で動作するTODOリストアプリとする。
原則としてサーバー通信は行わず、初期実装ではブラウザ内保存を前提とする。

保守性・可読性を重視し、クリーンアーキテクチャとドメイン駆動設計の考え方を取り入れる。
ただし、初期実装では過剰な抽象化を避け、単純な構成から開始する。

層構造は以下とする。

* Domain層
* UseCase層
* Infrastructure層
* Presentation / GUI層

Domain層は他の層に依存してはならない。
特にGUI層、LocalStorage、IndexedDB、DOM APIに依存してはならない。

UseCase層はユーザー操作に対応するアプリケーション処理を担当する。
Domain層のロジックを利用するが、GUI表示や保存形式の詳細は持たない。

Infrastructure層はデータの保存、読み込み、パース、DTO変換、Domain Modelへの変換を担当する。

Presentation / GUI層は画面表示、ユーザー操作、ドラッグ&ドロップ、チェック操作、入力フォーム制御を担当する。
業務ルール、繰り返し判定、完了判定、進捗判定はGUI層に置かない。

開発規模が大きくなった場合にのみ、Repository Interface、Mapper、依存性注入を導入する。
初期実装では、必要最小限のRepository風モジュールとMapperでよい。

---

## 2. 主要概念

### 2.1 Task

タスクそのものを表す。
タスクは一意の `taskId` を持つ。

タスクには以下の種類を持たせる。

#### taskKind

* `singleAction`

  * チェックボックスで完了する単純なタスク。
  * 例：書類記入、様式1記入。

* `progress`

  * 進捗数を持つタスク。
  * 例：熱型確認、注射確認、処方確認。
  * 表示例：`熱型確認 3 / 20`
  * 分母はBasicInfoの値を参照する。

* `parent`

  * 子タスクの集合。
  * 原則として親タスク自体は直接チェックしない。
  * 子タスクの完了状態から親タスクの進捗・完了状態を算出する。

### 2.2 Recurrence

タスクがどの周期で発生するかを表す。
完了状態を直接リセットするのではなく、日付や週ごとの発生単位を別々に扱う。

#### recurrenceType

* `oneShot`

  * 一度だけ発生する。
  * 完了後は再発生しない。

* `daily`

  * 毎日発生する。
  * 完了状態は日付ごとに管理する。

* `weekly`

  * 毎週発生する。
  * 完了状態はISO週ごとに管理する。

* `weekdays`

  * 指定曜日に発生する。
  * 完了状態は発生日ごとに管理する。
  * 例：火曜・木曜のみ発生。

* `dateSpecific`

  * 指定日付にのみ発生する。
  * 例：2026-07-01のみ表示。

* `untilDate`

  * 開始日から指定日付まで毎日発生する。
  * 完了状態は日付ごとに管理する。

### 2.3 TaskOccurrence

実際にTODO画面へ表示される「その日・その週のタスク」を表す。

例：

* `熱型確認` というTaskがある。
* 2026-06-26に表示されるものは `2026-06-26 の熱型確認` というTaskOccurrenceとして扱う。

完了状態はTask本体ではなくTaskOccurrence単位で保存する。

#### completionKeyの例

* daily: `taskId + date`
* weekdays: `taskId + date`
* weekly: `taskId + isoWeek`
* oneShot: `taskId`
* dateSpecific: `taskId + date`
* untilDate: `taskId + date`

これにより、「完了しても翌日には未完了になる」という動作を、状態の破壊的リセットではなく自然に実現する。

### 2.4 TaskTiming

曜日と時間帯を持つ表示枠を表す。

例：

* 火曜日外来前
* 火曜日外来
* 水曜日昼
* 金曜日居残り

TaskTimingは「いつ、どのタスク群を表示するか」を決める。
TaskTiming自体はタスクの繰り返し周期を決めない。

### 2.5 TaskAssignment

TaskTimingにTaskを割り当てる中間データ。

1つのTaskTimingに同じTaskを重複登録してはならない。
同じTaskを複数のTaskTimingに登録することは可能。

TaskAssignmentは表示順を持つ。

#### 制約

* `taskTimingId + taskId` は一意。
* 同一TaskTiming内では `sortOrder` に従って表示する。
* ドラッグ&ドロップによる並び替え後、`sortOrder` を保存する。

同じTaskが複数のTaskTimingに表示される場合でも、同じcompletionKeyを持つTaskOccurrenceであれば完了状態は共有する。

---

## 3. 基本情報

基本情報画面で、当日の業務量に関係する値を入力・編集できる。

### BasicInfo

* `patientCount`

  * 患者数。

* `infusionPatientCount`

  * 点滴患者数。

初期仕様では以下の2項目を持つ。


進捗タスクはBasicInfoの値を分母として参照できる。

例：

* 熱型確認：分母 `patientCount`
* 注射確認：分母 `infusionPatientCount`
* 処方確認：分母 `patientCount`

BasicInfoは日付ごとに保存する。
翌日には新しいBasicInfoを入力できる。

---

## 4. 画面構成

### 4.1 TODO画面

起動画面とする。

システム時刻を取得し、現在の曜日・時刻に一致するTaskTimingを初期表示する。

表示内容：

* 現在の日付
* 曜日
* 表示中のTaskTiming名
* 未完了タスク一覧
* 完了タスク一覧

画面デザイン：

* 白背景
* 黒文字
* ノートのような外観
* タスクは優先度順、つまりTaskAssignmentの `sortOrder` 順に表示する。
* 未完了タスクは上半分に表示する。
* 完了タスクは下半分の完了欄に移動する。
* 完了タスクはグレー文字で表示する。

操作：

* singleActionタスクはチェックボックスで完了・未完了を切り替える。
* progressタスクは進捗数を増減できる。
* progressタスクは進捗数が分母以上になったら完了扱いにする。
* parentタスクは子タスクの状態から進捗・完了状態を算出する。
* ボタンまたはスワイプで翌日・前日を表示できる。
* PC操作も考慮し、スワイプだけでなく「前へ」「次へ」ボタンを必ず用意する。

現在時刻に一致するTaskTimingが存在しない場合：

1. 同日の次のTaskTimingがあれば、それを表示する。
2. 同日に次のTaskTimingがなければ、次の勤務日の最初のTaskTimingを表示する。
3. 該当するTaskTimingが存在しない場合は「表示対象のタスクタイミングがありません」と表示する。

同一曜日で時間帯が重複するTaskTimingは原則作成不可とする。
ただし既存データに重複が存在した場合は、開始時刻が早いものを優先して表示する。

---

### 4.2 タスク作成・編集画面

タスクを作成・編集する画面。

構成：

* タスク作成ボックス
* 作成済みタスク一覧
* タスクタイミング一覧
* 選択中タスクタイミングのタスク表

#### タスク作成ボックス

入力項目：

* タスク名
* taskKind

  * `singleAction`
  * `progress`
  * `parent`
* recurrenceType

  * `oneShot`
  * `daily`
  * `weekly`
  * `weekdays`
  * `dateSpecific`
  * `untilDate`
* 曜日指定

  * recurrenceTypeが `weekdays` の場合のみ使用。
* 指定日付

  * recurrenceTypeが `dateSpecific` または `untilDate` の場合に使用。
* 分母参照

  * taskKindが `progress` の場合のみ使用。
  * 候補：

    * `patientCount`
    * `infusionPatientCount`
    * 固定値
* 親タスク指定

  * taskKindが `parent` の場合、子タスクを登録できる。

バリデーション：

* タスク名は空欄不可。
* taskIdは作成時に自動生成し、以後変更不可。
* taskKindは作成後も編集可能だが、既存の完了状態との整合性に注意する。
* progressタスクは分母参照を必須とする。
* weekdaysタスクは1つ以上の曜日を必須とする。
* dateSpecificタスクは日付を必須とする。
* untilDateタスクは終了日を必須とする。

---

### 4.3 作成済みタスク一覧

作成済みタスクを一覧表示する。

表示項目：

* タスク名
* taskKind
* recurrenceType
* 有効 / 無効
* 編集ボタン
* 削除ボタン

削除について：

* 初期実装では物理削除ではなく、無効化を基本とする。
* 無効化されたタスクはTODO画面には表示しない。
* 過去の完了履歴は保持する。

---

### 4.4 タスクタイミング一覧

TaskTimingの一覧を表示する。

表示項目：

* タスクタイミング名
* 曜日
* 開始時刻
* 終了時刻
* 編集ボタン
* 削除ボタン

操作：

* 新規追加
* 編集
* 削除
* 選択

制約：

* タスクタイミング名は空欄不可。
* 曜日は必須。
* 開始時刻は終了時刻より前であること。
* 同一曜日内で時間帯が重複するTaskTimingは作成不可。
* 既存TaskTimingを削除する場合、そのTaskTimingに紐づくTaskAssignmentも削除する。

---

### 4.5 タスクタイミング表

選択中のTaskTimingに紐づくタスク一覧を表示する。

この画面ではチェックボックスは不要。
TODO画面とは異なり、編集専用画面とする。

操作：

* 作成済みタスク一覧からドラッグ&ドロップで追加できる。
* 同じTaskTimingに同じTaskは重複追加できない。
* タスクの順番を並び替えできる。
* 並び替え後の順番は保存する。
* ドラッグ&ドロップが使いにくい環境のために、上下移動ボタンも用意する。

---

## 5. 初期タスク

初回起動時に、以下のタスクを作成する。
既に初期データが存在する場合は重複作成しない。

| タスク名         | taskKind     | recurrenceType | 分母               |
| ------------ | ------------ | -------------- | -------------------- |
| 熱型確認         | progress     | daily          | patientCount         |
| 重症者確認         | progress     | daily        | severepatientCount   |
| 注射確認         | progress     | daily          | infusionPatientCount |
| 処方確認         | progress     | daily          | patientCount         |
| 外来予習         | progress     | daily          | 任意         　　　　 |
| 書類記入         | singleAction | daily          | なし                  |
| インシデント決裁  | singleAction | weekly         | なし                  |
| 様式1記入        | singleAction | weekly         | なし                  |
| IC記録確認       | singleAction | weekday         | なし                  |

---

## 6. 初期タスクタイミング

初回起動時に、以下のTaskTimingを作成する。
既に初期データが存在する場合は重複作成しない。

| タイミング名      | 曜日  |    開始 |    終了 |
| ----------- | --- | ----: | ----: |
| 火曜日外来前      | 火曜日 | 06:30 | 09:00 |
| 火曜日外来       | 火曜日 | 09:00 | 12:30 |
| 火曜日外来後      | 火曜日 | 12:30 | 13:10 |
| 火曜日内視鏡間     | 火曜日 | 13:10 | 16:00 |
| 火曜日内視鏡後     | 火曜日 | 16:00 | 18:00 |
| 水曜日内視鏡前     | 水曜日 | 06:30 | 09:00 |
| 水曜日内視鏡中     | 水曜日 | 09:00 | 11:40 |
| 水曜日昼        　 | 水曜日 | 11:40 | 13:30 |
| カンファ往診合間   | 水曜日 | 13:30 | 15:00 |
| 往診・カンファ後   | 水曜日 | 15:00 | 18:00 |
| 木曜日外来前       | 木曜日 | 06:30 | 09:00 |
| 木曜日外来        | 木曜日 | 09:00 | 12:30 |
| 木曜日外来後      | 木曜日 | 12:30 | 16:00 |
| 木曜日帰宅前      | 木曜日 | 16:00 | 18:00 |
| 金曜日内視鏡前     | 金曜日 | 06:30 | 09:00 |
| 金曜日内視鏡中     | 金曜日 | 09:00 | 11:40 |
| 金曜日昼        | 金曜日 | 11:40 | 13:30 |
| 金曜日内視鏡間     | 金曜日 | 13:30 | 16:00 |
| 金曜日居残り      | 金曜日 | 16:00 | 20:00 |


---

## 7. 保存仕様

初期実装ではLocalStorageを使用してよい。
ただし、保存処理はInfrastructure層に閉じ込める。

Domain層とUseCase層はLocalStorageを直接参照してはならない。

保存対象：

* Task一覧
* TaskTiming一覧
* TaskAssignment一覧
* BasicInfo
* TaskOccurrenceの完了状態
* progressタスクの進捗状態

LocalStorageの保存キー例：

* `todoApp.tasks`
* `todoApp.taskTimings`
* `todoApp.taskAssignments`
* `todoApp.basicInfoByDate`
* `todoApp.completionStates`
* `todoApp.progressStates`

将来的にIndexedDBへ移行できるよう、保存処理はRepository風のモジュールに分離する。

---

## 8. 完了状態・進捗状態

### singleAction

チェックしたら完了。
再度クリックすると未完了に戻せる。

### progress

進捗数を持つ。
進捗数は0以上、分母以下とする。
分母は参照値(患者数など)かあるいは､任意

例：

* 患者数20人
* 熱型確認 3 / 20

進捗数が分母以上になったら完了扱い。
進捗数が分母未満なら未完了扱い。

分母が0の場合：

* 表示は `0 / 0`
* 自動的に完了扱いとしてよい。
* ただし、画面上では「対象なし」と表示する。

### parent

子タスクの完了状態から算出する。

* 子タスクがすべて完了：親タスクも完了扱い。
* 一部完了：進行中。
* すべて未完了：未完了。

親タスクは原則として直接チェックしない。
初期実装では、親タスク機能は最低限の表示に留めてもよい。

---

## 9. 表示対象タスクの決定ルール

TODO画面では、以下の条件を満たすタスクを表示する。

1. 表示中のTaskTimingにTaskAssignmentされている。
2. Taskが有効である。
3. 表示中の日付に対して、そのTaskのrecurrenceTypeが発生条件を満たしている。

表示順はTaskAssignmentの `sortOrder` に従う。

完了済みタスクは未完了一覧から除外し、完了欄に表示する。
完了欄内でも元の `sortOrder` を維持する。

---

## 10. 日付・時刻の扱い

タイムゾーンはブラウザのローカルタイムゾーンを使用する。

日付キーは `YYYY-MM-DD` 形式とする。
週キーはISO週形式、例：`2026-W26` とする。

時刻は24時間表記の `HH:mm` とする。

TaskTimingの時間帯判定は以下とする。

* 開始時刻以上
* 終了時刻未満

例：

* 09:00〜12:30 のTaskTimingは、09:00を含み、12:30は含まない。

---

## 11. 初期表示ロジック

アプリ起動時：

1. 現在日時を取得する。
2. 現在曜日と現在時刻に一致するTaskTimingを探す。
3. 一致するTaskTimingがあれば表示する。
4. 一致しない場合は、同日の次のTaskTimingを表示する。
5. 同日に次のTaskTimingがない場合は、次の勤務日の最初のTaskTimingを表示する。
6. 該当するTaskTimingが存在しない場合は空画面を表示する。

ユーザーが手動で日付やTaskTimingを変更した場合は、その選択を画面上に反映する。
ただし、次回起動時は再び現在日時から初期表示を決定する。

---

## 12. データ初期化

初回起動時に初期タスクと初期TaskTimingを作成する。

初期化は冪等性を持たせる。
つまり、再読み込みや再起動で同じ初期データが重複作成されてはならない。

判定方法：

* `initializedVersion` を保存する。
* 初期化済みであれば再作成しない。
* 将来的に初期データを追加する場合は `initializedVersion` を上げる。

---

## 13. 個人情報・患者情報の扱い

このTODOアプリでは患者名、ID、生年月日、病名などの個人情報は扱わない。
保存するのは患者数や点滴患者数など、個人を特定しない集計値のみとする。

初期実装ではクラウド同期を行わない。
外部通信も行わない。

---

## 14. 推奨ファイル構成

初期実装では以下の程度の単純な構成でよい。

```text
src/
  domain/
    Task.js
    TaskTiming.js
    TaskAssignment.js
    BasicInfo.js
    RecurrenceService.js
    CompletionService.js

  usecases/
    GetTodoViewUseCase.js
    CreateTaskUseCase.js
    UpdateTaskUseCase.js
    CreateTaskTimingUseCase.js
    AssignTaskToTimingUseCase.js
    UpdateCompletionUseCase.js
    UpdateProgressUseCase.js

  infrastructure/
    LocalStorageTaskRepository.js
    LocalStorageTaskTimingRepository.js
    LocalStorageAssignmentRepository.js
    LocalStorageStateRepository.js
    LocalStorageBasicInfoRepository.js
    mappers.js

  presentation/
    app.js
    TodoView.js
    TaskEditorView.js
    BasicInfoView.js
    viewModels.js

  main.js
```

JavaScriptで実装するが、JSDocで型情報を補うことが望ましい。
TypeScript化は初期実装では必須ではない。

---

## 15. 実装上の禁止事項

* GUI層に業務ロジックを書かない。
* Domain層からDOM APIを呼ばない。
* Domain層からLocalStorageを呼ばない。
* タスクの繰り返し判定を画面側で直接書かない。
* 完了状態をTask本体に直接持たせない。
* 毎日タスクを翌日にするために、既存の完了状態を破壊的にリセットしない。
* 同一TaskTimingに同じTaskを重複登録しない。
* 患者名や個人情報を保存しない。

---

## 16. 初期実装で優先する範囲

最初の実装では以下を優先する。

1. 初期タスク作成
2. 初期TaskTiming作成
3. TODO画面の現在時刻による自動表示
4. singleActionタスクのチェック完了
5. progressタスクの進捗入力
6. 完了欄への移動
7. TaskTimingへのTask割り当て
8. TaskTiming内の並び替え保存
9. BasicInfoの日付別保存

親タスク機能は後回しでもよい。
ただし、将来追加できるようにtaskKindには `parent` を残す。

---

## 17. 受け入れ条件

以下を満たせば初期実装完了とする。

* ブラウザで起動できる。
* 初回起動時に初期タスクと初期TaskTimingが作成される。
* 再読み込みしても初期データが重複しない。
* 現在曜日・現在時刻に応じて適切なTaskTimingが表示される。
* タスクはTaskAssignmentの順番で表示される。
* singleActionタスクをチェックすると完了欄に移動する。
* 完了タスクはグレー文字で表示される。
* progressタスクは `現在数 / 分母` で表示される。
* progressタスクは分母に達すると完了扱いになる。
* 毎日タスクは翌日には未完了のTaskOccurrenceとして表示される。
* 毎週タスクは翌週には未完了のTaskOccurrenceとして表示される。
* 同じTaskTimingに同じTaskを重複登録できない。
* 同じTaskを複数TaskTimingに登録できる。
* 同じcompletionKeyを持つTaskOccurrenceは完了状態を共有する。
* BasicInfoは日付ごとに保存される。
* 患者名などの個人情報を保存しない。

