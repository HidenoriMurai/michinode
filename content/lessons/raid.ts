import type { LessonSource } from "../source";

export const raid: LessonSource = {
  title: "ディスクを束ねて、壊れても平気にする",
  field: "システム構成要素",
  moves: "わざと壊す",
  frames: [
    {
      text: "ディスクはいつか壊れるので、何台かを束ねて使います。1つ目は、分けて書いて【速くする】やり方で、【RAID0】といいます。ただし、1台壊れると全部読めなくなります。",
      figure: {
        kind: "side",
        sides: [
          {
            title: "ディスク1",
            picture: {
              kind: "steps",
              steps: [["注文1"], ["注文3"]],
            },
          },
          {
            title: "ディスク2",
            picture: {
              kind: "steps",
              steps: [["注文2"], ["注文4"]],
            },
          },
        ],
      },
    },
    {
      text: "【RAID1】は、2台に同じものを書きます。1台壊れても、もう1台で読めます。その代わり、使える大きさは【半分】です。",
      figure: {
        kind: "side",
        sides: [
          {
            title: "ディスク1",
            picture: {
              kind: "steps",
              steps: [["注文1"], ["注文2"]],
            },
          },
          {
            title: "ディスク2",
            picture: {
              kind: "steps",
              steps: [["注文1"], ["注文2"]],
            },
          },
        ],
      },
    },
    {
      text: "【RAID5】は、その間をとります。データを分けて書き、さらに【検算用の値】を足します。「5 と 3、合計は 8」と書いておけば、5 が消えても 8 − 3 で戻せます。",
      figure: {
        kind: "big",
        text: "？ + 3 = 8",
        note: "消えた ？ は 5 だと分かる",
      },
    },
    {
      text: "本物は、足し算の代わりにXORを使います。検算用の値は1組なので、戻せるのは【1台まで】です。2台が同時に壊れたら、RAID5でも読めません。",
      figure: "movable",
    },
    {
      text: "忘れてはいけないのは、RAIDは【バックアップではない】ことです。間違えて消せば、束ねた全部から消えます。別の場所にも、写しを取っておきます。",
      figure: {
        kind: "table",
        head: ["起きたこと", "RAIDで助かるか"],
        rows: [
          ["ディスクの故障", "助かる"],
          ["消し間違い", "助からない"],
          ["ウイルス、火事", "助からない"],
        ],
        on: [0],
      },
    },
  ],
  summary: "0は速さ、1は写し、5は検算。故障には強いが、バックアップの代わりにはならない。",
  terms: ["RAID0（ストライピング）", "RAID1（ミラーリング）", "RAID5", "RAID6"],
};
