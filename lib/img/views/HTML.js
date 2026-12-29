import _lvy_styles_43c623c07e6713ca2e6c1b22_default from "../../_virtual/_lvy-styles_43c623c07e6713ca2e6c1b22.js";
import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import _lvy_asset_5_default from "../../_virtual/_lvy-asset_5.js";
import React from "react";
import classNames from "classnames";

// src/img/views/HTML.tsx
const HTML = (props) => {
	const { children, className, game = "gs", ...reSet } = props;
	return /* @__PURE__ */ React.createElement("html", { className: "p-0 m-0" }, /* @__PURE__ */ React.createElement("head", null, /* @__PURE__ */ React.createElement("link", {
		type: "text/css",
		rel: "stylesheet",
		href: _lvy_styles_43c623c07e6713ca2e6c1b22_default
	}), /* @__PURE__ */ React.createElement("meta", {
		httpEquiv: "content-type",
		content: "text/html;charset=utf-8"
	}), /* @__PURE__ */ React.createElement("style", { dangerouslySetInnerHTML: { __html: `
              @font-face {
                font-family: 'tttgbnumber';
                src: url('${_lvy_asset_5_default}'); 
                font-weight: normal; 
                font-style: normal; 
              }
              @font-face {
                font-family: 'HYWH';
                src: url('${_lvy_asset_2_default}');
                font-weight: normal;
                font-style: normal;
              }
              body { 
                font-family: 'HYWH', 'tttgbnumber', 
                'PingFang SC', system-ui, sans-serif; 
              }
            ` } })), /* @__PURE__ */ React.createElement("body", {
		"data-game": game,
		className: classNames("p-0 m-0 w-full text-center", className),
		...reSet
	}, children));
};

export { HTML as default };