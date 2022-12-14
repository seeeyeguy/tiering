import React from "react";
import { TitledBox } from "@pmo-common/react-components";
import { Accordion, Checkbox, Icon } from "semantic-ui-react";

import * as API from "containers/admin/utils/api";
import { sleep } from "containers/admin/utils/utils";
import styled from "styled-components";

import Button, { BUTTON_STATE } from "components/Button";
import { SelectTable } from "components/StyledComponents";

const NoEmailSettingsFound = () => (
  <tr>
    <td colSpan={3}>
      <em>No email settings found in the database.</em>
    </td>
  </tr>
);

const StyledButton = styled(Button)`
  width: 15%;
`;

const StyledCheckbox = styled(Checkbox)`
  font-weight: bold;
`;

const EmailSettings = () => {
  const [emailSettings, setEmailSettings] = React.useState([]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [buttonClearUpdateQueue, setButtonClearUpdateQueue] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonClearIngestQueue, setButtonClearIngestQueue] = React.useState(
    BUTTON_STATE.STANDBY
  );

  React.useEffect(() => {
    API.getEmailSettings().then(data => {
      if (data) {
        const emailSettings = data.map(m => ({
          id: m.id,
          emailType: m.email_type,
          role: m.role,
          sendEmailToRole: m.send_email_to_role,
        }));

        setEmailSettings(m => [...m, ...emailSettings]);
      }
    });
  }, []);

  const setActiveTab = (_, titleProps) => {
    const { index } = titleProps;
    setActiveIndex(ai => (ai === index ? -1 : index));
  };

  const updatedEmailSettings = (
    currentSettings,
    settingId,
    emailType,
    role,
    sendEmailToRole
  ) => {
    return currentSettings.map(setting => {
      if (setting.id === settingId) {
        return {
          id: settingId,
          emailType: emailType,
          role: role,
          sendEmailToRole: sendEmailToRole,
        };
      }
      return setting;
    });
  };

  const updateEmailSetting = (id, emailType, role, sendEmailToRole) => {
    API.updateEmailSetting(id, emailType, role, sendEmailToRole).then(data => {
      if (data.id) {
        const currentSettings = [...emailSettings];
        const newEmailSettings = updatedEmailSettings(
          currentSettings,
          data.id,
          data.emailType,
          data.role,
          data.sendEmailToRole
        );
        setEmailSettings(newEmailSettings);
      }
    });
  };

  const clearEmailQueue = emailType => {
    API.clearEmailQueue(emailType).then(async () => {
      if (emailType == "update") {
        setButtonClearUpdateQueue(BUTTON_STATE.PROCESS_SUCCESS);
        await sleep(2000);
        setButtonClearUpdateQueue(BUTTON_STATE.STANDBY);
      } else if (emailType == "ingest") {
        setButtonClearIngestQueue(BUTTON_STATE.PROCESS_SUCCESS);
        await sleep(2000);
        setButtonClearIngestQueue(BUTTON_STATE.STANDBY);
      }
    });
  };

  const renderRows = settings => {
    if (settings?.length === 0) {
      return <NoEmailSettingsFound />;
    }
    return settings.map((setting, i) => {
      return (
        <tr key={i}>
          <td>{setting.role}</td>
          <td>
            <StyledCheckbox
              label=""
              checked={setting.sendEmailToRole}
              onClick={() => {
                setting.sendEmailToRole = !setting.sendEmailToRole;
                updateEmailSetting(
                  setting.id,
                  setting.emailType,
                  setting.role,
                  setting.sendEmailToRole
                );
              }}
            />
          </td>
        </tr>
      );
    });
  };

  const renderTable = emailType => {
    return (
      <SelectTable>
        <thead>
          <tr>
            <th>Role</th>
            <th>Send Email to Role</th>
          </tr>
        </thead>
        <tbody style={{ maxHeight: "800px" }}>
          {renderRows(emailSettings.filter(setting => setting.emailType === emailType))}
        </tbody>
      </SelectTable>
    );
  };

  return (
    <>
      <TitledBox title="Email Settings Table">
        <Accordion fluid styled>
          {/* Project Updated Emails */}
          <Accordion.Title active={activeIndex === 0} index={0} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Project Updated
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 0}>
            {renderTable("update")}
            <StyledButton
              className="button is-warning"
              onClick={() => clearEmailQueue("update")}
              status={buttonClearUpdateQueue}
            >
              Clear this email queue
            </StyledButton>
          </Accordion.Content>

          {/* PIM Ingest Emails */}
          <Accordion.Title active={activeIndex === 1} index={1} onClick={setActiveTab}>
            <Icon name="dropdown" />
            PIM Ingest
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 1}>
            {renderTable("ingest")}
            <StyledButton
              className="button is-warning"
              onClick={() => clearEmailQueue("ingest")}
              status={buttonClearIngestQueue}
            >
              Clear this email queue
            </StyledButton>
          </Accordion.Content>

          {/* Request Update Emails */}
          <Accordion.Title active={activeIndex === 2} index={2} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Request Update
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 2}>
            {renderTable("request_update")}
          </Accordion.Content>

          {/* Projects Added in last 24 hours Emails */}
          <Accordion.Title active={activeIndex === 3} index={3} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Daily Summary
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 3}>
            {renderTable("project_added")}
          </Accordion.Content>

          {/* Developer Emails */}
          <Accordion.Title active={activeIndex === 4} index={4} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Developer Emails
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 4}>
            <span>
              <b>
                These emails are sent to developers for testing and information purposes
              </b>
              <ul>
                <li>PIM Ingest Failure</li>
                <li>Priority Ingest failure</li>
                <li>External connection failure</li>
                <li>External connection restored</li>
                <li>Unmapped CRM values/divisions</li>
              </ul>
            </span>
          </Accordion.Content>
        </Accordion>
      </TitledBox>
    </>
  );
};

export default EmailSettings;
