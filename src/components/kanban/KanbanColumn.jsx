import React, { useEffect, useRef, useState } from "react";
import KanbanCard from "./KanbanCard";

const KanbanColumn = ({
  stages,
  stage,
  tasks,
  onDropToStage,
  onDragStartCard,
  onMoveSelectedNext,
  onDragStartTool,
  onDragOverStage,
  boardData,
  reloadTask,
  isDraggable,
  callApiOnScroll,
  isFullView,
  placeholder,
  windowWidth,
}) => {
  /** VARIABLE DECLARATIONS */
  const savedTask = localStorage.getItem("isActiveTab");
  const parsedTask = JSON.parse(savedTask);
  const contentRef = useRef(null);
  const [currentLabelId, setCurrentLabelId] = useState(null);
  const activeCodes = parsedTask?.tabs
    .filter((task) => task.isActive)
    .map((task) => task.code)[0];
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    let isFetching = false;
    let lastScrollTop = 0;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const distanceToBottom = scrollHeight - (scrollTop + clientHeight);

      // Detect scroll direction (only trigger when scrolling down)
      const isScrollingDown = scrollTop > lastScrollTop;
      lastScrollTop = scrollTop; // ✅ update last position

      if (!isScrollingDown) return; // ignore scroll-up events
      // Trigger API when near bottom
      if (
        distanceToBottom <= 100 &&
        !isFetching &&
        tasks?.ticketList?.length >= 9
      ) {
        const saved = localStorage.getItem("workspace_filters");
        setCurrentLabelId(stage.labelId);
        if (!saved || tasks?.ticketList?.length === tasks?.total_tickets_count)
          return;
        isFetching = true;
        const parsed = JSON.parse(saved);
        const newOffset = parsed.pageOffSet + 1;
        callApiOnScroll(
          {
            ...parsed,
            pageOffSet:
              parsed?.stageScroll == null ||
              parsed?.stageScroll[0] === stage.labelId
                ? newOffset
                : 1,
          },
          stage.labelId,
        );
        // Reset fetch flag after async call
        // If `callApiOnScroll` returns a Promise, use `.finally()` instead
        setTimeout(() => {
          isFetching = false;
        }, 500);
      }
    };

    el.addEventListener("scroll", handleScroll);
    return () => el.removeEventListener("scroll", handleScroll);
  }, [tasks, currentLabelId]);

  const toggleCollapse = () => {
    setIsCollapsed((prevState) => !prevState);
  };

  return (
    <div
      className={`kanban-column position-relative ${
        !isCollapsed ? "flex-fill" : "is-collapsed"
      }`}
      onDragOver={(e) => onDragOverStage?.(e, stage)}
      onDrop={(e) => onDropToStage(e, stage, stage.labelId)}
      style={{
        backgroundColor: "var(--color-light-gray-5)",
        // minWidth: "435px",
        minWidth:
          windowWidth <= 600
            ? !isCollapsed
              ? "350px"
              : undefined
            : !isCollapsed
              ? "450px"
              : undefined,
        maxWidth: isFullView === 0 ? "700px" : undefined,
        whiteSpace: "nowrap",
        // width: !isDraggable ? "30%" : "100%",
        width:
          !isCollapsed && !isDraggable
            ? "30%"
            : isCollapsed
              ? undefined
              : "100%",
        border: "0.5px solid rgba(210, 210, 210, 0.5)",
        borderWidth: "0.5px",
        borderRadius: "8px",
      }}
      id={"label_" + stage.labelId}
    >
      <div
        className={`d-flex gap-2 align-items-center  w-100 kanban-column-head ${
          !isCollapsed
            ? "flex-row justify-content-between"
            : "flex-column justify-content-center h-100 position-relative"
        }`}
        style={{
          ...(!isCollapsed && {
            borderBottom: `1.5px solid ${stage.color}`,
            borderTop: undefined,
          }),
          ...(isCollapsed && {
            borderTop: `1.5px solid ${stage.color}`,
            borderBottom: undefined,
          }),
        }}
      >
        <div
          className={`d-flex gap-2 align-items-center kanban-column-head-col m-0 p-0 ${
            !isCollapsed ? "" : "flex-column"
          }`}
        >
          <button
            className="d-flex align-items-center collapse-arrow p-0"
            onClick={toggleCollapse}
            title="Collapse"
            type="button"
            aria-label={isCollapsed ? "Expand column" : "Collapse column"}
          >
            <span
              className={`icon-${
                isCollapsed ? "chevron-thin-down" : "chevron-thin-right"
              }`}
            />
          </button>
          <h6
            className={`text-left title ${!isCollapsed && "m-0"}`}
            aria-label={stage?.name}
          >
            {stage?.name}
          </h6>
        </div>
        <div className="taskBox rounded">
          {activeCodes === "MainTask" && tasks?.total_tickets_count}
          {activeCodes === "SubTask" && tasks?.total_tools_count}
          {activeCodes === "Task" && tasks?.total_tools_count}
        </div>
      </div>
      {!isCollapsed && (
        <div
          className={`kanban-card-container ${
            isFullView === 1 && "d-flex flex-wrap align-items-center gap-3"
          }`}
          ref={contentRef}
        >
          {tasks?.ticketList?.length > 0 ? (
            <>
              {tasks?.ticketList?.map((card, i) => (
                <React.Fragment key={i}>
                  {placeholder?.stageId === stage.labelId &&
                    placeholder?.index === i && (
                      <div
                        className={`kanban-drop-placeholder ${
                          placeholder?.type === "tool" ? "is-tool" : ""
                        }`}
                        style={{
                          height: `${placeholder?.height || 0}px`,
                        }}
                      />
                    )}
                  <KanbanCard
                    stages={stages}
                    card={card}
                    onDragStartCard={onDragStartCard}
                    onMoveSelectedNext={onMoveSelectedNext}
                    onDragStartTool={onDragStartTool}
                    isSubTask={activeCodes === "SubTask"}
                    isTask={activeCodes === "Task"}
                    isMainTask={activeCodes === "MainTask"}
                    borderColor={stage.color}
                    stage={stage}
                    boardData={boardData}
                    reloadTask={reloadTask}
                    isDraggable={isDraggable}
                    isFullView={isFullView}
                  />
                </React.Fragment>
              ))}
              {placeholder?.stageId === stage.labelId &&
                placeholder?.index === tasks?.ticketList?.length && (
                  <div
                    className={`kanban-drop-placeholder ${
                      placeholder?.type === "tool" ? "is-tool" : ""
                    }`}
                    style={{
                      height: `${placeholder?.height || 0}px`,
                    }}
                  />
                )}
            </>
          ) : (
            <>
              {placeholder?.stageId === stage.labelId && (
                <div
                  className={`kanban-drop-placeholder ${
                    placeholder?.type === "tool" ? "is-tool" : ""
                  }`}
                  style={{
                    height: `${placeholder?.height || 0}px`,
                  }}
                />
              )}
              <div className="noContentText"></div>
            </>
          )}
          {tasks?.ticketList?.length === tasks?.total_tickets_count &&
            stage.labelId === currentLabelId && (
              <div className="boardContentArea__end">
                <span>Showing all tickets</span>
              </div>
            )}
        </div>
      )}
    </div>
  );
};

export default KanbanColumn;
