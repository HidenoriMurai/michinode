import type { Picture } from "../../../core/picture";
import { each } from "../../each";
import { Sum, SwitchFace } from "../switches";
import { Chart } from "./Chart";
import { Cells, Pixels, Tiles } from "./cells";
import { Graph } from "./Graph";
import { Bars, Big, Cards, Facts, Nest, Program, Screen, Steps, Table } from "./lists";
import styles from "./PictureView.module.css";
import { Talk } from "./Talk";
import { Timeline } from "./Timeline";

/** 図の絵。種類ごとに、描く部品を選ぶ。 */
export function PictureView({ picture }: { picture: Picture }) {
  switch (picture.kind) {
    case "switches":
      return (
        <>
          <div className={styles.switches}>
            {each(picture.switches, ([caption, on]) => (
              <SwitchFace caption={caption} on={on} />
            ))}
          </div>
          {picture.sum && <Sum {...picture.sum} />}
        </>
      );
    case "sum":
      return <Sum {...picture} />;
    case "bars":
      return <Bars {...picture} />;
    case "steps":
      return <Steps {...picture} />;
    case "cards":
      return <Cards {...picture} />;
    case "talk":
      return <Talk {...picture} />;
    case "table":
      return <Table {...picture} />;
    case "nest":
      return <Nest {...picture} />;
    case "big":
      return <Big {...picture} />;
    case "cells":
      return <Cells {...picture} />;
    case "facts":
      return <Facts {...picture} />;
    case "program":
      return <Program {...picture} />;
    case "graph":
      return <Graph {...picture} />;
    case "chart":
      return <Chart {...picture} />;
    case "pixels":
      return <Pixels {...picture} />;
    case "tiles":
      return <Tiles {...picture} />;
    case "timeline":
      return <Timeline {...picture} />;
    case "screen":
      return <Screen {...picture} />;
    case "side":
      return (
        <div className={styles.side}>
          {each(picture.sides, ({ title, note, picture: inner }) => (
            <section>
              <h2>
                {title}
                {note && <small>{note}</small>}
              </h2>
              <PictureView picture={inner} />
            </section>
          ))}
        </div>
      );
    case "stack":
      return (
        <div className={styles.stack}>
          {each(picture.pictures, (inner) => (
            <div>
              <PictureView picture={inner} />
            </div>
          ))}
        </div>
      );
  }
}
