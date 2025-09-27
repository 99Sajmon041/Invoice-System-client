import React from "react";

export function FlashMessage({ theme = "info", text }) {
  return <div className={"alert alert-" + theme}>{text}</div>;
}

export default FlashMessage;
