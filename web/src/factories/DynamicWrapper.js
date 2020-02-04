import React, { Component } from "react";

import styled from "styled-components";

const Button = styled.button`
    width: 100%;
    font-size: 1.2em;
    background-color: var(--color-light-grey);

    &:hover {
        background-color: var(--color-data-blue);
    }
`;

class DynamicWrapper extends Component {
    constructor(props) {
        super(props);
    }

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
        const { children } = this.props;
        return (
            <>
                {children}
                <Button className="button" onClick={this.harvest}>
                    Save to Database
                </Button>
            </>
        );
    }
}

export default DynamicWrapper;
