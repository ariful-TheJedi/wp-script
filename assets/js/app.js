(() => {
  // src/components/EmployeeWidget.jsx
  function EmployeeWidget({ id }) {
    return /* @__PURE__ */ wp.element.createElement("section", { className: "mx-auto my-6 max-w-xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm" }, /* @__PURE__ */ wp.element.createElement("h3", { className: "text-lg font-semibold text-slate-900" }, "Independent React Component"), /* @__PURE__ */ wp.element.createElement("p", { className: "mt-2 text-slate-700" }, "Employee ID from WordPress: ", id || "Not logged in"));
  }

  // src/main.jsx
  function mountReactComponents() {
    const elementApi = window.wp?.element;
    if (!elementApi) {
      console.error("wp.element is missing. Enqueue script with 'wp-element' dependency.");
      return;
    }
    const { createRoot, render } = elementApi;
    const roots = document.querySelectorAll(".my-custom-react-root");
    roots.forEach((myDiv) => {
      console.log(myDiv.dataset);
      const theId = myDiv.dataset.employeeId || "";
      if (typeof createRoot === "function") {
        const root = createRoot(myDiv);
        root.render(/* @__PURE__ */ wp.element.createElement(EmployeeWidget, { id: theId }));
        return;
      }
      if (typeof render === "function") {
        render(/* @__PURE__ */ wp.element.createElement(EmployeeWidget, { id: theId }), myDiv);
      }
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountReactComponents);
  } else {
    mountReactComponents();
  }
})();
//# sourceMappingURL=app.js.map
