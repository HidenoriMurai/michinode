import { formatDate } from "../core/exams";
import styles from "./ExamsScreen.module.css";
import { useExams } from "./exams";
import { BackToOverview } from "./parts";
import parts from "./parts.module.css";

/** S8 試験日程 */
export function ExamsScreen() {
  const state = useExams();
  return (
    <div className={parts.page}>
      <BackToOverview />
      <h1 className={parts.heading}>試験日程</h1>
      {state === "failed" && (
        <p className={parts.wide}>日程を読み込めませんでした。つながったら、開き直してください。</p>
      )}
      {state !== null && state !== "failed" && (
        <>
          <p className={`${styles.checked} ${parts.wide}`}>
            {formatDate(state.checkedOn)}
            に確認。申し込む前に、IPAの公式ページで最新の日程を確かめてください。
          </p>
          {state.exams.map(({ name, page, about, availability, events }) => (
            <section key={name} className={parts.card}>
              <h2 className={styles.name}>{name}</h2>
              <p className={parts.sub}>{about}</p>
              {availability && <p className={styles.when}>{availability}</p>}
              <dl className={parts.rows}>
                {events.map(({ name: event, text, note }) => (
                  <div key={event} className={styles.event}>
                    <dt className={parts.sub}>{event}</dt>
                    <dd>
                      <b>{text}</b>
                      {note && <span className={parts.sub}>{note}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <a className={parts.link} href={page} target="_blank" rel="noreferrer">
                IPAの公式ページ
              </a>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
