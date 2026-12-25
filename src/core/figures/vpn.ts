import { choose } from "../figure";

export default choose({
  goal: "支店から本社へ注文の一覧を送ります。通路のあり、なしで、途中の人に見えるものを見比べてください",
  label: "VPNの通路",
  choices: [
    {
      name: "通路なし",
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "nest",
            layers: [
              ["封筒　宛先は本社の注文サーバ", "見える"],
              ["注文の一覧", "見える"],
            ],
          },
          {
            kind: "facts",
            facts: [
              ["分かる宛先", "注文サーバ"],
              ["分かる中身", "注文の一覧", "on"],
            ],
          },
        ],
      },
      result: "暗号にしていないので、どのサーバに、何を送ったかが、途中の人に全部見えます。",
    },
    {
      name: "通路あり",
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "nest",
            layers: [
              ["外の封筒　宛先は本社のVPN装置", "見える"],
              ["封筒　宛先は本社の注文サーバ", "見えない"],
              ["注文の一覧", "見えない"],
            ],
            shut: 1,
          },
          {
            kind: "facts",
            facts: [
              ["分かる宛先", "VPN装置"],
              ["分かる中身", "なし", "on"],
            ],
          },
        ],
      },
      result:
        "元の封筒ごと暗号にしたので、中身も、本当の宛先も見えません。分かるのは、本社と通信したことだけです。",
    },
  ],
});
