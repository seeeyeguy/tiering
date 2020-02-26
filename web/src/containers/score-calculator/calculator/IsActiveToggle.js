import React from "react";

const IsActiveToggle = ({ isActive, toggleIsActive }) => {
  return (
    <>
      <label className="label">Project State</label>
      <div className="field ">
        <button
          className={`button is-fullwidth ${
            isActive ? "is-success" : "is-danger"
          }`}
          onClick={toggleIsActive}
        >
          <span>{isActive ? "Active" : "Inactive"}</span>
        </button>
      </div>
    </>
  );
};

export default IsActiveToggle;
