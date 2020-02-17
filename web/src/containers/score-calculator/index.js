import React from "react";

import { PageBackground } from "@pmo-common/react-components";
import Calculator from "./calculator/Calculator";

export default function TieringLayout() {
  return (
    <PageBackground
      style={{ backgroundColor: "var(--color-light-grey-light" }}
      className="box no-box-shadow"
    >
      <Calculator />
    </PageBackground>
  );
}
