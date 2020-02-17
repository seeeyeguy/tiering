/* eslint-disable camelcase */
/* eslint-disable react/no-unused-state */
import React, { Component } from "react";

import { TitledBox } from "@pmo-common/react-components";

import ProjectInfo from "./ProjectInfo";
import CostField, { PROJECT_TYPE } from "./CostFields";
import OptionalInfo from "./OptionalInfo";
import ProjectStatus from "./ProjectStatus";
import * as API from "./api";

class Calculator extends Component {
  constructor(props) {
    super(props);

    this.state = {
      proj_description: null,
      sector: null,
      project_type: PROJECT_TYPE.PROGRAM,
      segment: null,
      irad_current_fy_cost: null,
      annual_revenue_in_millions: null,
      annual_oi_annual_gross_margin_in_millions: null,
      opportunity_id: null,
      pa_number: null,
      division: null,
      mp: null,
      contract_type: null,
      customer: null,
      dependency: null,
      mr: null,
      schedule: null,
      strategic: null,
      sub_k_sc: null,
      technical: null,
      proposed_tier: null,
    };
  }

  componentDidMount = () => {
    API.loadDropdownOptions().then(resp =>
      this.setState({
        ...resp,
        contract_type: resp.contract_types.slice(-1)[0],
        customer: resp.customers.slice(-1)[0],
        dependency: resp.dependencies.slice(-1)[0],
        mr: resp.mrs.slice(-1)[0],
        schedule: resp.schedules.slice(-1)[0],
        strategic: resp.strategics.slice(-1)[0],
        sub_k_sc: resp.subkscs.slice(-1)[0],
        technical: resp.technicals.slice(-1)[0],
      })
    );
  };

  render() {
    const {
      project,
      projects,
      project_type,
      contract_type,
      contract_types,
      customer,
      customers,
      dependency,
      dependencies,
      mr,
      mrs,
      schedule,
      schedules,
      strategic,
      strategics,
      sub_k_sc,
      subkscs,
      technical,
      technicals,
    } = this.state;

    return (
      <div className="columns is-desktop">
        <div className="column">
          <ProjectInfo
            project={project}
            projects={projects}
            projectOnChange={
              // eslint-disable-next-line prettier/prettier
              opt => {
                this.setState({ project: opt.value });
                API.loadProjectData(opt.value).then(resp =>
                  this.setState({ ...resp })
                );
              }
            }
            onChangeProjectType={
              // eslint-disable-next-line prettier/prettier
              opt => this.setState({ project_type: opt.value })
            }
          />
          <CostField projectType={project_type} />
          <OptionalInfo />
        </div>
        <div className="column" style={{ flexGrow: 10 }}>
          <ProjectStatus
            // Contract Type
            contractType={contract_type}
            contractTypes={contract_types}
            contractTypeOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ contract_type: e.value })
            }
            // Customer
            customer={customer}
            customers={customers}
            customerOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ customer: e.value })
            }
            // Dependency
            dependency={dependency}
            dependencies={dependencies}
            dependencyOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ dependency: e.value })
            }
            // MR
            mr={mr}
            mrs={mrs}
            mrOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ mr: e.value })
            }
            // Schedule
            schedule={schedule}
            schedules={schedules}
            scheduleOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ schedule: e.value })
            }
            // Strategic
            strategic={strategic}
            strategics={strategics}
            strategicOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ strategic: e.value })
            }
            // Sub K/SC
            sub_k_sc={sub_k_sc}
            sub_k_scs={subkscs}
            sub_k_scOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ sub_k_sc: e.value })
            }
            // Technical
            technical={technical}
            technicals={technicals}
            technicalOnChange={
              // eslint-disable-next-line prettier/prettier
              e => this.setState({ technical: e.value })
            }
          />
          <TitledBox title="Tiering Calculation" />
        </div>
      </div>
    );
  }
}

export default Calculator;
