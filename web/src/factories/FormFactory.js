import React, { Component } from "react";
import { FORM_TYPES } from "./FormTypes.ts";
import { InputField, TextAreaField, SelectField } from "../components/Fields";

/**
 * Factory method to generate Form Components for Tiering Webpages
 * @param {*} items : List of JSON representations of items to be rendered
 * within this form.
 */

export enum FORM_TYPES {
  TEXT_SHORT,
  TEXT_LONG,
  NUMBER,
  DATE,
  DATETIME,
  TIME,
  SELECT,
  SELECT_CREATABLE,
};

class FormFactory extends Component {
    constructor(props) {
        super(props);

        this.props = {};
    }

    setStateCallback = (factory, id) => {
        console.log(this);
        console.log(id);
        // factory.setState({
        //     id: this.value()
        // });

        console.log(factory.state);
    };

    getComponents = items => {
        const components = [];
        const factory = this;
        for (const [index, item] of items.entries()) {
            switch (item.type) {
                case FORM_TYPES.TEXT_SHORT:
                    components.push(
                        <InputField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            type="text"
                            title={item.title}
                            harvestable={true}
                            {...item}
                        />
                    );
                    break;
                case FORM_TYPES.TEXT_LONG:
                    components.push(
                        <TextAreaField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            title={item.title}
                            harvestable={true}
                            {...item}
                        />
                    );
                    break;
                case FORM_TYPES.NUMBER:
                    components.push(
                        <InputField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            type="number"
                            title={item.title}
                            harvestable={true}
                            {...item}
                        />
                    );
                    break;
                case FORM_TYPES.DATE:
                    components.push(
                        <InputField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            type="date"
                            title={item.title}
                            harvestable={true}
                            {...item}
                        />
                    );
                    break;
                case FORM_TYPES.DATETIME:
                    components.push(
                        <InputField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            type="datetime-local"
                            harvestable={true}
                            {...item}
                        />
                    );
                    break;
                case FORM_TYPES.TIME:
                    components.push(
                        <InputField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            type="time"
                            title={item.title}
                            harvestable={true}
                            {...item}
                        />
                    );
                    break;
                case FORM_TYPES.SELECT:
                    components.push(
                        <SelectField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            title={item.title}
                            harvestable={true}
                            {...item}
                        />
                    );
                    break;
                case FORM_TYPES.SELECT_CREATABLE:
                    components.push(
                        <SelectField
                            id={item.id}
                            onChange={this.setStateCallback(factory, item.id)}
                            title={item.title}
                            harvestable={true}
                            creatable={true}
                            {...item}
                        />
                    );
                    break;
            }
        }
        return components;
    };

    recursiveMap = (children, fn) => {
        return React.Children.map(children, child => {
            if (!React.isValidElement(child)) {
                return child;
            }

            if (child.props.children) {
                child = React.cloneElement(child, {
                    children: this.recursiveMap(child.props.children, fn)
                });
            }

            return fn(child);
        });
    };

    harvest = () => {
        const { children } = this.props;
        const results = {};

        function harvestResults(child) {
            if (child.props.harvestable) {
                // results[child.props.dataKey] = child.value();
                console.log(child);
            }
        }

        this.recursiveMap(children, harvestResults);
    };

    render() {
        const { items } = this.props;
        const components = this.getComponents(items);
        return <div>{components}</div>;
    }
}

export default FormFactory;
