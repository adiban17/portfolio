type Props = {
  /** "ink" for light cards, "paper" for ink and blue cards. */
  tone?: "ink" | "paper";
  className?: string;
};

const tones = {
  ink: "bg-ink text-paper",
  paper: "bg-paper text-ink",
};

/**
 * The round expand icon in the bottom-right corner of a project card.
 * Put `group` on the card: the icon grows to 1.18 when the card is hovered.
 */
export function ExpandIcon({ tone = "ink", className = "" }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-[46px] place-items-center rounded-full transition-transform duration-250 group-hover:scale-[1.18] ${tones[tone]} ${className}`.trim()}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M11.5 3H17V8.5M17 3L11 9M8.5 17H3V11.5M3 17L9 11" />
      </svg>
    </span>
  );
}
