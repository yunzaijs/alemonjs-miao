import _lvy_styles_7186f90a5f3cf9bcccf31b14_default from "../../_virtual/_lvy-styles_7186f90a5f3cf9bcccf31b14.js";
import _lvy_asset_3_default from "../../_virtual/_lvy-asset_3.js";
import _lvy_asset_4_default from "../../_virtual/_lvy-asset_4.js";
import React from "react";
import classNames from "classnames";

// src/img/views/HTML.tsx
const HTML = (props) => {
	const { children, className, game = "gs", ...reSet } = props;
	return /* @__PURE__ */ React.createElement("html", { className: "p-0 m-0" }, /* @__PURE__ */ React.createElement("head", null, /* @__PURE__ */ React.createElement("link", {
		type: "text/css",
		rel: "stylesheet",
		href: _lvy_styles_7186f90a5f3cf9bcccf31b14_default
	}), /* @__PURE__ */ React.createElement("meta", {
		httpEquiv: "content-type",
		content: "text/html;charset=utf-8"
	}), /* @__PURE__ */ React.createElement("style", { dangerouslySetInnerHTML: { __html: `
              @font-face {
                font-family: 'tttgbnumber';
                src: url('${_lvy_asset_4_default}'); 
                font-weight: normal; 
                font-style: normal; 
              }
              @font-face {
                font-family: 'HYWH';
                src: url('${_lvy_asset_3_default}');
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