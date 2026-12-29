import React from "react";

// src/img/views/Emblem.tsx
const paths = {
	单手剑: "M5 19 18 6l1-2-3 1L4 17m-1-4 8 8m-8 0 3-3",
	双手剑: "M6 16 15 4l6-1-1 6L8 18M3 12l9 9M3 21l4-4",
	长柄武器: "M3 21 15 9m-3 1 3-6 6-1-1 6-6 3zM7 13l4 4",
	弓: "M4 4q16 0 16 16L4 4zm0 16L20 4m-5 0h5v5",
	法器: "M12 6Q7 3 3 5v14q5-2 9 0 4-2 9 0V5q-4-2-9 1v13",
	光锥: "M7 3h12v18H7zM9 13l4-6 4 6-4 4z",
	素材: "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M8 4l9 5"
};
function Emblem({ name }) {
	return /* @__PURE__ */ React.createElement("svg", {
		width: "1.2em",
		height: "1.2em",
		viewBox: "0 0 24 24",
		style: {
			display: "inline-block",
			verticalAlign: "middle"
		},
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "1.6",
		strokeLinejoin: "round",
		strokeLinecap: "round"
	}, /* @__PURE__ */ React.createElement("path", { d: paths[name] ?? "M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9z" }));
}

export { Emblem as default };