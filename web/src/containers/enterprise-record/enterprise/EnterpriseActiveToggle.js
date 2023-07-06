import React from "react";

import ToggleModal from "components/ToggleModal";

const EnterpriseActiveToggle = ({
  etrIsActive,
  setEtrIsActive,
  etrName,
  userIsAdmin,
  showSaveReminder,
  setShowSaveReminder,
  disableAfterDelete,
}) => {
  const [renderToggleModal, setRenderToggleModal] = React.useState(false);

  return (
    <>
      <label className="label">Enterprise State </label>
      <div className="field ">
        <button
          id="enterprise_is_active"
          className={`button is-fullwidth ${etrIsActive ? "is-success" : "is-danger"}`}
          onClick={() => {
            setRenderToggleModal(true);
          }}
          disabled={!userIsAdmin || disableAfterDelete}
        >
          <span>{etrIsActive ? "Active" : "Inactive"}</span>
        </button>
        <span>
          <b>{showSaveReminder ? "Remember to save after toggling!" : ""}</b>
        </span>
        {renderToggleModal && (
          <ToggleModal
            currentToggle={etrIsActive}
            toToggle={etrName}
            trueToggleOption={"Active"}
            falseToggleOption={"Inactive"}
            toggleText={`Toggle ${etrName}`}
            visible={renderToggleModal}
            toggleAction={() => {
              setEtrIsActive(!etrIsActive);
              setShowSaveReminder(true);
              setRenderToggleModal(false);
            }}
            buttonCancelAction={() => {
              setRenderToggleModal(false);
            }}
          />
        )}
      </div>
    </>
  );
};

export default EnterpriseActiveToggle;
