/* Standalone adaptive grid and native overflow dialog; custom additions under MIT. */
(function (root) {
  function sortEvents(table) {
    for (const cell of table.querySelectorAll("td.cell"))
      Array.from(cell.querySelectorAll(":scope > .event"))
        .map((event, index) => ({
          event,
          index,
          priority: Number(event.dataset.priority) || 0,
        }))
        .sort((a, b) => a.priority - b.priority || a.index - b.index)
        .forEach(({ event }) => cell.appendChild(event));
  }
  function fit(table, options) {
    if (!table.isConnected) return;
    const rows = Array.from(table.querySelectorAll("tr")).filter((row) =>
      row.querySelector("td.cell"),
    );
    if (!rows.length) return;
    const header = Math.max(30, Number(options.headerHeight) || 30),
      minimum = Math.max(
        54,
        Number(options.minRowHeight) || 54,
        (Number(options.overflowHeight) || 20) + 34,
      ),
      moreHeight = Math.max(18, Number(options.overflowHeight) || 20);
    table.querySelectorAll(".adaptive-more,.adaptive-span-bar").forEach((e) => e.remove());
    table.querySelectorAll(".event").forEach(e=>{
      for(const key of ["opacity","left","top","height"])e.style.removeProperty(key);
      e.classList.remove("adaptive-top","adaptive-joined-before","adaptive-joined-after");
    });
    table.querySelectorAll(".cell").forEach(e=>e.classList.remove("adaptive-lanes"));
    table
      .querySelectorAll(".event")
      .forEach((e) => e.style.removeProperty("display"));
    sortEvents(table);
    const size = (e) => {
      const s = getComputedStyle(e);
      return (
        e.getBoundingClientRect().height +
        (parseFloat(s.marginTop) || 0) +
        (parseFloat(s.marginBottom) || 0)
      );
    };
    const overhead = (cell) => {
      const s = getComputedStyle(cell);
      return (
        size(cell.firstElementChild) +
        (parseFloat(s.paddingTop) || 0) +
        (parseFloat(s.paddingBottom) || 0) +
        2
      );
    };
    const demand = rows.map((row) =>
      Math.max(
        minimum,
        ...Array.from(
          row.querySelectorAll("td.cell"),
          (cell) =>
            overhead(cell) +
            Array.from(cell.querySelectorAll(":scope > .event")).reduce(
              (sum, e) => sum + size(e),
              0,
            ),
        ),
      ),
    );
    const heights = AdaptiveCalendarUtils.allocateRows(
      demand,
      table.clientHeight - header,
      minimum,
    );
    table.style.gridTemplateRows =
      header + "px " + heights.map((h) => h.toFixed(3) + "px").join(" ");
    for (const row of rows) {
      const cells = Array.from(row.querySelectorAll("td.cell"));
      const nodes = cells.map(c => Array.from(c.querySelectorAll(":scope > .event")));
      const data = nodes.map(day => day.map(e => ({rank:Number(e.dataset.priority)||0,
        segment:options.multiDayBars !== false && e.dataset.span === "true" ? e.dataset.eventKey : null})));
      const topHeight = 24;
      const space = Math.max(0, Math.min(...cells.map(c => c.clientHeight)) - topHeight - 8);
      const useLanes = options.multiDayBars !== false && !options.wrapTitles;
      const plan = useLanes ? AdaptiveCalendarSpans.density(data, space, {density: options.density, overflowHeight:moreHeight}) : {placed:[],hiddenCounts:[]};
      if(!useLanes) {
        cells.forEach((cell,d)=>{
          const sizes=nodes[d].map(size), available=Math.max(0,cell.clientHeight-overhead(cell));
          let used=0,hidden=0,full=false;
          if(sizes.reduce((a,b)=>a+b,0)>available+1) {
            nodes[d].forEach((event,i)=>{
              if(full || used+sizes[i]>Math.max(0,available-moreHeight)) {
                event.style.setProperty("display","none","important");hidden++;full=true;
              } else used+=sizes[i];
            });
          }
          plan.hiddenCounts[d]=hidden;
        });
      }
      if(useLanes)
      cells.forEach((cell,d) => {
        cell.classList.add("adaptive-lanes");
        nodes[d].forEach(e => {
          e.style.setProperty("display", "none", "important");
          e.style.removeProperty("left");
          e.classList.remove("adaptive-top", "adaptive-joined-before", "adaptive-joined-after");
        });
        const show = (e, top, height) => {
          e.style.removeProperty("display");
          e.style.top = top + "px";
          e.style.height = height + "px";
        };
        if(plan.top[d] >= 0) {
          const e = nodes[d][plan.top[d]];
          e.classList.add("adaptive-top");
          e.style.left=(cell.firstElementChild.getBoundingClientRect().width+8)+"px";
          show(e, 3, 20);
        }
        plan.placed.forEach(item => item.entries.filter(x => x.day===d).forEach(x => {
          const e = nodes[d][x.index];
          show(e, topHeight + item.lane * plan.step, plan.step - 2);
          if(item.span) {
            if(item.entries.some(v=>v.day===d-1)) e.classList.add("adaptive-joined-before");
            if(item.entries.some(v=>v.day===d+1)) e.classList.add("adaptive-joined-after");
          }
        }));
      });
      for(const item of plan.placed.filter(x=>x.span)) {
        const entries=item.entries.slice().sort((a,b)=>a.day-b.day);
        const first=entries[0], last=entries.at(-1);
        const event=nodes[first.day][first.index];
        const bar=document.createElement("div");
        bar.className="adaptive-span-bar event-nowrap";
        bar.setAttribute("aria-hidden","true");
        bar.textContent=event.textContent.trim();
        const rowRect=row.getBoundingClientRect(), start=cells[first.day].getBoundingClientRect(), end=cells[last.day].getBoundingClientRect();
        bar.style.left=(start.left-rowRect.left+1)+"px";
        bar.style.width=(end.right-start.left-2)+"px";
        bar.style.top=(topHeight+item.lane*plan.step+1)+"px";
        bar.style.height=(plan.step-2)+"px";
        const style=getComputedStyle(event);
        bar.style.backgroundColor=style.backgroundColor === "rgba(0, 0, 0, 0)" ? "#354b68" : style.backgroundColor;
        bar.style.color=style.color;
        entries.forEach(e=>nodes[e.day][e.index].style.opacity="0");
        row.appendChild(bar);
      }
      for (let d=0; d<cells.length; d++) {
        const cell=cells[d], events=nodes[d], hidden=plan.hiddenCounts[d];
        if (!hidden) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "adaptive-more";
        button.textContent = "+" + hidden + " more";
        button.style.height = moreHeight + "px";
        button.setAttribute(
          "aria-label",
          hidden + " more events on " + cell.dataset.date,
        );
        button.onclick = () => {
          for (const old of document.querySelectorAll(
            ".adaptive-calendar-dialog",
          ))
            if (old.dataset.owner === table.dataset.owner) old.remove();
          const dialog = document.createElement("dialog");
          dialog.className = "adaptive-calendar-dialog";
          dialog.dataset.owner = table.dataset.owner;
          const heading = document.createElement("h2");
          heading.textContent = "Events — " + cell.dataset.date;
          const headingId =
            "adaptive-title-" + Math.random().toString(36).slice(2);
          heading.id = headingId;
          dialog.setAttribute("aria-labelledby", headingId);
          const close = document.createElement("button");
          close.textContent = "Close";
          close.type = "button";
          close.autofocus = true;
          close.onclick = () => dialog.close();
          const list = document.createElement("ul");
          for (const event of events) {
            const item = document.createElement("li");
            item.textContent = event.textContent.trim();
            list.appendChild(item);
          }
          dialog.append(heading, close, list);
          dialog.addEventListener("close", () => {
            dialog.remove();
            if (cell.isConnected) cell.querySelector(".adaptive-more")?.focus();
          });
          dialog.addEventListener("click", (e) => {
            if (e.target === dialog) {
              const r = dialog.getBoundingClientRect();
              if (
                e.clientX < r.left ||
                e.clientX > r.right ||
                e.clientY < r.top ||
                e.clientY > r.bottom
              )
                dialog.close();
            }
          });
          document.body.appendChild(dialog);
          dialog.showModal();
        };
        button.style.position = "absolute";
        button.style.bottom = "2px";
        button.style.left = "3px";
        button.style.width = "calc(100% - 6px)";
        cell.appendChild(button);
      }
    }
    table.dataset.adaptiveReady = "true";
  }
  root.AdaptiveCalendarLayout = { fit, sortEvents };
})(typeof self !== "undefined" ? self : this);
