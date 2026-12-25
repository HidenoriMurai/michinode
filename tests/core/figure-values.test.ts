import { describe, expect, it } from "vitest";
import type { FigureModel } from "../../src/core/figure";
import avail from "../../src/core/figures/avail";
import bep from "../../src/core/figures/bep";
import bit from "../../src/core/figures/bit";
import cp from "../../src/core/figures/cp";
import ddos from "../../src/core/figures/ddos";
import dev from "../../src/core/figures/dev";
import dnsp from "../../src/core/figures/dnsp";
import evm from "../../src/core/figures/evm";
import float from "../../src/core/figures/float";
import gate from "../../src/core/figures/gate";
import hex from "../../src/core/figures/hex";
import mem from "../../src/core/figures/mem";
import ml from "../../src/core/figures/ml";
import neg from "../../src/core/figures/neg";
import parity from "../../src/core/figures/parity";
import people from "../../src/core/figures/people";
import prob from "../../src/core/figures/prob";
import pw from "../../src/core/figures/pw";
import queue from "../../src/core/figures/queue";
import rec from "../../src/core/figures/rec";
import sort from "../../src/core/figures/sort";
import speed from "../../src/core/figures/speed";
import sql from "../../src/core/figures/sql";
import sqli from "../../src/core/figures/sqli";
import state from "../../src/core/figures/state";
import stats from "../../src/core/figures/stats";
import stock from "../../src/core/figures/stock";
import subnet from "../../src/core/figures/subnet";
import tier from "../../src/core/figures/tier";

/*
 * 数を計算する図を、図のプログラムとは別に求めた値と照らす。
 * 期待値を、図の出力に合わせて変えない。
 */

/** 図を、画面と同じように、部品の名前で動かす。 */
function play<State>(model: FigureModel<State>) {
  let now = model.initial;
  const view = () => model.view(now);
  return {
    /** つまみを動かす */
    slide(value: number) {
      const slider = view().controls.find((control) => control.kind === "slider");
      if (!slider) throw new Error("つまみがありません");
      now = slider.to(value);
      return this;
    },
    /** 名前の付いたボタンやスイッチを、順に押す */
    push(...labels: string[]) {
      for (const label of labels) {
        const found = view()
          .controls.flatMap((control) => {
            if (control.kind === "switches") return [...control.switches];
            if (control.kind === "choices") return [...control.choices];
            if (control.kind === "buttons") return [...control.buttons];
            return control.kind === "press" ? [control] : [];
          })
          .find((control) => control.label === label);
        if (!found) throw new Error(`「${label}」がありません`);
        now = found.to;
      }
      return this;
    },
    write(value: string) {
      const text = view().controls.find((control) => control.kind === "text");
      if (!text) throw new Error("入力欄がありません");
      now = text.to(value);
      return this;
    },
    /** 1歩ずつの図を、最後まで進める */
    finish() {
      const walk = view().controls.find((control) => control.kind === "walk");
      if (!walk) throw new Error("1歩ずつの図ではありません");
      now = walk.to(walk.last);
      return this;
    },
    result: () => view().result,
    /** 絵に出ている文字と数 */
    shown: () => JSON.stringify(view().picture),
  };
}

