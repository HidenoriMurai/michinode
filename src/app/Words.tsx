import { useDeferredValue, useState } from "react";
import { LESSONS } from "../../content";
import { collectWords, searchWords } from "../core/words";
import { ChapterIcon } from "./icons";
import { LessonLink } from "./parts";
import parts from "./parts.module.css";
import { useStayOnVersion } from "./update";
import styles from "./Words.module.css";

const WORDS = collectWords(LESSONS);

/** S3 言葉 */
export function Words() {
  const [query, setQuery] = useState("");
  useStayOnVersion(query !== "");
  // 文字を入れるほうを先に反映し、一覧は後から追いつかせる。
  const found = searchWords(WORDS, useDeferredValue(query));
  return (
    <div className={parts.page}>
      <h1 className={parts.heading}>言葉</h1>
      <input
        className={`${styles.search} ${parts.wide}`}
        type="search"
        aria-label="言葉を検索"
        placeholder="例：DNS、ポート番号"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
      <p className={`${styles.count} ${parts.wide}`} role="status">
        {found.length > 0 ? `${found.length}語` : "この言葉の説明は、まだ入っていません"}
      </p>
      {found.length > 0 && (
        <div className={`${parts.card} ${parts.wide}`}>
          <div className={parts.rows}>
            {found.map(({ name, description, lessons }) => (
              <details key={name} className={styles.word}>
                <summary>{name}</summary>
                <p>{description}</p>
                <p className={parts.sub}>出てくる話</p>
                {lessons.map((lesson) => (
                  <LessonLink key={lesson.id} className={parts.row} lesson={lesson}>
                    <span className={parts.icon}>
                      <ChapterIcon chapter={lesson.chapter} />
                    </span>
                    <b>{lesson.title}</b>
                  </LessonLink>
                ))}
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
