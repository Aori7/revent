import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

import SimulatorPanel from "./SimulatorPanel";
import "../../css/simulator.css";

const STORAGE_KEY = "reventSimulatorPosition";
const MARGIN = 12;
const BUBBLE_SIZE = 48;

function getDefaultPosition() {
  const bottomSpace = window.innerWidth <= 768 ? 112 : 30;

  return {
    x: 0,
    y: window.innerHeight - BUBBLE_SIZE - bottomSpace,
  };
}

function SimulatorBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const bubbleRef = useRef(null);
  const dragRef = useRef(null);
  const movedRef = useRef(false);

  const [position, setPosition] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) {
        return saved;
      }
    } catch {
      // Use default position.
    }

    return getDefaultPosition();
  });

  const positionRef = useRef(position);

  function clampPosition(x, y) {
    const width = bubbleRef.current?.offsetWidth || BUBBLE_SIZE;

    const height = bubbleRef.current?.offsetHeight || BUBBLE_SIZE;

    return {
      x: Math.max(
        0,
        Math.min(x, Math.max(0, document.documentElement.clientWidth - width)),
      ),

      y: Math.max(
        MARGIN,
        Math.min(y, Math.max(MARGIN, window.innerHeight - height - MARGIN)),
      ),
    };
  }

  function updatePosition(next) {
    positionRef.current = next;
    setPosition(next);
  }

  // Snap to the nearest screen edge.
  function dockPosition(current) {
    const width = bubbleRef.current?.offsetWidth || BUBBLE_SIZE;

    const viewportWidth = document.documentElement.clientWidth;

    const isLeft = current.x + width / 2 < viewportWidth / 2;

    return clampPosition(isLeft ? 0 : viewportWidth - width, current.y);
  }

  function savePosition(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Position remains available for this session.
    }
  }

  useEffect(() => {
    function handleResize() {
      const next = dockPosition(positionRef.current);

      updatePosition(next);
      savePosition(next);
    }

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  function handlePointerDown(event) {
    if (event.button !== 0 || dragRef.current) return;

    movedRef.current = false;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: positionRef.current.x,
      originY: positionRef.current.y,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (Math.hypot(dx, dy) > 5) {
      movedRef.current = true;
      setIsDragging(true);
    }

    if (!movedRef.current) return;

    updatePosition(clampPosition(drag.originX + dx, drag.originY + dy));
  }

  function handlePointerUp(event) {
    if (dragRef.current?.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current = null;
    setIsDragging(false);

    if (movedRef.current) {
      const next = dockPosition(positionRef.current);

      updatePosition(next);
      savePosition(next);
    }
  }

  function handleClick(event) {
    if (movedRef.current && event.detail !== 0) {
      event.preventDefault();
      movedRef.current = false;
      return;
    }

    movedRef.current = false;
    setIsOpen((previous) => !previous);
  }

  const dockSide =
    position.x + BUBBLE_SIZE / 2 < window.innerWidth / 2 ? "left" : "right";

  return (
    <>
      {isOpen && (
        <div id="revent-simulator-panel" className="simulator-panel-wrapper">
          <SimulatorPanel />
        </div>
      )}

      <button
        ref={bubbleRef}
        type="button"
        className={`
          simulator-bubble
          simulator-draggable
          simulator-dock-${dockSide}
          ${isOpen ? "simulator-open" : ""}
          ${isDragging ? "simulator-dragging" : ""}
        `}
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        onClick={handleClick}
        aria-label={isOpen ? "Close simulator" : "Open simulator"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "revent-simulator-panel" : undefined}
      >
        {isOpen ? <X size={22} /> : <SlidersHorizontal size={22} />}

        <span className="simulator-bubble-label">
          {isOpen ? "Close" : "Simulator"}
        </span>
      </button>
    </>
  );
}

export default SimulatorBubble;