describe("数の表し方", () => {
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const name = (weight: number) => `${weight}のスイッチ`;

  it("bit：8個のスイッチの全部の組み合わせで、0から255を1回ずつ表す", () => {
    const results = Array.from({ length: 256 }, (_, total) => {
      const on = weights.filter((weight) => total & weight);
      return play(bit)
        .push(...on.map(name))
        .shown();
    });
    results.forEach((shown, total) => {
      expect(shown).toContain(`"total":${total}}`);
    });
  });

  it("bit：押した結果を、前の数と比べて伝える", () => {
    const figure = play(bit);
    expect(figure.result()).toBe("全部「切」なので、数は0です。");
    expect(figure.push(name(4), name(1), name(8)).result()).toBe(
      "8のスイッチを入れたので、数は5から13に増えました。",
    );
    expect(
      play(bit)
        .push(...weights.map(name))
        .result(),
    ).toMatch(/いちばん大きい数です。$/);
    expect(play(bit).push(name(2), name(2)).result()).toBe(
      "2のスイッチを切ったので、数は2から0に減りました。全部「切」に戻りました。",
    );
  });

  it("hex：10110110は、B6", () => {
    expect(play(hex).result()).toContain("B6");
  });

  it("neg：0000の1つ前は1111で、−1。7の次は−8", () => {
    const [back, forward] = neg
      .view(neg.initial)
      .controls.flatMap((control) => (control.kind === "buttons" ? control.buttons : []))
      .map(({ label }) => label);
    expect(play(neg).push(String(back)).result()).toMatch(/1111は、−1と読みます/);
    const eight = play(neg).push(...Array(8).fill(String(forward)));
    expect(eight.result()).toMatch(/1000は、.*−8です/);
  });

  it("float：0.1を10回足しても、1にならない", () => {
    expect(play(float).finish().shown()).toContain("0.9999999999999999");
  });

  it("gate：2進数の足し算になる", () => {
    const labels = gate
      .view(gate.initial)
      .controls.flatMap((control) => (control.kind === "switches" ? control.switches : []))
      .map(({ label }) => label);
    expect(play(gate).shown()).toContain("0 ＋ 0 ＝ 0");
    expect(play(gate).push(String(labels[0])).shown()).toContain("1 ＋ 0 ＝ 1");
    expect(
      play(gate)
        .push(...labels)
        .shown(),
    ).toContain("1 ＋ 1 ＝ 10");
  });

  it("parity：1の数が偶数なら、送ったとおり", () => {
    expect(play(parity).result()).toMatch(/4個で偶数/);
  });
});

describe("手順と確率", () => {
  it("rec：11は、2進数で1011", () => {
    expect(play(rec).finish().result()).toContain((11).toString(2));
  });

  it("sort：1周すると、一番大きい5が右端に来る", () => {
    expect(play(sort).finish().shown()).toMatch(/"2".*"4".*"1".*"5"/);
    expect(play(sort).finish().result()).toContain("いちばん大きい5が右端");
  });

  it("stats：1人だけ高い買い物をすると、平均だけが動く", () => {
    const text = play(stats).slide(21_200).result();
    expect(text).toContain("5,000円");
    expect(text).toContain("中央値は1,000円のまま");
  });

  it("prob：1%のとき、本物9件に対して、間違いは99件", () => {
    // 1,000件のうち10件が本物で、9割を見つける。残り990件の1割を、間違えて知らせる。
    const figure = play(prob).slide(1);
    expect(figure.result()).toContain(`${9 + 99}件のうち、本当に不正なのは9件`);
  });

  it("ml：複雑にすると、練習は全部当たり、本番の外れが増える", () => {
    expect(play(ml).slide(2).result()).toContain("本番は全部当たりました");
    expect(play(ml).slide(4).result()).toContain("練習は全部当たったのに、本番では4つも外しました");
  });
});

describe("速さと台数", () => {
  it.each([
    [0, "60"],
    [50, "35"],
    [90, "15"],
    [100, "10"],
  ])("mem：%i%%が机の上で見つかると、平均は%s", (hit, average) => {
    expect(play(mem).slide(hit).result()).toContain(average);
  });

  it.each([
    [10, "100秒"],
    [20, "50秒"],
    [100, "10秒"],
  ])("speed：100Mバイトを%iMbpsの8割で送ると、%s", (mbps, seconds) => {
    expect(play(speed).slide(mbps).result()).toContain(`、${seconds}です`);
  });

  it.each([
    [24, "254台"],
    [26, "62台"],
    [30, "2台"],
  ])("subnet：/%iなら、使えるのは%s", (prefix, hosts) => {
    expect(play(subnet).slide(prefix).result()).toContain(`使えるのは${hosts}`);
  });

  it("avail：0.9を2台つなぐと、直列で0.81、並列で0.99", () => {
    const text = play(avail).slide(90).result();
    expect(text).toContain("直列では 0.81 ");
    expect(text).toContain("並列では 0.99 ");
  });

  it.each([
    [30, "1分"],
    [48, "4分"],
    [57, "19分"],
  ])("queue：1時間に60人をさばく所に%i人来ると、待ち時間は%s", (people, wait) => {
    expect(play(queue).slide(people).result()).toContain(`待ち時間は${wait}です`);
  });

  it("tier：混んでいる役だけを増やすと、待つ人が0になる", () => {
    const [one, split, added] = [0, 1, 2].map((at) => tier.view(at).result);
    expect(one).toContain("200人");
    expect(split).toContain("150人");
    expect(added).toContain("0人");
  });
});

