import React from "react";
import NavBar from "./Navbar";

const MainLayout = ({ user, linkLogout, children }) => {
  return (
    <>
      <NavBar user={user} linkLogout={linkLogout} />
      {children}
    </>
  );
};

export default MainLayout;
