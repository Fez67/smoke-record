import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

type AnimatedNumberProps = {
  value: number;
  className?: string;
};

export function AnimatedNumber({ value, className = "" }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const previous = useRef(value);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!ref.current) return;
        const counter = { value: previous.current };
        gsap.to(counter, {
          value,
          duration: 0.32,
          ease: "power2.out",
          onUpdate: () => {
            if (ref.current) ref.current.textContent = `${Math.round(counter.value)}`;
          },
          onComplete: () => {
            previous.current = value;
          },
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (ref.current) ref.current.textContent = `${value}`;
        previous.current = value;
      });
      return () => mm.revert();
    },
    { dependencies: [value], revertOnUpdate: true },
  );

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
