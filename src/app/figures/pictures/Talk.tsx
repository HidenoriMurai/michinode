import type { Picture, Say } from "../../../core/picture";
import { each } from "../../each";
import styles from "./Talk.module.css";

/** 途中でなくなるものは、矢印を途中で止める。 */
const LOST = 0.62;

function describe(who: readonly string[], [from, to, , how]: Say): string {
  if (from === to) return `${who[from]}：`;
  const way = `${who[from]}から${who[to]}へ：`;
  return how === "lost" ? `${way}途中でなくなる：` : way;
}

/** やり取り。上から順に、だれからだれへ何が送られるかを並べる。 */
export function Talk({ who, says, now }: Extract<Picture, { kind: "talk" }>) {
  const last = who.length - 1;
  const place = (person: number) => (person / last) * 100;
  const align = (person: number) => (person === 0 ? "start" : person === last ? "end" : "middle");

  return (
    <div className={styles.talk}>
      <p className={styles.who} aria-hidden="true">
        {each(who, (name, person) => (
          <b data-align={align(person)}>{name}</b>
        ))}
      </p>
      <ol>
        {each(says, (say, index) => {
          const [from, to, text, how] = say;
          const left = place(Math.min(from, to));
          const width = place(Math.max(from, to)) - left;
          return (
            <li
              data-how={how}
              data-faint={now !== undefined && (index < now[0] || index >= now[1])}
              data-self={from === to}
              data-align={from === to ? align(from) : left >= 50 ? "end" : "start"}
            >
              <span className={styles.spoken}>{describe(who, say)}</span>
              <span className={styles.text}>{text}</span>
              {from !== to && (
                <span
                  className={styles.arrow}
                  data-way={to > from ? "right" : "left"}
                  style={{
                    marginLeft: `${how === "lost" && to < from ? left + width * (1 - LOST) : left}%`,
                    width: `${how === "lost" ? width * LOST : width}%`,
                  }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
