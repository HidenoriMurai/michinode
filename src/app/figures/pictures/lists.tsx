import type { Picture } from "../../../core/picture";
import { each } from "../../each";
import styles from "./lists.module.css";

type Of<Kind extends Picture["kind"]> = Extract<Picture, { kind: Kind }>;

export function Bars({ bars, max }: Of<"bars">) {
  const longest = max ?? Math.max(...bars.map(([, value]) => value), 1);
  return (
    <ul className={styles.bars}>
      {each(bars, ([label, value, text, tone]) => (
        <li data-tone={tone}>
          <span>{label}</span>
          <b>{text}</b>
          <span className={styles.track}>
            <span
              className={styles.fill}
              style={{ width: `${Math.min(value / longest, 1) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps, now, loops }: Of<"steps">) {
  return (
    <div>
      <ol className={styles.steps}>
        {each(steps, ([title, note], index) => (
          <li data-now={index === now} aria-current={index === now ? "step" : undefined}>
            <b>{title}</b>
            {note && <span>{note}</span>}
          </li>
        ))}
      </ol>
      {loops && <p className={styles.loop}>最初に戻って、くり返す</p>}
    </div>
  );
}

export function Cards({ cards }: Of<"cards">) {
  return (
    <ul className={styles.cards} data-count={cards.length}>
      {each(cards, ([title, note, tone]) => (
        <li data-tone={tone}>
          <b>{title}</b>
          {note && <span>{note}</span>}
        </li>
      ))}
    </ul>
  );
}

/** これより短い言葉は、マスの途中で折らない */
const SHORT = 6;

export function Table({ caption, head, rows, on = [], off = [] }: Of<"table">) {
  return (
    <table className={styles.table}>
      {caption && <caption>{caption}</caption>}
      <thead>
        <tr>
          {each(head, (text) => (
            <th scope="col">{text}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {each(rows, (row, index) => (
          <tr data-tone={on.includes(index) ? "on" : off.includes(index) ? "off" : undefined}>
            {each(row, (text) => (
              <td data-short={text.length <= SHORT || undefined}>{text}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Nest({ layers, shut = layers.length }: Omit<Of<"nest">, "kind">) {
  const [outer, ...inner] = layers;
  if (!outer) return null;
  const [text, tag] = outer;
  return (
    <div className={styles.nest} data-shut={shut <= 0}>
      <p>
        {text}
        {tag && <span className={styles.tag}>{tag}</span>}
      </p>
      <Nest layers={inner} shut={shut - 1} />
    </div>
  );
}

export function Big({ text, note }: Of<"big">) {
  return (
    <p className={styles.big}>
      <b>{text}</b>
      {note && <span>{note}</span>}
    </p>
  );
}

export function Facts({ facts }: Pick<Of<"facts">, "facts">) {
  return (
    <dl className={styles.facts}>
      {each(facts, ([name, value, tone]) => (
        <div data-tone={tone}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Program({ lines, now, facts = [] }: Of<"program">) {
  return (
    <>
      <ol className={styles.program}>
        {each(lines, (line, index) => (
          <li data-now={index === now} aria-current={index === now ? "step" : undefined}>
            <code>{line}</code>
          </li>
        ))}
      </ol>
      {facts.length > 0 && <Facts facts={facts} />}
    </>
  );
}

export function Screen({ title, lines }: Of<"screen">) {
  return (
    <section className={styles.screen}>
      <p className={styles.title}>{title}</p>
      {each(lines, ([text, tone]) => (
        <p data-tone={tone}>{text}</p>
      ))}
    </section>
  );
}
