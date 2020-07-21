import React from "react";
import NavBar from "./Navbar";

const MainLayout = ({ user, functionLogout, children }) => {
  return (
    <>
      <NavBar user={user} functionLogout={functionLogout} />
      {children}
    </>
  );
};

export default MainLayout;