describe("守りと攻撃", () => {
  it("pw：1人に10秒なら1時間に360人、10万倍の計算なら0人", () => {
    const broken = [0, 1, 2, 3].map((at) => JSON.stringify(pw.view(at).picture));
    expect(broken[0]).toContain("1,000人");
    expect(broken[1]).toContain("1,000人");
    expect(broken[2]).toContain('"360人"');
    expect(broken[3]).toContain('"0人"');
  });

  it("dnsp：番号が1つだけなら約153回、出口も変えると0回", () => {
    expect(dnsp.view(0).result).toContain("約153回");
    expect(JSON.stringify(dnsp.view(1).picture)).toContain('"0回"');
  });

  it("ddos：返事は、送った量の50倍", () => {
    expect(play(ddos).slide(10).result()).toBe(
      "攻撃者が送ったのは0.6MBだけですが、標的には50倍の30MBが届きました。",
    );
  });

  it("sqli：危ない文字で全員が出て、プレースホルダなら1人も出ない", () => {
    const attack = "' OR '1'='1";
    const open = play(sqli).write(attack);
    for (const name of ["佐藤", "鈴木", "田中"]) expect(open.shown()).toContain(name);
    const safe = play(sqli).write(attack).push("プレースホルダ").shown();
    for (const name of ["佐藤", "鈴木", "田中"]) expect(safe).not.toContain(name);
  });

  it("sql：WHERE、GROUP BY、HAVINGの順に効き、東京1,200と福岡が残る", () => {
    const figure = play(sql).finish();
    expect(figure.shown().replaceAll(",", "")).toContain("1200");
    expect(figure.result()).toContain("東京と福岡");
  });
});

describe("作ることと、お金", () => {
  it("dev：約束と答えが違うのは、100だけ", () => {
    const different = [95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105].filter((value) =>
      play(dev).slide(value).result().includes("違います"),
    );
    expect(different).toEqual([100]);
  });

  it("state：50円を2回入れたときだけ、買うボタンが効く", () => {
    const [coin, buy] = ["50円を入れる", "買うを押す"];
    expect(play(state).push(buy).result()).toContain("何も起きません");
    expect(play(state).push(coin, buy).result()).toContain("何も起きません");
    expect(play(state).push(coin, coin, buy).result()).toContain("ジュースが出て");
    expect(play(state).push(coin, coin, coin).result()).toContain("戻ってきました");
  });

  it("cp：全体は10日。遅れても延びないのは、Bだけ", () => {
    const results = [0, 1, 2, 3, 4, 5].map((at) => cp.view(at).result);
    expect(results[0]).toContain("全体は10日");
    expect(results.map((result) => /11日に延びました/.test(result))).toEqual([
      false,
      true,
      false,
      true,
      true,
      true,
    ]);
  });

  it.each([
    [2, 1],
    [3, 3],
    [10, 45],
  ])("people：%i人なら%i通り", (count, pairs) => {
    expect(play(people).slide(count).result()).toContain(`${pairs}通り`);
  });

  it("evm：SPIとCPIは、EVをPVとACで割った値", () => {
    const facts = [0, 1, 2, 3].map((at) => JSON.stringify(evm.view(at).picture));
    expect(facts[1]).toMatch(/"EV ÷ PV","0.8".*"EV ÷ AC","1"/);
    expect(facts[2]).toMatch(/"EV ÷ PV","1".*"EV ÷ AC","0.83"/);
    expect(facts[3]).toMatch(/"EV ÷ PV","0.8".*"EV ÷ AC","0.89"/);
  });

  it("bep：もうけがゼロになるのは、500個", () => {
    expect(play(bep).slide(500).result()).toContain("ちょうどゼロ");
    expect(play(bep).slide(450).result()).toContain("3万円の赤字");
    expect(play(bep).slide(550).result()).toContain("3万円の黒字");
  });

  it("stock：合計が一番小さいのは、200個ずつ（√(2×1200×2000÷120)）", () => {
    const lots = [50, 60, 80, 100, 120, 150, 200, 240, 300, 400, 600];
    const smallest = lots.filter((_, index) =>
      play(stock)
        .slide(index + 1)
        .result()
        .includes("一番小さく"),
    );
    expect(smallest).toEqual([Math.sqrt((2 * 1200 * 2000) / 120)]);
    expect(play(stock).slide(7).shown()).toContain("24,000円");
  });
});
