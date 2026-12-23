export function slidePoster(dialog: HTMLDialogElement | null, n: number) {
  const slide = dialog?.querySelector<HTMLElement>(".poster-slide");
  if (slide && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const frame = slide.parentElement!;
    frame.querySelector(".poster-outgoing")?.remove();
    const outgoing = slide.cloneNode(true) as HTMLElement;
    outgoing.classList.add("poster-outgoing");
    outgoing.setAttribute("aria-hidden", "true");
    frame.append(outgoing);
    const timing = { duration: 280, easing: "cubic-bezier(.22,.72,.21,1)" };
    const offset = n * 7;
    const visible = { translate: "0% 0", opacity: 1 };
    const exit = outgoing.animate([visible, { translate: `${-offset}% 0`, opacity: 0 }], timing);
    exit.onfinish = () => outgoing.remove();
    slide.animate([{ translate: `${offset}% 0`, opacity: 0 }, visible], timing);
  }
}
