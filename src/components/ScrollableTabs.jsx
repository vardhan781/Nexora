import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const navButtonClass = `
  group shrink-0
  h-8 w-8
  flex items-center justify-center
  rounded-full
  bg-card
  border border-border
  text-muted-foreground
  shadow-xs
  transition-colors duration-150 ease-out
  hover:bg-secondary
  hover:text-foreground
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
  active:scale-95
  cursor-pointer
`;

export const ScrollableTabs = ({
  tabs = [],
  activeTab,
  onChange,
  className = "",
}) => {
  const scrollRef = useRef(null);
  const tabRefs = useRef({});

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const container = scrollRef.current;

    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;

    setCanScrollLeft(scrollLeft > 1);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  const scrollTabs = (direction) => {
    const container = scrollRef.current;

    if (!container) return;

    container.scrollBy({
      left: direction === "left" ? -220 : 220,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return;

    updateScrollButtons();

    const resizeObserver = new ResizeObserver(updateScrollButtons);

    resizeObserver.observe(container);

    if (container.firstElementChild) {
      resizeObserver.observe(container.firstElementChild);
    }

    return () => resizeObserver.disconnect();
  }, [tabs, updateScrollButtons]);

  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return;

    container.addEventListener("scroll", updateScrollButtons);

    return () => {
      container.removeEventListener("scroll", updateScrollButtons);
    };
  }, [updateScrollButtons]);

  useEffect(() => {
    const activeElement = tabRefs.current[activeTab];

    if (activeElement) {
      activeElement.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  }, [activeTab]);

  return (
    <div className={`flex items-center gap-1.5 min-w-0 ${className}`}>
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollTabs("left")}
          aria-label="Scroll tabs left"
          className={navButtonClass}
        >
          <ChevronLeft
            size={16}
            strokeWidth={1.75}
            className="transition-transform duration-150 group-hover:-translate-x-px"
          />
        </button>
      )}

      <div
        ref={scrollRef}
        className="flex-1 min-w-0 overflow-x-auto no-scrollbar scroll-smooth"
      >
        <div className="flex w-max min-w-full items-center gap-1 border-b border-border">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.value;
            const Icon = tab.icon;

            return (
              <button
                key={tab.value}
                ref={(element) => {
                  tabRefs.current[tab.value] = element;
                }}
                type="button"
                onClick={() => onChange(tab.value)}
                className={`
                  relative shrink-0 flex items-center gap-2
                  px-4 py-3 text-sm font-medium whitespace-nowrap
                  transition-colors duration-200 cursor-pointer
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
                  ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }
                `}
              >
                {Icon && <Icon size={16} strokeWidth={isActive ? 2 : 1.75} />}

                {tab.label}

                {isActive && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollTabs("right")}
          aria-label="Scroll tabs right"
          className={navButtonClass}
        >
          <ChevronRight
            size={16}
            strokeWidth={1.75}
            className="transition-transform duration-150 group-hover:translate-x-px"
          />
        </button>
      )}
    </div>
  );
};
