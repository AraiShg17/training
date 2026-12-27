import { ChevronDown, Search } from "lucide-react";
import { useId, useRef, useState } from "react";
import { MAX_NAME } from "../../../constants/workout";
import { normalize } from "../service";
import s from "./ExerciseField.module.css";

type Props = {
  id?: string;
  allowCreate?: boolean;
  names: string[];
  value: string;
  onChange: (name: string) => void;
};

export function ExerciseField({
  id,
  allowCreate,
  names,
  value,
  onChange,
}: Props) {
  const uid = useId();
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  // スクロール開始で pointercancel が届いても、指が離れるまで押下表示を保つ。
  function releasePen(event: React.PointerEvent<HTMLInputElement>) {
    if (event.pointerType === "pen") setPressed(null);
  }

  const [pressed, setPressed] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const term = normalize(query);
  const matches = names.filter((name) => name.includes(term));
  const canCreate = allowCreate && term && !names.includes(term);
  const candidate =
    canCreate || matches.includes(term)
      ? term
      : matches.length === 1
        ? matches[0]
        : "";

  function choose(name: string) {
    if (name !== value) onChange(name);
    panel.current?.hidePopover();
  }

  return (
    <div className={s["exercise-field"]}>
      <button
        type="button"
        id={id}
        className={s["exercise-field__control"]}
        aria-label={value ? "種目：" + value : "種目を選択"}
        aria-haspopup="dialog"
        popoverTarget={uid}
      >
        <span>{value || "種目を選択"}</span>
        <ChevronDown
          aria-hidden
          size={19}
          className={s["exercise-field__arrow"]}
        />
      </button>
      <div
        popover="auto"
        id={uid}
        ref={panel}
        role="dialog"
        aria-label="種目を選択"
        className={s["exercise-field__panel"]}
        onToggle={(e) => {
          if (e.newState === "closed") {
            setPressed(null);
            setQuery("");
          } else
            e.currentTarget
              .querySelector("input:checked")
              ?.scrollIntoView({ block: "nearest" });
        }}
      >
        <div className={s["exercise-field__search"]}>
          <Search aria-hidden size={18} />
          <input
            type="search"
            value={query}
            aria-label="種目を検索"
            className={s["exercise-field__input"]}
            maxLength={MAX_NAME}
            placeholder={allowCreate ? "検索・新規入力" : "検索"}
            onChange={(e) => {
              setQuery(e.target.value);
              if (list.current) list.current.scrollTop = 0;
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Escape") {
                e.preventDefault();
                panel.current?.hidePopover();
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (candidate) choose(candidate);
              }
            }}
          />
          {canCreate && (
            <button
              type="button"
              className={s["exercise-field__add"]}
              onClick={() => choose(term)}
            >
              追加
            </button>
          )}
        </div>
        <div
          className={s["exercise-field__list"]}
          ref={list}
          role="radiogroup"
          aria-label="登録済みの種目"
        >
          {matches.map((name) => (
            <label
              key={name}
              className={s["exercise-field__option"]}
              data-pressed={pressed === name || undefined}
            >
              <input
                className={s["exercise-field__radio"]}
                type="radio"
                name={uid}
                value={name}
                checked={name === value}
                onTouchStart={(event) => {
                  if (event.touches.length === 1) setPressed(name);
                }}
                onTouchEnd={() =>
                  setPressed((current) => (current === name ? null : current))
                }
                onTouchCancel={() => setPressed(null)}
                onPointerDown={(event) => {
                  if (event.isPrimary && event.pointerType === "pen")
                    setPressed(name);
                }}
                onPointerUp={releasePen}
                onPointerCancel={releasePen}
                onLostPointerCapture={releasePen}
                onChange={() => onChange(name)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    choose(name);
                  }
                }}
                onClick={() => panel.current?.hidePopover()}
              />
              {name}
            </label>
          ))}
          {!matches.length && !allowCreate && <p>該当する種目なし</p>}
        </div>
      </div>
    </div>
  );
}
