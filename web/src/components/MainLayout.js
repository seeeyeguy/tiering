import React from "react";
import NavBar from "./Navbar";

const MainLayout = ({ user, children }) => {
  return (
    <>
      <NavBar user={user} />
      {children}
    </>
  );
};

export default MainLayout;
