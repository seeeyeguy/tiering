import React from "react";
import CreatableSelect from "react-select/creatable";
import Select from "react-select";

import styled from "styled-components";

function FieldWrapper({ title, hint, isHorizontal = false, children }) {
    return (
        <div className={`field ${isHorizontal ? "is-horizontal" : ""}`}>
            <label className="label">{title}</label>
            <div className="control is-fullwidth">{children}</div>
        </div>
    );
}

export function InputField({
    title,
    type = "text",
    harvestable = false,
    ...rest
}) {
    return (
        <FieldWrapper title={title}>
            <input
                className="input"
                type={type}
                harvestable={harvestable}
                {...rest}
            ></input>
        </FieldWrapper>
    );
}

export function TextAreaField({ title, harvestable = false, ...rest }) {
    return (
        <FieldWrapper title={title}>
            <textarea
                className="input"
                harvestable={harvestable}
                {...rest}
            ></textarea>
        </FieldWrapper>
    );
}

export function SelectField({
    title,
    options,
    harvestable = false,
    creatable = false,
    ...rest
}) {
    return (
        <FieldWrapper title={title}>
            {creatable ? (
                <CreatableSelect
                    options={options}
                    isClearable
                    harvestable={harvestable}
                    {...rest}
                />
            ) : (
                <Select
                    options={options}
                    isClearable
                    harvestable={harvestable}
                    {...rest}
                />
            )}
        </FieldWrapper>
    );
}
